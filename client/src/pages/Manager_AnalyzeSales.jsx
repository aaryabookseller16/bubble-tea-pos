import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProductUsage, getSalesSummary } from "../services/managerService";
import "../styles/manager-analyze-sales.css";

// Simple helpers for formatting and CSV export
function fmtCurrency(n) {
  const x = Number(n || 0);
  if (!Number.isFinite(x)) return "$0.00";
  return `$${x.toFixed(2)}`;
}

function toCSV(headers, rows) {
  const esc = (v) => {
    if (v == null) return "";
    const s = String(v);
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };
  const head = headers.map(esc).join(",");
  const body = rows.map((r) => r.map(esc).join(",")).join("\n");
  return `${head}\n${body}`;
}

function downloadCSV(filename, csv) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * ManagerAnalyzeSales (combined view)
 *
 * Displays two analytics views for managers over a selected date range:
 *  1) Product Usage (aggregated ingredient consumption)
 *  2) Sales Summary (menu items, quantity sold, revenue) with pagination
 *
 * This is now styled using Manager_AnalyzeSales.css and laid out in two columns.
 */
export default function ManagerAnalyzeSales() {
  // Date range state (YYYY-MM-DD)
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Data state
  const [usage, setUsage] = useState([]); // [{ id, name, unit, total_used }]
  const [sales, setSales] = useState([]); // [{ id, name, qty_sold, revenue }]
  const [total, setTotal] = useState(0); // total rows for pagination
  const [page, setPage] = useState(1);
  const limit = 10;

  // UI state
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  // Preload last 30 days on mount
  useEffect(() => {
    const today = new Date();
    const end = today.toISOString().slice(0, 10);
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - 30);
    const start = startDate.toISOString().slice(0, 10);

    setFrom(start);
    setTo(end);

    run(start, end, 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Fetch both datasets with the given date range and page.
   */
  async function run(rangeFrom, rangeTo, p = 1) {
    const safeFrom = rangeFrom && String(rangeFrom).trim() ? rangeFrom : "2000-01-01";
    const safeTo = rangeTo && String(rangeTo).trim() ? rangeTo : "2100-01-01";

    if (safeFrom > safeTo) {
      setErr("Start date must be before or equal to end date.");
      return;
    }

    setLoading(true);
    setErr("");

    try {
      const [u, s] = await Promise.all([
        getProductUsage(safeFrom, safeTo),
        getSalesSummary(safeFrom, safeTo, p, limit),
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

  function handleSubmit(e) {
    e?.preventDefault();
    run(from, to, 1);
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));

  // Totals for quick summary (current page only for sales)
  const salesPageQty = (sales || []).reduce(
    (acc, r) => acc + Number(r?.qty_sold || 0),
    0
  );
  const salesPageRevenue = (sales || []).reduce(
    (acc, r) => acc + Number(r?.revenue || 0),
    0
  );
  const usageTotalUsed = (usage || []).reduce(
    (acc, r) => acc + Number(r?.total_used || 0),
    0
  );
  const maxUsage = (usage || []).reduce(
    (max, r) => Math.max(max, Number(r?.total_used || 0)),
    0
  );
  const maxSalesRevenue = (sales || []).reduce(
    (max, r) => Math.max(max, Number(r?.revenue || 0)),
    0
  );

  return (
    <div className="manager-analyze-sales">
      <h1>Manager Analytics</h1>

      {/* Summary Bar */}
      <div className="summary-bar">
        <div className="summary-card">
          <div className="summary-card-label">Range</div>
          <div className="summary-card-value">
            {from || "—"} → {to || "—"}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Usage Rows</div>
          <div className="summary-card-value">{usage?.length || 0}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Total Used (sum)</div>
          <div className="summary-card-value">{usageTotalUsed}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Sales Rows (page)</div>
          <div className="summary-card-value">{sales?.length || 0}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Qty Sold (page)</div>
          <div className="summary-card-value">{salesPageQty}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Revenue (page)</div>
          <div className="summary-card-value">{fmtCurrency(salesPageRevenue)}</div>
        </div>
      </div>

      {/* Date range form */}
      <form className="analyze-sales-form" onSubmit={handleSubmit}>
        <label>
          Start Date:
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>

        <label>
          End Date:
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? "Loading..." : "Run"}
        </button>
      </form>

      {err && <div className="error-message">{err}</div>}

      {/* Two-column analytics layout */}
      <div className="analytics-layout">
        {/* Product Usage */}
        <section className="analytics-section">
          <h2>Product Usage</h2>
          <button
            type="button"
            className="export-button"
            disabled={!usage || usage.length === 0}
            onClick={() => {
              const headers = [
                "ingredient_id",
                "ingredient_name",
                "total_used",
                "unit",
              ];
              const rows = (usage || []).map((u) => [
                u.id,
                u.name,
                u.total_used,
                u.unit,
              ]);
              downloadCSV(
                `product_usage_${from || "start"}_${to || "end"}.csv`,
                toCSV(headers, rows)
              );
            }}
          >
            Export CSV
          </button>

          {/* Usage Chart FIRST so it’s always visible */}
          <div className="usage-chart-container">
            <h3>Usage Chart</h3>
            {(usage || []).length > 0 ? (
              usage.map((u) => {
                const value = Number(u.total_used || 0);
                const pct =
                  maxUsage > 0 ? Math.max(3, (value / maxUsage) * 100) : 0;
                return (
                  <div key={u.id} className="usage-bar-wrapper">
                    <div className="usage-bar-label">
                      {u.name} — {value} {u.unit}
                    </div>
                    <div className="usage-bar-track">
                      <div
                        className="usage-bar"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-data">
                {loading ? "Loading chart..." : "No usage data to display."}
              </div>
            )}
          </div>

          {/* Table under the chart */}
          <table className="analytics-table">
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
                    {loading
                      ? "Loading..."
                      : "No usage data for the selected range."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {/* Sales Summary with Pagination */}
        <section className="analytics-section">
          <h2>Sales Report</h2>

          <button
            type="button"
            className="export-button"
            disabled={!sales || sales.length === 0}
            onClick={() => {
              const headers = [
                "menu_item_id",
                "menu_item_name",
                "qty_sold",
                "revenue",
              ];
              const rows = (sales || []).map((s) => [
                s.id,
                s.name,
                s.qty_sold,
                Number(s.revenue || 0).toFixed(2),
              ]);
              downloadCSV(
                `sales_report_${from || "start"}_${to || "end"}_page_${page}.csv`,
                toCSV(headers, rows)
              );
            }}
          >
            Export CSV
          </button>

          {/* Sales Revenue Chart */}
          <div className="usage-chart-container sales-chart-container">
            <h3>Sales Revenue Chart</h3>
            {(sales || []).length > 0 ? (
              sales.map((s) => {
                const value = Number(s.revenue || 0);
                const pct =
                  maxSalesRevenue > 0
                    ? Math.max(3, (value / maxSalesRevenue) * 100)
                    : 0;
                return (
                  <div key={s.id} className="usage-bar-wrapper">
                    <div className="usage-bar-label">
                      {s.name} — {fmtCurrency(value)}
                    </div>
                    <div className="usage-bar-track">
                      <div
                        className="usage-bar"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="no-data">
                {loading ? "Loading chart..." : "No sales data to display."}
              </div>
            )}
          </div>

          <table className="analytics-table">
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
                    <td>{fmtCurrency(s.revenue)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center" }}>
                    {loading
                      ? "Loading..."
                      : "No sales data for the selected range."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          <div className="pagination">
            <button
              onClick={() => run(from, to, page - 1)}
              disabled={loading || page <= 1}
            >
              Prev
            </button>
            <span>
              Page {page} / {totalPages}
            </span>
            <button
              onClick={() => run(from, to, page + 1)}
              disabled={loading || page >= totalPages}
            >
              Next
            </button>
          </div>
        </section>
      </div>

      <Link to="/managerMenu" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}
