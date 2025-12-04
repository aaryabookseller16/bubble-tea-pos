/**
 * This file provides API endpoints and functionality for customer services.
 * 
 * Author: Henry Hoover
 */
import { pool } from '../db/pool.js';

export function handleCustomer(req, res) {
  const { url } = req;

  if (url.endsWith('/id')) return getCustomerInfo(req, res);
  if (url.endsWith('/register')) return registerCustomer(req, res);

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'URL not Found' }));
}

//given a phone number, return customer id and name, -1 if no customer exists
export async function getCustomerInfo(req, res) {
    //manually parse phone number
    let body = '';
  
    req.on('data', chunk => {
      body += chunk.toString();
    });
  
    req.on('end', async () => {
      try {
        const { phoneNumber } = JSON.parse(body);

        const { rows } = await pool.query(
          `SELECT * FROM Customer WHERE phone = $1`,
          [phoneNumber]
        );
        const customer = rows[0];
  
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({
            id: customer ? customer.id : -1,   // return -1 if not found
            name: customer ? customer.name : 'Customer'
          })
        );
      } catch (err) {
        console.error(err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(
          JSON.stringify({ success: false, error: err.message })
        );
      }
    });
  }


//given customer name and phone number, adds them to the database
export async function registerCustomer(req, res) {
  //manually parse customer information
  let body = '';
  
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', async () => {
    try {
      const { name, phoneNumber } = JSON.parse(body);

      const { rows } = await pool.query(
        `INSERT INTO Customer(phone, name, points)
         VALUES ($1, $2, 0)
         RETURNING id`,
        [phoneNumber, name]
      );
      const customer = rows[0];

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          id: customer ? customer.id : -1
        })
      );
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({ success: false, error: err.message })
      );
    }
  });
}
  
