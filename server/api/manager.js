import { pool } from '../db/pool.js';

// Simple low‑stock threshold (no DB thresholds exist yet)
const LOW_STOCK_THRESHOLD = 10;

// ===== Menu audit log helpers =====
// We keep a simple audit trail in Postgres so managers can review edits.
// Table is created lazily if it doesn't exist.
async function ensureMenuAuditTable() {
  // Match the existing DB table name/columns: menu_audit
  await pool.query(`
    CREATE TABLE IF NOT EXISTS menu_audit (
      id SERIAL PRIMARY KEY,
      action VARCHAR(20) NOT NULL,              -- 'create' | 'update' | 'delete'
      menu_item_id INTEGER,
      changed_by INTEGER,
      before_data JSONB,
      after_data JSONB,
      changed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

// Create z_report_log table if it doesn't exist
async function ensureZReportTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS z_report_log (
      id SERIAL PRIMARY KEY,
      biz_date DATE NOT NULL UNIQUE,
      run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      totals JSONB
    );
  `);
}

async function logMenuChange({ action, menuItemId, beforeData, afterData, user }) {
  try {
    await ensureMenuAuditTable();
    await pool.query(
      `INSERT INTO menu_audit (action, menu_item_id, changed_by, before_data, after_data)
       VALUES ($1,$2,$3,$4,$5)`,
      [
        action,
        menuItemId ?? null,
        user?.id ?? null,
        beforeData ?? null,
        afterData ?? null,
      ]
    );
  } catch (e) {
    // Audit failure should not block core flows.
    console.error('logMenuChange failed:', e && e.stack ? e.stack : e);
  }
}

// Fetch a single menu item with ingredients in the same shape as getMenuItems.
async function fetchMenuItemById(id) {
  const sql = `
    SELECT mi.id,
           mi.name,
           mi.price,
           COALESCE(
             json_agg(
               json_build_object(
                 'inventoryId', r."inventoryId",
                 'quantity', r.quantity::float,
                 'unit', r.unit,
                 'inventoryName', inv.name
               )
               ORDER BY inv.name
             ) FILTER (WHERE r."inventoryId" IS NOT NULL),
             '[]'::json
           ) AS ingredients
    FROM menuitem mi
    LEFT JOIN recipe r ON r."menuItemId" = mi.id
    LEFT JOIN inventory inv ON inv.id = r."inventoryId"
    WHERE mi.id = $1
    GROUP BY mi.id;
  `;
  const { rows } = await pool.query(sql, [id]);
  return rows[0] || null;
}

// Helper to extract pathname from the request URL
function getPathname(req) {
    try {
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        return parsed.pathname;
    } catch {
        return req.url;
    }
}

// Manager-only gate for all endpoints in this file.
// Assumes server.js attaches req.user from a JWT.
function requireManagerAccess(req, res) {
    // Allow CORS preflight to pass through
    if (req.method === 'OPTIONS') return true;

    if (!req.user) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Authentication required' }));
        return false;
    }

    const role = req.user.role;
    const isManager = role === 'manager' || role === 'Manager' || req.user.isManager === true || req.user.is_manager === true;

    if (!isManager) {
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Manager access required' }));
        return false;
    }

    return true;
}

