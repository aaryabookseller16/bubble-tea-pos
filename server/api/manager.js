import { pool } from '../db/pool.js';

// Helper to extract pathname from the request URL
function getPathname(req) {
    try {
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        return parsed.pathname;
    } catch {
        return req.url;
    }
}

export function handleManager(req, res) {
    const pathname = getPathname(req);

    if (pathname.endsWith('/getSales')) return getSales(req, res);
    if (pathname.endsWith('/getInventory')) return getInventory(req, res);
    if (pathname.endsWith('/getSalesSummary')) return getSalesSummary(req, res);
    if (pathname.endsWith('/getProductUsage')) return getProductUsage(req, res);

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

/**
 * Utility: safely parse query params from the incoming request URL
 * without introducing any framework (keeps this file "manual router" style).
 * Example: /api/manager/getProductUsage?from=2025-11-01&amp;to=2025-11-30
 */
function parseQueryParams(req) {
    try {
        // Use the request host as base so URL can be resolved on localhost
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        return Object.fromEntries(parsed.searchParams.entries());
    } catch (e) {
        return {};
    }
}

/**
 * POST /api/manager/getSalesSummary
 * Body: { "startDate": "YYYY-MM-DD", "endDate": "YYYY-MM-DD" }
 *
 * Purpose:
 *  - Returns a summarized sales report grouped by menu item within a date range.
 *  - This is distinct from getSales (which returns raw order rows).
 *
 * Notes on schema assumptions (adjust SQL to your actual schema):
 *  - orders(id, created_at)
 *  - order_items(id, order_id, menu_item_id, qty, unit_price)
 *  - menu_items(id, name)
 *
 * If your schema differs (e.g., capitalized "Order", "OrderItem", etc.),
 * update the table/column names in the SQL below accordingly.
 */
export async function getSalesSummary(req, res) {
    if (req.method !== 'POST') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }

    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
        try {
            const { startDate, endDate, page = 1, limit = 25 } = JSON.parse(body || '{}');

            if (!startDate || !endDate) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'startDate and endDate are required' }));
            }

            // Defensive pagination handling
            const p = Math.max(1, parseInt(page, 10) || 1);
            const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
            const offset = (p - 1) * l;

            // ===== Adjust table/column names here to match your DB =====
            const detailSql = `
                SELECT mi.id,
                       mi.name,
                       COUNT(oi.id)                        AS qty_sold,
                       COUNT(oi.id) * COALESCE(mi.price,0) AS revenue
                FROM "Order" o
                JOIN orderitem oi ON oi."orderId" = o.id
                JOIN menuitem mi  ON mi.id = oi."menuItemId"
                WHERE o.date >= $1::date
                  AND o.date < ($2::date + INTERVAL '1 day')
                GROUP BY mi.id, mi.name, mi.price
                ORDER BY revenue DESC
                LIMIT $3 OFFSET $4;
            `;

            const countSql = `
                SELECT COUNT(*)::int AS total_rows
                FROM (
                    SELECT mi.id
                    FROM "Order" o
                    JOIN orderitem oi ON oi."orderId" = o.id
                    JOIN menuitem mi  ON mi.id = oi."menuItemId"
                    WHERE o.date >= $1::date
                      AND o.date < ($2::date + INTERVAL '1 day')
                    GROUP BY mi.id
                ) t;
            `;

            const [detail, count] = await Promise.all([
                pool.query(detailSql, [startDate, endDate, l, offset]),
                pool.query(countSql, [startDate, endDate])
            ]);

            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                data: detail.rows,
                page: p,
                limit: l,
                total: count.rows[0]?.total_rows ?? 0
            }));
        } catch (err) {
            // Helpful error for schema mismatches / missing tables
            console.error('Error in getSalesSummary:', err && err.stack ? err.stack : err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                error: 'Database query failed',
                hint: 'Verify table names/columns in getSalesSummary SQL match your schema.'
            }));
        }
    });
}

/**
 * GET /api/manager/getProductUsage?from=YYYY-MM-DD&amp;to=YYYY-MM-DD
 *
 * Purpose:
 *  - Returns total ingredient usage over a date range, useful for an inventory/product usage chart.
 *
 * Notes on schema assumptions (adjust SQL to your actual schema):
 *  - orders(id, created_at)
 *  - order_items(id, order_id, menu_item_id, qty)
 *  - menu_item_ingredients(menu_item_id, ingredient_id, units_per_item)
 *  - ingredients(id, name, unit)
 *
 * Fallback behavior:
 *  - If your schema doesn’t have recipe mapping tables yet, this endpoint will 500 with a helpful hint.
 */
export async function getProductUsage(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  try {
    const { from, to } = parseQueryParams(req);

    if (!from || !to) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({
          error: 'from and to are required query params (YYYY-MM-DD)',
        }),
      );
    }

    // ✅ Ingredient usage based on your actual schema:
    // "Order" (date), orderitem ("orderId","menuItemId"),
    // recipe ("menuItemId","inventoryId",quantity,unit),
    // inventory (id,name,...)
    const sql = `
      SELECT inv.id,
             inv.name,
             r.unit,
             SUM(r.quantity) AS total_used
      FROM "Order" o
      JOIN orderitem oi ON oi."orderId" = o.id
      JOIN recipe r     ON r."menuItemId" = oi."menuItemId"
      JOIN inventory inv ON inv.id = r."inventoryId"
      WHERE o.date >= $1::date
        AND o.date < ($2::date + INTERVAL '1 day')
      GROUP BY inv.id, inv.name, r.unit
      ORDER BY total_used DESC;
    `;

    const { rows } = await pool.query(sql, [from, to]);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(rows));
  } catch (err) {
    console.error('Error in getProductUsage:', err && err.stack ? err.stack : err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        error: 'Database query failed',
        hint:
          'Verify that "Order", orderitem, recipe, and inventory tables exist and match this SQL.',
      }),
    );
  }
}