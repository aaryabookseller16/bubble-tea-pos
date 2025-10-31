import { pool } from '../db/pool.js';

export async function handleMenu(req, res) {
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