export function handleManager(req, res) {
    const pathname = getPathname(req);

    // Block all manager endpoints unless user is a manager
    if (!requireManagerAccess(req, res)) return;

    // REST-style menu aliases (so /api/manager/menu works)
    if (pathname === '/api/manager/menu' && req.method === 'GET') {
        return getMenuItems(req, res);
    }
    if (pathname === '/api/manager/menu' && req.method === 'POST') {
        // Reuse existing create handler
        return createMenuItem(req, res);
    }
    // Optional REST-style id routes; body should still include { id, ... }
    if (pathname.startsWith('/api/manager/menu/') && req.method === 'PUT') {
        return updateMenuItem(req, res);
    }
    if (pathname.startsWith('/api/manager/menu/') && req.method === 'DELETE') {
        return deleteMenuItem(req, res);
    }

    // REST-style inventory alias (so /api/manager/inventory works)
    if (pathname === '/api/manager/inventory' && req.method === 'GET') {
        return getInventoryLow(req, res);
    }

    // REST-style inventory movement aliases
    if ((pathname === '/api/manager/inventoryMovement' || pathname === '/api/manager/inventoryMovementReport')
        && req.method === 'GET') {
        return getInventoryMovement(req, res);
    }

    // REST-style audit alias (so /api/manager/menuAudit works)
    if (pathname === '/api/manager/menuAudit' && req.method === 'GET') {
        return getMenuAudit(req, res);
    }

    if (pathname.endsWith('/getMenuAudit') && req.method === 'GET') {
        return getMenuAudit(req, res);
    }

    // Customer feedback (ratings + free‑text comments)
    if (pathname.endsWith('/getFeedback') || pathname === '/api/manager/feedback') {
      if (req.method !== 'GET') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
      }
      return getFeedback(req, res);
    }

    if (pathname.endsWith('/getSales')) return getSales(req, res);
    if (pathname.endsWith('/getInventory')) return getInventory(req, res);
    if (pathname.endsWith('/getInventoryLow')) return getInventoryLow(req, res);
    if (pathname.endsWith('/getInventoryMovement')) return getInventoryMovement(req, res);
    if (pathname.endsWith('/getInventoryMovementReport')) return getInventoryMovement(req, res);
    if (pathname.endsWith('/getSalesSummary')) return getSalesSummary(req, res);
    if (pathname.endsWith('/getProductUsage')) return getProductUsage(req, res);
    if (pathname.endsWith('/getMonthlySummary')) return getMonthlySummary(req, res);
    if (pathname.endsWith('/getXReport')) return getXReport(req, res);
    if (pathname.endsWith('/runZReport')) return runZReport(req, res);
    if (pathname.endsWith('/editInventoryItem')) return editInventoryItem(req, res);
    if (pathname.endsWith('/getMenuItems')) return getMenuItems(req, res);
    if (pathname.endsWith('/createMenuItem')) return createMenuItem(req, res);
    if (pathname.endsWith('/updateMenuItem')) return updateMenuItem(req, res);
    if (pathname.endsWith('/deleteMenuItem')) return deleteMenuItem(req, res);
    if (pathname.endsWith('/getStaff')) return getStaff(req, res);
    if (pathname.endsWith('/createStaff')) return createStaff(req, res);
    if (pathname.endsWith('/updateStaff')) return updateStaff(req, res);
    if (pathname.endsWith('/deleteStaff')) return deleteStaff(req, res);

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

// GET /api/manager/inventory
// Returns inventory sorted by lowest quantity first, with per-item thresholds.
export async function getInventoryLow(req, res) {
  if (req.method === 'GET') {
    try {
      console.log('getInventoryLow request received');

      // Optional override: /api/manager/getInventoryLow?threshold=50
      const { threshold: globalThreshold } = parseQueryParams(req);
      const globalTh = Number.isFinite(Number(globalThreshold))
        ? Number(globalThreshold)
        : null;

      const { rows } = await pool.query(
        'SELECT id, name, quantity, unit, threshold FROM inventory ORDER BY quantity ASC, id ASC'
      );

      const data = rows.map((r) => {
        const qty = Number(r.quantity);

        // Per-item threshold from DB, with a fallback if some rows are still NULL
        const dbThreshold =
          r.threshold !== null && r.threshold !== undefined
            ? Number(r.threshold)
            : LOW_STOCK_THRESHOLD;

        // Optional global override from the query string, used only for comparisons
        const effectiveThreshold = globalTh ?? dbThreshold;

        return {
          id: r.id,
          name: r.name,
          unit: r.unit,
          quantity: qty,
          threshold: dbThreshold,        // what you see in the table
          effectiveThreshold,            // what is used for the low-stock check
          isLow: qty <= effectiveThreshold,
        };
      });

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(data));
    } catch (err) {
      console.error('Error in getInventoryLow:', err && err.stack ? err.stack : err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'Database query failed',
          details: err.message,
        }),
      );
    }
  } else {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }
}

// GET /api/manager/getMenuAudit?limit=100  (reads from menu_audit)
// Returns most recent menu edits with before/after snapshots.
export async function getMenuAudit(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  try {
    await ensureMenuAuditTable();
    const { limit } = parseQueryParams(req);
    const l = Math.min(500, Math.max(1, parseInt(limit, 10) || 100));
    const { rows } = await pool.query(
      `SELECT id, action, menu_item_id AS "menuItemId",
              changed_by AS "changedById",
              before_data AS "before",
              after_data AS "after",
              changed_at AS "changedAt"
       FROM menu_audit
       ORDER BY changed_at DESC
       LIMIT $1;`,
      [l]
    );

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(rows));
  } catch (err) {
    console.error('Error in getMenuAudit:', err && err.stack ? err.stack : err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Database query failed' }));
  }
}

// GET /api/manager/getFeedback or /api/manager/feedback
// Returns recent customer feedback (rating + comments) ordered by most recent first.
export async function getFeedback(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  try {
    const sql = `
      SELECT
        id,
        orderdate,
        rating,
        comments
      FROM feedback
      ORDER BY orderdate DESC, id DESC;
    `;
    const { rows } = await pool.query(sql);

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(rows));
  } catch (err) {
    console.error('Error in getFeedback:', err && err.stack ? err.stack : err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Database query failed' }));
  }
}

