/**
 * This file provides API endpoints and functionality for order services.
 * 
 * Author: Henry Hoover
 */

//manages connection to the database
import { pool } from '../db/pool.js';

//routes calls to the correct functions
export function handleOrder(req, res) {
    const { url } = req;

    if (url.endsWith('/id')) return nextOrderId(req, res);
    if (url.endsWith('/itemId')) return nextOrderItemId(req, res);
    if (url.endsWith('/checkout')) return checkout(req, res);
    if (url.endsWith('/feedback')) return sendFeedback(req, res);
    if (url.endsWith('/customerPoints')) return getCustomerPoints(req, res);
    if (url.endsWith('/updateCustomerPoints')) return updateCustomerPoints(req, res);

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'URL not Found' }));
}

//returns next available orderId; i.e., largest orderId in the DB plus one
async function nextOrderId(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT id FROM "Order" ORDER BY id desc LIMIT 1');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({nextId: rows[0].id + 1}));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to load next order ID.' }));
    }
  } else {
    res.writeHead(405);
    res.end('Method Not Allowed');
  }
}

//returns next available orderItemId; i.e., largest orderItemId in the DB plus one
async function nextOrderItemId(req, res) {
    if (req.method === 'GET') {
      try {
        const { rows } = await pool.query('SELECT id FROM OrderItem ORDER BY id desc LIMIT 1');
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({nextId: rows[0].id + 1}));
      } catch (err) {
        console.error(err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Failed to load next order item ID.' }));
      }
    } else {
      res.writeHead(405);
      res.end('Method Not Allowed');
    }
  }

//checks out an order, updating inventory in the process
async function checkout(req, res) {
  if (req.method === 'POST') {
    try {
      //manually parse order data
      let body = '';
      
      req.on('data', chunk => {
        body += chunk.toString();
      });
      
      req.on('end', async () => {
        const parsedBody = JSON.parse(body);
        console.log(parsedBody);
        
        //order and orderItems do not know the next ID from the database,
        //so those are passed in at checkout time.
        const { order, orderItems, orderId, orderItemId } = parsedBody;
        
        //update all relevant tables in the database
        await sendOrder({order, orderItems, orderId});
        sendOrderItems({orderItems, orderId, orderItemId});
        updateInventory({orderItems});
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true }));
      });
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to check out.' }));
    }
  } else {
    res.writeHead(405);
    res.end('Method Not Allowed');
  }
}

//adds order to the Order table in database
async function sendOrder({order, orderItems, orderId}) {
  try {
    //sum price of order items
    const totalPrice = orderItems.reduce((sum, oi) => sum + Number(oi.totalPrice), 0.0);

    const currentDate = new Date().toLocaleString('sv-SE', {
      timeZone: 'America/Chicago'
    }).replace(' ', 'T');

    await pool.query(
      `INSERT INTO "Order" (id, date, price, "employeeId", "customerId")
      VALUES ($1, $2, $3, $4, $5)`,
      [orderId, currentDate, totalPrice, order.employeeId, order.customerId]
    );
  } catch (err) {
    console.error('Failed to send order to database.');
    console.error(err);
  }
}

//adds order items and their toppings to database
async function sendOrderItems({orderItems, orderId, orderItemId}) {
  try {
    if (orderItems.length === 0) return;

    //stores PSQL placeholders ($1, $2, $3) for the query which can be filled in
    const valuesClauses = [];
    const toppingClauses = [];

    //actual values that fill in the placeholders in valuesClauses / toppingClauses
    const values = [];
    const toppingValues = [];
    let paramIndex = 1;
    let toppingParamIndex = 1;

    //for each order item, add its information to the values array
    orderItems.forEach((oi, index) => {
      valuesClauses.push(
        `($${paramIndex}, $${paramIndex + 1}, $${paramIndex + 2}, $${paramIndex + 3}, $${paramIndex + 4}, $${paramIndex + 5}, $${paramIndex + 6}, $${paramIndex + 7}, $${paramIndex + 8})`
      );
      
      //increments orderItemId for each order item using index
      values.push(
        orderItemId + index,      
        oi.menuItem.id,           
        orderId,                  
        oi.size,                  
        oi.notes,                 
        oi.sugar,                 
        oi.ice,                   
        oi.tea,
        oi.style              
      );
      
      //add values for OrderItem_Topping table
      oi.toppings.forEach(t => {
        toppingClauses.push(
          `($${toppingParamIndex}, $${toppingParamIndex + 1})`
        );

        toppingValues.push(
          orderItemId + index,
          t.id
        );

        //2 columns in OrderItem_Topping
        toppingParamIndex += 2;
      });

      //9 columns in OrderItem
      paramIndex += 9;
      
    });

    //send all items in one query using multiple value sets
    const query = `
      INSERT INTO OrderItem (id, "menuItemId", "orderId", size, notes, sugar, ice, tea, style)
      VALUES ${valuesClauses.join(', ')}
    `;

    await pool.query(query, values);

    //do not attempt to add toppings if there are none
    if (toppingClauses.length > 0) {
      const toppingQuery = `
        INSERT INTO OrderItem_Topping ("orderItemId", "toppingId")
        VALUES ${toppingClauses.join(',')}
      `;
      await pool.query(toppingQuery, toppingValues);
    }
    
  } catch (err) {
    console.error('Failed to send order items to database.');
    console.error(err);
  }
}

