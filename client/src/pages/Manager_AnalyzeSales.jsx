import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProductUsage, getSalesSummary } from "../services/managerService";

// Simple helpers for formatting and CSV export
function fmtCurrency(n) {
  const x = Number(n || 0);
  if (!Number.isFinite(x)) return '$0.00';
  return `$${x.toFixed(2)}`;
}

function toCSV(headers, rows) {
  const esc = (v) => {
    if (v == null) return '';
    const s = String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const head = headers.map(esc).join(',');
  const body = rows.map(r => r.map(esc).join(',')).join('\n');
  return `${head}\n${body}`;
}

function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * ManagerAnalyzeSales
 *
 * Displays two analytics views for managers over a selected date range:
 *  1) Product Usage (aggregated ingredient consumption)
 *  2) Sales Summary (menu items, quantity sold, revenue) with pagination
 *
 * Notes:
 *  - Uses our manual-fetch service functions (no state management libs needed).
 *  - Keeps UI simple (tables first); charts can be added later.
 *  - Validates dates and shows basic error/loader states.
 */
export default function ManagerAnalyzeSales() {
  // Date range state (YYYY-MM-DD)
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Data state
  const [usage, setUsage] = useState([]);   // [{ id, name, unit, total_used }]
  const [sales, setSales] = useState([]);   // [{ id, name, qty_sold, revenue }]
  const [total, setTotal] = useState(0);    // total rows for pagination
  const [page, setPage] = useState(1);
  const limit = 10;

  // UI state
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Optional: preload last 30 days on mount
  useEffect(() => {
    const today = new Date();
    const end = today.toISOString().slice(0, 10);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 30);
    const start = startDate.toISOString().slice(0, 10);

    setFrom(start);
    setTo(end);

    // Preload data
    run(start, end, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Fetch both datasets with the given date range and page.
   */
  async function run(rangeFrom, rangeTo, p = 1) {
    // Provide safe defaults so backend always receives required dates
    const safeFrom = (rangeFrom && String(rangeFrom).trim()) ? rangeFrom : '2000-01-01';
    const safeTo   = (rangeTo && String(rangeTo).trim())     ? rangeTo   : '2100-01-01';

    if (safeFrom > safeTo) {
      setErr("Start date must be before or equal to end date.");
      return;
    }

    setLoading(true);
    setErr("");

    try {
      // Fire both requests in parallel
      const [u, s] = await Promise.all([
        getProductUsage({ from: safeFrom, to: safeTo }),
        getSalesSummary({ startDate: safeFrom, endDate: safeTo, page: p, limit })
      ]);

      setUsage(Array.isArray(u) ? u : []);
      setSales(Array.isArray(s?.data) ? s.data : []);
      setTotal(Number.isFinite(s?.total) ? s.total : 0);
      setPage(Number.isFinite(s?.page) ? s.page : p);
    } catch (e) {
      console.error(e);
      setErr(e?.message || "Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  }

  /**
   * Form submit handler
   */
  function handleSubmit(e) {
    e?.preventDefault();
    run(from, to, 1);
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Totals for quick at-a-glance summary (current page only for sales)
  const salesPageQty = (sales || []).reduce((acc, r) => acc + Number(r?.qty_sold || 0), 0);
  const salesPageRevenue = (sales || []).reduce((acc, r) => acc + Number(r?.revenue || 0), 0);
  const usageTotalUsed = (usage || []).reduce((acc, r) => acc + Number(r?.total_used || 0), 0);

  return (
    <div className="manager-analyze-sales" style={{ padding: 16 }}>
      <h1>Manager Analytics</h1>

      {/* Summary Bar */}
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 12 }}>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Range</div>
          <div>{from || '—'} → {to || '—'}</div>
        </div>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Usage Rows</div>
          <div>{usage?.length || 0}</div>
        </div>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Total Used (sum)</div>
          <div>{usageTotalUsed}</div>
        </div>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Sales Rows (page)</div>
          <div>{sales?.length || 0}</div>
        </div>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Qty Sold (page)</div>
          <div>{salesPageQty}</div>
        </div>
        <div style={{ padding: 8, border: '1px solid #ddd', borderRadius: 6 }}>
          <div style={{ fontSize: 12, color: '#666' }}>Revenue (page)</div>
          <div>{fmtCurrency(salesPageRevenue)}</div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="analyze-sales-form" style={{ marginBottom: 12 }}>
        <label style={{ marginRight: 8 }}>
          Start Date:&nbsp;
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>

        <label style={{ marginRight: 8 }}>
          End Date:&nbsp;
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? "Loading..." : "Run"}
        </button>
      </form>

      {err && <div className="error" style={{ color: "red", marginBottom: 12 }}>{err}</div>}

      {/* Product Usage */}
      <section style={{ marginBottom: 20 }}>
        <h2>Product Usage</h2>
        <div style={{ margin: '4px 0 8px' }}>
          <button
            type="button"
            disabled={!usage || usage.length === 0}
            onClick={() => {
              const headers = ['ingredient_id', 'ingredient_name', 'total_used', 'unit'];
              const rows = (usage || []).map(u => [u.id, u.name, u.total_used, u.unit]);
              downloadCSV(`product_usage_${from || 'start'}_${to || 'end'}.csv`, toCSV(headers, rows));
            }}
          >
            Export CSV
          </button>
        </div>
        <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Ingredient</th>
              <th>Total Used</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {(usage || []).length > 0 ? (
              usage.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.total_used}</td>
                  <td>{u.unit}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  {loading ? "Loading..." : "No usage data for the selected range."}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Simple Horizontal Bar Chart for Product Usage */}
        <div style={{ marginTop: 20 }}>
          <h3>Usage Chart</h3>
          {(usage || []).length > 0 ? (
            usage.map((u) => (
              <div key={u.id} style={{ marginBottom: 12 }}>
                <div style={{ fontSize: 14, marginBottom: 4 }}>
                  {u.name} — {u.total_used} {u.unit}
                </div>
                <div
                  style={{
                    height: "20px",
                    width: `${Math.max(10, u.total_used * 10)}px`,
                    background: "#4caf50",
                    borderRadius: 4,
                  }}
                ></div>
              </div>
            ))
          ) : (
            <div style={{ marginTop: 12 }}>
              {loading ? "Loading chart..." : "No usage data to display."}
            </div>
          )}
        </div>

      </section>

      {/* Sales Summary with Pagination */}
      <section>
        <h2>Sales Report</h2>
        <div style={{ margin: '4px 0 8px' }}>
          <button
            type="button"
            disabled={!sales || sales.length === 0}
            onClick={() => {
              const headers = ['menu_item_id', 'menu_item_name', 'qty_sold', 'revenue'];
              const rows = (sales || []).map(s => [s.id, s.name, s.qty_sold, Number(s.revenue || 0).toFixed(2)]);
              downloadCSV(`sales_report_${from || 'start'}_${to || 'end'}_page_${page}.csv`, toCSV(headers, rows));
            }}
          >
            Export CSV
          </button>
        </div>
        <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Menu Item</th>
              <th>Qty Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {(sales || []).length > 0 ? (
              sales.map((s) => (
                <tr key={s.id}>
                  <td>{s.id}</td>
                  <td>{s.name}</td>
                  <td>{s.qty_sold}</td>
                  <td>${Number(s.revenue || 0).toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" style={{ textAlign: "center" }}>
                  {loading ? "Loading..." : "No sales data for the selected range."}
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Pagination controls */}
        <div style={{ marginTop: 8 }}>
          <button
            onClick={() => run(from, to, page - 1)}
            disabled={loading || page <= 1}
            style={{ marginRight: 8 }}
          >
            Prev
          </button>
          <span>Page {page} / {totalPages}</span>
          <button
            onClick={() => run(from, to, page + 1)}
            disabled={loading || page >= totalPages}
            style={{ marginLeft: 8 }}
          >
            Next
          </button>
        </div>
      </section>

      <br />
      <Link to="/managerMenu" className="back-button">Back to Manager Menu</Link>
    </div>
  );
}