// Parse query parameters from the request URL without extra frameworks.
function parseQueryParams(req) {
    try {
        // Use the request host as base so URL can be resolved on localhost
        const parsed = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
        return Object.fromEntries(parsed.searchParams.entries());
    } catch (e) {
        return {};
    }
}

// Normalize a date-like string to YYYY-MM-DD when possible.
function normalizeDateString(s) {
  if (!s) return null;
  const str = String(s).trim();
  // already YYYY-MM-DD
  if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
  const d = new Date(str);
  if (!isNaN(d.getTime())) return d.toISOString().slice(0, 10);
  // fallback: take first 10 chars if they look like a date prefix
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  return null;
}

// Return a paginated sales summary grouped by menu item for a date range.
export async function getSalesSummary(req, res) {
    if (req.method !== 'POST' && req.method !== 'GET') {
        res.writeHead(405, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
    }

    // Support both POST body ({startDate,endDate}) and GET query (?from=...&to=...)
    const handle = async (payload) => {
        try {
            let { startDate, endDate, from, to, page = 1, limit = 25 } = payload || {};
            // allow GET style
            startDate = startDate || from;
            endDate = endDate || to;

            if (!startDate || !endDate) {
                res.writeHead(400, { 'Content-Type': 'application/json' });
                return res.end(JSON.stringify({ error: 'startDate/endDate (or from/to) are required' }));
            }

            // Defensive pagination handling
            const p = Math.max(1, parseInt(page, 10) || 1);
            const l = Math.min(100, Math.max(1, parseInt(limit, 10) || 25));
            const offset = (p - 1) * l;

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
            console.error('Error in getSalesSummary:', err && err.stack ? err.stack : err);
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({
                error: 'Database query failed',
                hint: 'Verify table names/columns in getSalesSummary SQL match your schema.'
            }));
        }
    };

    if (req.method === 'GET') {
        const qp = parseQueryParams(req);
        return handle(qp);
    }

    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', async () => {
        let payload = {};
        try { payload = JSON.parse(body || '{}'); } catch {}
        return handle(payload);
    });
}

// Return total ingredient usage over a date range for product usage charts.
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

// server/api/manager.js

// Return aggregated inventory usage over a date range based on orders.
// Used by the Inventory Movement report in the manager UI.
export async function getInventoryMovement(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  try {
    const { from, to, limit } = parseQueryParams(req);

    // Default: last 7 days if params are not provided
    const today = new Date();
    const formatHelper = (d) => d.toLocaleDateString('en-CA');

    const defaultTo = formatHelper(today).slice(0, 10);
    const defaultFrom = formatHelper(
      new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000)
    ).slice(0, 10);

    const fromDate = normalizeDateString(from) || defaultFrom;
    const toDate = normalizeDateString(to) || defaultTo;
    const rowLimit = Math.min(1000, Math.max(1, parseInt(limit, 10) || 500));

    // This mirrors the manual psql script you ran, but parameterized for a date range:
    // - "Order" (date), orderitem ("orderId","menuItemId")
    // - recipe ("menuItemId","inventoryId",quantity,unit)
    // - topping/toppingRecipe for topping usage
    // - inventory (id,name,unit,quantity)
    //
    // We treat "to" as inclusive on the UI and implement it as [from, to+1day) here.
    const sql = `
      WITH items AS (
        SELECT
          o.id          AS order_id,
          o.date::date  AS day,
          oi."menuItemId",
          1             AS item_count
        FROM "Order" o
        JOIN orderitem oi ON oi."orderId" = o.id
        WHERE o.date >= $1::date
          AND o.date <  ($2::date + INTERVAL '1 day')
      ),
      base_usage AS (
        SELECT
          r."inventoryId" AS inventory_id,
          SUM(r.quantity * items.item_count) AS used
        FROM items
        JOIN recipe r ON r."menuItemId" = items."menuItemId"
        GROUP BY r."inventoryId"
      ),
      topping_items AS (
        SELECT
          o.id         AS order_id,
          o.date::date AS day,
          oit."toppingId"
        FROM "Order" o
        JOIN orderitem oi          ON oi."orderId" = o.id
        JOIN orderitem_topping oit ON oit."orderItemId" = oi.id
        WHERE o.date >= $1::date
          AND o.date <  ($2::date + INTERVAL '1 day')
      ),
      topping_usage AS (
        SELECT
          tr."inventoryId" AS inventory_id,
          SUM(tr.quantity) AS used
        FROM topping_items ti
        JOIN "ToppingRecipe" tr ON tr."toppingId" = ti."toppingId"
        GROUP BY tr."inventoryId"
      ),
      combined AS (
        SELECT
          inv.id   AS inventory_id,
          inv.name AS inventory_name,
          inv.unit AS inventory_unit,
          COALESCE(b.used, 0) + COALESCE(t.used, 0) AS total_used
        FROM inventory inv
        LEFT JOIN base_usage    b ON b.inventory_id = inv.id
        LEFT JOIN topping_usage t ON t.inventory_id = inv.id
      )
      SELECT
        c.inventory_id   AS "inventoryId",
        c.inventory_name AS "inventoryName",
        c.inventory_unit AS unit,
        c.total_used     AS "totalUsed",
        i.quantity       AS "currentQuantity"
      FROM combined c
      JOIN inventory i ON i.id = c.inventory_id
      WHERE c.total_used <> 0
      ORDER BY c.inventory_id
      LIMIT $3;
    `;

    const { rows } = await pool.query(sql, [fromDate, toDate, rowLimit]);

    // Normalize numeric fields and derive a "beforeQuantity" that represents
    // the approximate stock level before this date range's usage.
    const result = rows.map((r) => {
      const totalUsed = Number(r.totalUsed ?? 0);
      const currentQuantity = Number(r.currentQuantity ?? 0);
      return {
        inventoryId: r.inventoryId,
        inventoryName: r.inventoryName,
        unit: r.unit,
        totalUsed,
        currentQuantity,
        beforeQuantity: currentQuantity + totalUsed,
      };
    });

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(result));
  } catch (err) {
    console.error('Error in getInventoryMovement:', err && err.stack ? err.stack : err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Failed to fetch inventory movement' }));
  }
}

