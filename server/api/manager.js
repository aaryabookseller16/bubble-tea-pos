import { pool } from '../db/pool.js';

export function handleManager(req, res) {
    const { url } = req;

    if (url.endsWith('/getSales')) return getSales(req, res);
    if (url.endsWith('/getInventory')) return getInventory(req, res);

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'URL not Found' }));
}


export async function getSales(req, res) {
    if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const { startDate, endDate } = JSON.parse(body);
                // Log received dates for debugging
                console.log('getSales request:', { startDate, endDate });

                const { rows } = await pool.query(
                    'SELECT * FROM \"Order\" WHERE date BETWEEN $1 AND $2 ORDER BY date ASC',
                    [startDate, endDate]
                );

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify(rows));
            } catch (err) {
                // Log the error to server console to help debugging
                console.error('Error in getSales:', err && err.stack ? err.stack : err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Database query failed' }));
            }
        });
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
}

export async function getInventory(req, res) {
    if (req.method === 'GET') {
        try {
            const { rows } = await pool.query('SELECT * FROM inventory ORDER BY id ASC');
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(rows));
        } catch (err) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Database query failed' }));
        }
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
}