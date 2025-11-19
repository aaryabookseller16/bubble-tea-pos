import { pool } from '../db/pool.js';

export function handleManager(req, res) {
    const { url } = req;

    if (url.endsWith('/getSales')) return getSales(req, res);
    if (url.endsWith('/getInventory')) return getInventory(req, res);
    if (url.endsWith('/editInventoryItem')) return editInventoryItem(req, res);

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
            console.log('getInventory request received');
            const { rows } = await pool.query('SELECT * FROM inventory ORDER BY id ASC');
            console.log('getInventory result:', rows);
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(rows));
        } catch (err) {
            console.error('Error in getInventory:', err && err.stack ? err.stack : err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Database query failed', details: err.message }));
        }
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
}

export async function editInventoryItem(req, res) {
    if (req.method === 'POST') {
        let body = '';
        req.on('data', chunk => {
            body += chunk.toString();
        });
        req.on('end', async () => {
            try {
                const { modificationIndex, itemId, newQuantity } = JSON.parse(body);
                console.log('editInventoryItem request:', { modificationIndex, itemId, newQuantity });

                let query, params;

                if (modificationIndex === 0) {
                    // Add stock
                    query = 'UPDATE "Inventory" SET quantity = quantity + $1 WHERE id = $2 RETURNING *';
                    params = [newQuantity, itemId];
                } else if (modificationIndex === 1) {
                    // Remove stock
                    query = 'UPDATE "Inventory" SET quantity = GREATEST(0, quantity - $1) WHERE id = $2 RETURNING *';
                    params = [newQuantity, itemId];
                } else if (modificationIndex === 2) {
                    // Set stock to exact quantity
                    query = 'UPDATE "Inventory" SET quantity = $1 WHERE id = $2 RETURNING *';
                    params = [newQuantity, itemId];
                } else if (modificationIndex === 3) {
                    // Add new inventory item
                    // itemId here is actually the newItemData object
                    const itemData = itemId;
                    const columns = Object.keys(itemData);
                    const values = Object.values(itemData);
                    const placeholders = columns.map((_, i) => `$${i + 1}`).join(', ');
                    const columnNames = columns.map(col => `"${col}"`).join(', ');
                    
                    query = `INSERT INTO "Inventory" (${columnNames}) VALUES (${placeholders}) RETURNING *`;
                    params = values;
                    } else if (modificationIndex === 4) {
                        // Delete inventory item
                        query = 'DELETE FROM "Inventory" WHERE id = $1 RETURNING *';
                        params = [itemId];
                } else {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Invalid modificationIndex' }));
                    return;
                }

                const { rows } = await pool.query(query, params);
                
                    if (modificationIndex === 4 && rows.length === 0) {
                        // For delete, if no rows returned, item didn't exist
                        res.writeHead(404, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'Item not found' }));
                    } else if (rows.length === 0 && modificationIndex !== 4) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Item not found' }));
                } else {
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify(rows[0] || { success: true }));
                }
            } catch (err) {
                console.error('Error in editInventoryItem:', err && err.stack ? err.stack : err);
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: 'Database query failed' }));
            }
        });
    } else {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }
}