// Return a high-level monthly summary of orders, revenue, and top items.
export async function getMonthlySummary(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  try {
    const sql = `
      WITH monthly_orders AS (
        SELECT *
        FROM "Order"
        WHERE date >= date_trunc('month', CURRENT_DATE)
          AND date < (CURRENT_DATE + INTERVAL '1 day')
      ),
      order_items AS (
        SELECT oi.*, mi.name AS menu_name
        FROM orderitem oi
        JOIN menuitem mi ON mi.id = oi."menuItemId"
        JOIN monthly_orders o ON o.id = oi."orderId"
      )
      SELECT
        (SELECT COUNT(*) FROM monthly_orders) AS total_orders,
        (SELECT COALESCE(SUM(price), 0) FROM monthly_orders) AS total_revenue,
        (SELECT COALESCE(AVG(price), 0) FROM monthly_orders) AS avg_ticket,
        (
          SELECT json_agg(row_to_json(t))
          FROM (
            SELECT menu_name AS name,
                   COUNT(*)   AS times_ordered
            FROM order_items
            GROUP BY menu_name
            ORDER BY times_ordered DESC
            LIMIT 5
          ) t
        ) AS top_items;
    `;

    const { rows } = await pool.query(sql);
    const row = rows[0] || {};

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        totalOrders: Number(row.total_orders || 0),
        totalRevenue: Number(row.total_revenue || 0),
        avgTicket: Number(row.avg_ticket || 0),
        topItems: row.top_items || [],
      }),
    );
  } catch (err) {
    console.error('Error in getMonthlySummary:', err && err.stack ? err.stack : err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Database query failed' }));
  }
}