//decrements inventory with ingredient usage from orderitems
async function updateInventory({orderItems}) {
  try {
    const totalUsage = {};
    
    //await all inventory usages for items on the order
    const allItemUsages = await Promise.all(
      orderItems.map(oi => getItemInventoryUsage({item: oi}))
    );

    //for each item, go through each recipe ingredient and add to total usage
    allItemUsages.forEach(itemUsage => {
      itemUsage.forEach(ingredient => {
        if (totalUsage[ingredient.inventoryId]) {
          totalUsage[ingredient.inventoryId] += ingredient.quantity;
        } else {
          totalUsage[ingredient.inventoryId] = ingredient.quantity;
        }
      });
    });

    //break down totalUsage map into Number arrays
    const inventoryIds = Object.keys(totalUsage).map(Number);
    const quantities = Object.values(totalUsage);

    //unnest breaks down the arrays into rows, allows one command to handle all updates
    if (inventoryIds.length > 0) {
      await pool.query(
        `UPDATE Inventory AS i
        SET quantity = i.quantity - u.usage
        FROM (
          SELECT unnest($1::int[]) AS id, unnest($2::float[]) AS usage
        ) AS u
        WHERE i.id = u.id`,
        [inventoryIds, quantities]
      );
    }
  } catch (err) {
    console.error('Failed to update inventory.');
    console.error(err);
  }
}

//calculates the inventory usage of a given item, including toppings and customizations
//return array of objects containing inventoryId and quantity
async function getItemInventoryUsage({item}) {
  try {

    //get default recipe for the given menu item
    const { rows: recipe } = await pool.query(
      `SELECT * FROM Recipe WHERE "menuItemId" = $1`,
      [item.menuItem.id]
    );

    //usage map, key = inventoryId, value = quantity/usage of that ingredient
    const inventoryUsage = {};

    //size multipliers that apply to every ingredient
    const sizeMultiplier = {
      'Small': 0.75,
      'Medium': 1.0,
      'Large': 1.25
    }[item.size] || 1.0;

    const sugarMultiplier = item.sugar / 100;
    const iceMultiplier = item.ice / 100;

    //convert tea string to corresponding inventory id
    const teaInventoryId = {
      'Black': 1,
      'Green': 2,
      'Oolong': 3
    }[item.tea];

    //update each recipe ingredient to match customizations
    recipe.forEach(ingredient => {
      let inventoryId = ingredient.inventoryId;
      //change tea to customer's chosen tea
      if ([1, 2, 3].includes(inventoryId)) {
        inventoryId = teaInventoryId;
      }

      let quantity = ingredient.quantity * sizeMultiplier;

      //Sugar Syrup inventoryId is 7
      if (inventoryId === 7) {
        quantity *= sugarMultiplier;
      }

      //Ice inventoryId is 18
      if (inventoryId === 18) {
        quantity *= iceMultiplier;
      }

      //add to inventory usage map
      if (inventoryUsage[inventoryId]) {
        inventoryUsage[inventoryId] += quantity;
      } else {
        inventoryUsage[inventoryId] = quantity;
      }
    });

    //add toppings to inventory usage
    item.toppings.forEach(topping => {
      if (inventoryUsage[topping.inventoryid]) {
        inventoryUsage[topping.inventoryid] += Number(topping.quantity);
      } else {
        inventoryUsage[topping.inventoryid] = Number(topping.quantity);
      }
    });

    //convert map to array
    return Object.entries(inventoryUsage).map(([inventoryId, quantity]) => ({
      inventoryId: parseInt(inventoryId),
      quantity
    }));

  } catch (err) {
    console.error('Failed to calculate inventory usage.');
    console.error(err);
  }
}

//sends user feedback to the database
async function sendFeedback(req, res) {
  //manually parse feedback data
  let body = '';

  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', async () => {
    try {
      const { rating, comments } = JSON.parse(body);
      const currentDate = new Date();

      await pool.query(
        `INSERT INTO Feedback (orderdate, rating, comments)
          VALUES ($1, $2, $3)`,
        [currentDate, rating, comments]
      );

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ success: false, error: err.message }));
    }
  });
}


async function getCustomerPoints(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });
  req.on('end', async () => {
    try {
      const { customerId } = JSON.parse(body || '{}');
      
      if (customerId == null || customerId === '') {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error: 'customerId is required' }));
      }
      
      const { rows } = await pool.query(
        'SELECT "points" AS points FROM customer WHERE id = $1',
        [customerId]
      );
      
      if (rows.length === 0) {
        res.writeHead(404, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error: 'Customer not found', points: 0 }));
      }
      
      const points = rows[0].points ?? 0;
      
      res.writeHead(200, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ points: Number(points) }));
    } catch (err) {
      console.error('Error in getCustomerPoints:', err && err.stack ? err.stack : err);
      res.writeHead(500, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ error: 'Database query failed', points: 0 }));
    }
  });
}

//given customer id and points, set that customer's points
async function updateCustomerPoints(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });
  req.on('end', async () => {
    try {
      const { customerId, points } = JSON.parse(body || '{}');
      if (customerId == null || customerId === '' || points == null) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error: 'customerId and points are required' }));
      }
      await pool.query(
        'UPDATE customer SET points = $1 WHERE id = $2',
        [points, customerId]
      );
      res.writeHead(200, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ success: true }));
    } catch (err) {
      console.error('Error in updateCustomerPoints:', err && err.stack ? err.stack : err);
      res.writeHead(500, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ error: 'Database update failed' }));
    }
  });
}