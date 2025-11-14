/**
 * This file provides API endpoints and functionality for menu services.
 * 
 * Author: Henry Hoover
 */

//manages connection to the database
import { pool } from '../db/pool.js';

//routes calls to the correct functions
export function handleMenu(req, res) {
  const { url } = req;

  if (url.endsWith('/items')) return getMenuItems(req, res);
  if (url.endsWith('/toppings')) return getToppings(req, res);

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'URL not Found' }));
}

//returns all MenuItems from the database
export async function getMenuItems(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM MenuItem ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rows));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to load menu' }));
    }
  } else {
    res.writeHead(405);
    res.end('Method Not Allowed');
  }
}

//returns all toppings from the database
export async function getToppings(req, res) {
  if (req.method === 'GET') {
    try {
      const { rows } = await pool.query('SELECT * FROM Topping ORDER BY id ASC');
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rows));
    } catch (err) {
      console.error(err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Failed to load menu' }));
    }
  } else {
    res.writeHead(405);
    res.end('Method Not Allowed');
  }
}