// X-Report: current-day totals and hourly breakdown with no side effects.
// X-Report: per-day totals and hourly breakdown with no side effects.
export async function getXReport(req, res) {
  const generateReportFor = async (rawDate) => {
    try {
      const bizDate = normalizeDateString(new Date().toISOString());
      //check if Z-Report was already run today
      const checkRes = await pool.query(
        'SELECT 1 FROM z_report_log WHERE biz_date = $1 LIMIT 1;',
        [bizDate]
      );
      if (checkRes.rows.length > 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Z-Report already run for this date', date: bizDate }));
      }

      const normalized = normalizeDateString(rawDate || new Date());

      if (!normalized) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid date for X-Report' }));
      }

      console.log('getXReport for date:', {
        rawDate,
        normalized,
      });

      const summarySql = `
        SELECT
          COUNT(*)::int                    AS order_count,
          COALESCE(SUM(price), 0)::numeric AS total_sales
        FROM "Order"
        WHERE date >= $1::date
          AND date < ($1::date + INTERVAL '1 day');
      `;

      const hourlySql = `
        SELECT
          EXTRACT(HOUR FROM date)::int       AS hour,
          COUNT(*)::int                      AS order_count,
          COALESCE(SUM(price), 0)::numeric   AS total_sales
        FROM "Order"
        WHERE date >= $1::date
          AND date < ($1::date + INTERVAL '1 day')
        GROUP BY hour
        ORDER BY hour ASC;
      `;

      const [summaryResult, hourlyResult] = await Promise.all([
        pool.query(summarySql, [normalized]),
        pool.query(hourlySql, [normalized]),
      ]);

      const summaryRow = summaryResult.rows[0] || {};

      const hourly = hourlyResult.rows.map((row) => ({
        // hour 0–23 so the client can render labels like "13:00–14:00"
        hour: typeof row.hour === 'number' ? row.hour : Number(row.hour),
        orderCount: row.order_count ?? 0,
        totalSales: Number(row.total_sales ?? 0),
      }));

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          date: normalized,
          orderCount: summaryRow.order_count ?? 0,
          totalSales: Number(summaryRow.total_sales ?? 0),
          hourly,
        }),
      );
    } catch (err) {
      console.error('Error in getXReport:', err && err.stack ? err.stack : err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Database query failed' }));
    }
  };

  if (req.method === 'GET') {
    const { date, day, reportDate, from, to } = parseQueryParams(req);
    const rawDate = date || day || reportDate || from || to || new Date();
    console.log('getXReport GET params:', { date, day, reportDate, from, to, rawDate });
    return generateReportFor(rawDate);
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk.toString();
    });
    req.on('end', async () => {
      let payload = {};
      try {
        payload = JSON.parse(body || '{}');
      } catch {
        payload = {};
      }

      const { date, day, reportDate, from, to } = payload;
      const rawDate = date || day || reportDate || from || to || new Date();
      console.log('getXReport POST payload:', { date, day, reportDate, from, to, rawDate });
      return generateReportFor(rawDate);
    });
    return;
  }

  res.writeHead(405, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Method Not Allowed' }));
}

//helper for Z-Report to convert UTC business date to central time
function toCentralDateString(bizDateUTC) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date(bizDateUTC));
}

