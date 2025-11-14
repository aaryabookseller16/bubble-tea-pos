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

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'URL not Found' }));
}

//returns next available orderId; i.e., largest orderId in the DB plus one
export async function nextOrderId(req, res) {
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
export async function nextOrderItemId(req, res) {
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
  