// Z-Report: business day summary with logging and one-run-per-date enforcement.
export async function runZReport(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  let body = '';
  req.on('data', chunk => { body += chunk.toString(); });
  req.on('end', async () => {
    let payload = {};
    try { payload = JSON.parse(body || '{}'); } catch { payload = {}; }
    const { date, day, reportDate } = payload;
    const rawDate = date || day || reportDate || new Date().toISOString();
    const bizDate = normalizeDateString(rawDate);
    if (!bizDate) {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Invalid date for Z-Report' }));
    }
    try {
      await ensureZReportTable();
      // Check if Z-report already run for this date
      const checkRes = await pool.query(
        'SELECT 1 FROM z_report_log WHERE biz_date = $1 LIMIT 1;',
        [bizDate]
      );
      if (checkRes.rows.length > 0) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Z-Report already run for this date', date: bizDate }));
      }
      // Compute summary for this business date
      const summarySql = `
        SELECT
          COUNT(*)::int                    AS order_count,
          COALESCE(SUM(price), 0)::numeric AS total_sales,
          COALESCE(AVG(price), 0)::numeric AS avg_ticket
        FROM "Order"
        WHERE date >= $1::date
          AND date < ($1::date + INTERVAL '1 day');
      `;
      const hourlySql = `
        SELECT
          EXTRACT(HOUR FROM date)::int       AS hour,
          COUNT(*)::int                      AS order_count,
          COALESCE(SUM(price), 0)::numeric   AS total_sales,
          COALESCE(AVG(price), 0)::numeric   AS avg_price
        FROM "Order"
        WHERE date >= $1::date
          AND date < ($1::date + INTERVAL '1 day')
        GROUP BY hour
        ORDER BY hour ASC;
      `;
      const [summaryResult, hourlyResult] = await Promise.all([
        pool.query(summarySql, [toCentralDateString(bizDate)]),
        pool.query(hourlySql, [toCentralDateString(bizDate)])
      ]);
      const summaryRow = summaryResult.rows[0] || {};
      const orderCount = summaryRow.order_count ?? 0;
      const totalSales = Number(summaryRow.total_sales ?? 0);
      const avgTicket = Number(summaryRow.avg_ticket ?? 0);
      const hourly = hourlyResult.rows.map(row => ({
        hour: typeof row.hour === 'number' ? row.hour : Number(row.hour),
        orderCount: row.order_count ?? 0,
        totalSales: Number(row.total_sales ?? 0),
        avgPrice: Number(row.avg_price ?? 0),
      }));
      const responseObj = {
        date: bizDate,
        orderCount,
        totalSales,
        avgTicket,
        hourly,
      };
      // Write to z_report_log
      await pool.query(
        'INSERT INTO z_report_log (biz_date, totals) VALUES ($1, $2::jsonb);',
        [bizDate, JSON.stringify(responseObj)]
      );
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(responseObj));
    } catch (err) {
      console.error('Error in runZReport:', err && err.stack ? err.stack : err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Database query failed' }));
    }
  });
}
export async function editInventoryItem(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }

  let body = '';
  req.on('data', chunk => {
    body += chunk.toString();
  });

  req.on('end', async () => {
    try {
      const payload = JSON.parse(body || '{}');

      // Allow for multiple shapes from the frontend
      const modificationIndexRaw = payload.modificationIndex ?? payload.mode ?? payload.actionIndex;
      const modificationIndex = Number.isFinite(Number(modificationIndexRaw))
        ? Number(modificationIndexRaw)
        : modificationIndexRaw;

      // For existing item operations we might get several keys
      const itemId =
        payload.itemId ??
        payload.id ??
        payload.inventoryId ??
        (payload.item && payload.item.id);

      const rawQuantity =
        payload.newQuantity ??
        payload.quantity ??
        (payload.item && payload.item.quantity);

      const newQuantity = Number(rawQuantity ?? 0);

      // For the "add new inventory item" path we may get newItem, item, or top-level fields
      const newItemData =
        payload.newItem ||
        payload.item ||
        {
          id: payload.id,
          name: payload.name,
          quantity: payload.quantity,
          unit: payload.unit,
        };

      console.log('editInventoryItem payload:', {
        modificationIndex,
        itemId,
        newQuantity,
        newItemData,
      });

      let query;
      let params;

      // 0: Add stock to existing item
      if (modificationIndex === 0) {
        if (!itemId || !Number.isFinite(newQuantity) || newQuantity <= 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Valid itemId and positive quantity required for Add' }));
        }
        query = 'UPDATE inventory SET quantity = quantity + $1 WHERE id = $2 RETURNING *';
        params = [newQuantity, itemId];
      }

      // 1: Remove stock from existing item
      else if (modificationIndex === 1) {
        if (!itemId || !Number.isFinite(newQuantity) || newQuantity <= 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Valid itemId and positive quantity required for Remove' }));
        }
        query = 'UPDATE inventory SET quantity = GREATEST(0, quantity - $1) WHERE id = $2 RETURNING *';
        params = [newQuantity, itemId];
      }

      // 2: Set absolute stock for existing item
      else if (modificationIndex === 2) {
        if (!itemId || !Number.isFinite(newQuantity) || newQuantity < 0) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Valid itemId and non-negative quantity required for Set' }));
        }
        query = 'UPDATE inventory SET quantity = $1 WHERE id = $2 RETURNING *';
        params = [newQuantity, itemId];
      }

      // 3: Create a brand-new inventory item
      else if (modificationIndex === 3) {
        if (!newItemData || typeof newItemData !== 'object') {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'Missing new inventory item data' }));
        }

        const name = String(newItemData.name || '').trim();
        if (!name) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'New inventory item requires a name' }));
        }

        const qty = Number.isFinite(Number(newItemData.quantity))
          ? Number(newItemData.quantity)
          : 0;

        const unit = newItemData.unit ? String(newItemData.unit).trim() : null;

        const threshold = newItemData.threshold ? String(newItemData.threshold).trim() : null;

        // Generate next numeric id for inventory
        const nextId = await getNextId('inventory');

        // Build the row we will insert; we only use columns we know exist.
        // Any other columns on the table will take their DB defaults.
        const dbItem = {
          id: nextId,
          name,
          quantity: qty,
          unit,
          threshold: threshold
        };

        const columns = Object.keys(dbItem);
        const values = Object.values(dbItem);
        const placeholders = columns.map((_, i) => '$' + (i + 1)).join(', ');
        const columnNames = columns.map(col => '"' + col + '"').join(', ');

        query =
          'INSERT INTO inventory (' +
          columnNames +
          ') VALUES (' +
          placeholders +
          ') RETURNING *';
        params = values;
      }

      // 4: Delete inventory item
      else if (modificationIndex === 4) {
        if (!itemId) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          return res.end(JSON.stringify({ error: 'itemId is required to delete inventory item' }));
        }
        query = 'DELETE FROM inventory WHERE id = $1 RETURNING *';
        params = [itemId];
      }

      // Unknown modification index
      else {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Invalid modificationIndex' }));
      }

      const { rows } = await pool.query(query, params);

      if (!rows.length && modificationIndex === 4) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Item not found' }));
      }

      if (!rows.length) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'Item not found' }));
      }

      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(rows[0]));
    } catch (err) {
      console.error('Error in editInventoryItem:', err && err.stack ? err.stack : err);
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Database query failed' }));
    }
  });
}

async function getMenuItems(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }
  try {
    const sql = `
      SELECT mi.id,
             mi.name,
             mi.price,
             mi.baseteaid,  -- include base tea id (1=Black,2=Green,3=Oolong)
             COALESCE(
               json_agg(
                 json_build_object(
                   'inventoryId', r."inventoryId",
                   'quantity', r.quantity::float,
                   'unit', r.unit,
                   'inventoryName', inv.name
                 )
                 ORDER BY inv.name
               ) FILTER (WHERE r."inventoryId" IS NOT NULL),
               '[]'::json
             ) AS ingredients
      FROM menuitem mi
      LEFT JOIN recipe r ON r."menuItemId" = mi.id
      LEFT JOIN inventory inv ON inv.id = r."inventoryId"
      GROUP BY mi.id
      ORDER BY mi.name;
    `;
    const { rows } = await pool.query(sql);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(rows));
  } catch (err) {
    console.error('Error getMenuItems:', err);
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Database query failed', details: err.message }));
  }
}

async function getNextId(table) {
  const { rows } = await pool.query(`SELECT COALESCE(MAX(id),0)+1 AS next FROM ${table}`);
  return rows[0].next;
}

async function createMenuItem(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }
  let body = ''; req.on('data', c => body += c.toString());
  req.on('end', async () => {
    try {
      const { name, price, baseteaid, ingredients = [] } = JSON.parse(body || '{}');
      if (!name || price == null || baseteaid == null) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'name, price, and baseteaid are required' }));
      }

      await pool.query('BEGIN');
      const menuId = await getNextId('menuitem');
      await pool.query(
        'INSERT INTO menuitem (id,name,price,baseteaid) VALUES ($1,$2,$3,$4)',
        [menuId, name, price, baseteaid]
      );

      let nextRecipeId = await getNextId('recipe');
      for (const ing of ingredients) {
        const qty = Number(ing.quantity);
        if (qty > 0 && ing.inventoryId != null) {
          await pool.query(
            'INSERT INTO recipe (id,"menuItemId","inventoryId",quantity,unit) VALUES ($1,$2,$3,$4,$5)',
            [nextRecipeId++, menuId, ing.inventoryId, qty, ing.unit || null]
          );
        }
      }

      await pool.query('COMMIT');

      const afterData = await fetchMenuItemById(menuId);
      await logMenuChange({ action: 'create', menuItemId: menuId, beforeData: null, afterData, user: req.user });

      req.url = req.url.replace('/createMenuItem', '/getMenuItems');
      return getMenuItems(req, res);
    } catch (err) {
      console.error('Error createMenuItem:', err);
      try { await pool.query('ROLLBACK'); } catch {}
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Create failed', details: err.message }));
    }
  });
}

async function updateMenuItem(req, res) {
  if (req.method !== 'POST' && req.method !== 'PUT') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }
  let body = ''; req.on('data', c => body += c.toString());
  req.on('end', async () => {
    try {
      const { id, name, price, baseteaid, ingredients = [] } = JSON.parse(body || '{}');
      if (!id || !name || price == null || baseteaid == null) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'id, name, price, baseteaid are required' }));
      }

      const beforeData = await fetchMenuItemById(id);

      await pool.query('BEGIN');
      await pool.query('UPDATE menuitem SET name=$1, price=$2, baseteaid=$3 WHERE id=$4', [name, price, baseteaid, id]);
      await pool.query('DELETE FROM recipe WHERE "menuItemId" = $1', [id]);

      let nextRecipeId = await getNextId('recipe');
      for (const ing of ingredients) {
        const qty = Number(ing.quantity);
        if (qty > 0 && ing.inventoryId != null) {
          await pool.query(
            'INSERT INTO recipe (id,"menuItemId","inventoryId",quantity,unit) VALUES ($1,$2,$3,$4,$5)',
            [nextRecipeId++, id, ing.inventoryId, qty, ing.unit || null]
          );
        }
      }

      await pool.query('COMMIT');

      const afterData = await fetchMenuItemById(id);
      await logMenuChange({ action: 'update', menuItemId: id, beforeData, afterData, user: req.user });

      req.url = req.url.replace('/updateMenuItem', '/getMenuItems');
      return getMenuItems(req, res);
    } catch (err) {
      console.error('Error updateMenuItem:', err);
      try { await pool.query('ROLLBACK'); } catch {}
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Update failed', details: err.message }));
    }
  });
}

async function deleteMenuItem(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.writeHead(405, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Method Not Allowed' }));
  }
  let body = '';
  req.on('data', c => body += c.toString());
  req.on('end', async () => {
    try {
      const { id } = JSON.parse(body || '{}');
      if (!id) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'id required' }));
      }
      const beforeData = await fetchMenuItemById(id);
      await pool.query('BEGIN');
      await pool.query('DELETE FROM recipe WHERE "menuItemId" = $1', [id]);
      await pool.query('DELETE FROM menuitem WHERE id = $1', [id]);
      await pool.query('COMMIT');

      // Audit: delete
      await logMenuChange({
        action: 'delete',
        menuItemId: id,
        beforeData,
        afterData: null,
        user: req.user,
      });

      req.url = req.url.replace('/deleteMenuItem', '/getMenuItems');
      return getMenuItems(req, res);
    } catch (err) {
      console.error('Error deleteMenuItem:', err);
      try { await pool.query('ROLLBACK'); } catch {}
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Delete failed', details: err.message }));
    }
  });
}

async function getStaff(req, res) {
  if (req.method !== 'GET') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, "isManager" AS is_manager FROM employee ORDER BY id ASC'
    );
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify(rows));
  } catch (e) {
    console.error('getStaff', e);
    res.writeHead(500, {'Content-Type':'application/json'});
    res.end(JSON.stringify({ error:'Query failed' }));
  }
}

async function createStaff(req, res) {
  if (req.method !== 'POST') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  let body=''; req.on('data',c=>body+=c); req.on('end', async () => {
    try {
      const { name, email, is_manager = false } = JSON.parse(body || '{}');
      if (!name || !name.trim()) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'Name required' }));
      }
      if (!email || !email.trim()) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'Email required' }));
      }
      const newId = (await pool.query('SELECT COALESCE(MAX(id),0)+1 AS next FROM employee')).rows[0].next;
      await pool.query(
        'INSERT INTO employee (id, name, email, "isManager") VALUES ($1,$2,$3,$4)',
        [newId, name.trim(), email.trim().toLowerCase(), !!is_manager]
      );
      return getStaff(req, res);
    } catch(e){
      console.error('createStaff', e);
      res.writeHead(500, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ error:'Insert failed' }));
    }
  });
}

async function updateStaff(req, res) {
  if (req.method !== 'POST' && req.method !== 'PUT') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  let body=''; req.on('data',c=>body+=c); req.on('end', async () => {
    try {
      const { id, name, email, is_manager } = JSON.parse(body || '{}');
      if (id == null || !name || !name.trim()) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'id and name required' }));
      }
      if (email != null && !String(email).trim()) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'Email cannot be empty' }));
      }
      // If email is undefined, keep existing email
      const current = await pool.query('SELECT email FROM employee WHERE id=$1', [id]);
      const nextEmail = (email == null ? current.rows[0]?.email : String(email).trim().toLowerCase());

      await pool.query(
        'UPDATE employee SET name=$1, email=$2, "isManager"=$3 WHERE id=$4',
        [name.trim(), nextEmail, !!is_manager, id]
      );
      return getStaff(req, res);
    } catch(e){
      console.error('updateStaff', e);
      res.writeHead(500, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ error:'Update failed' }));
    }
  });
}

async function deleteStaff(req, res) {
  if (req.method !== 'POST' && req.method !== 'DELETE') {
    res.writeHead(405, {'Content-Type':'application/json'});
    return res.end(JSON.stringify({ error:'Method Not Allowed' }));
  }
  let body=''; req.on('data',c=>body+=c); req.on('end', async () => {
    try {
      const { id } = JSON.parse(body || '{}');
      if (id == null) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'id required' }));
      }
      // Prevent deleting the last remaining manager
      const mgrCountRes = await pool.query('SELECT COUNT(*)::int AS c FROM employee WHERE "isManager" = true');
      const targetRes = await pool.query('SELECT "isManager" AS is_manager FROM employee WHERE id=$1', [id]);
      const targetIsManager = targetRes.rows[0]?.is_manager === true;
      const mgrCount = mgrCountRes.rows[0]?.c ?? 0;
      if (targetIsManager && mgrCount <= 1) {
        res.writeHead(400, {'Content-Type':'application/json'});
        return res.end(JSON.stringify({ error:'Cannot delete the last manager' }));
      }

      await pool.query('DELETE FROM employee WHERE id=$1', [id]);
      return getStaff(req, res);
    } catch(e){
      console.error('deleteStaff', e);
      res.writeHead(500, {'Content-Type':'application/json'});
      res.end(JSON.stringify({ error:'Delete failed' }));
    }
  });
}