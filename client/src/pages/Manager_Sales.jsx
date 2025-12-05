

import { useState } from "react";
import { Link } from "react-router-dom";
import { getSalesSummary } from "../services/managerService";
import "../styles/manager-analyze-sales.css";

function fmtCurrency(v) {
  const n = Number(v || 0);
  return `$${n.toFixed(2)}`;
}

function toCSV(headers, rows) {
  const clean = (val) =>
    typeof val === "string" ? `"${val.replace(/"/g, '""')}"` : val ?? "";

  return [
    headers.join(","),
    ...rows.map((row) => row.map(clean).join(","))
  ].join("\n");
}

function downloadCSV(filename, csvText) {
  const blob = new Blob([csvText], { type: "text/csv" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();

  URL.revokeObjectURL(url);
}

export default function Manager_Sales() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sales, setSales] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  async function run(nextPage = 1) {
    if (!from || !to) {
      setErr("Please select a start and end date.");
      return;
    }

    setLoading(true);
    setErr(null);

    try {
      // Assuming getSalesSummary takes an object with from/to/page/limit
      const result = await getSalesSummary({
        from,
        to,
        page: nextPage,
        limit: 25
      });

      const data = result?.data || [];
      const total = result?.total || 0;
      const limit = result?.limit || 25;

      setSales(data);
      setPage(nextPage);
      setTotalPages(total > 0 ? Math.max(1, Math.ceil(total / limit)) : 1);
    } catch (e) {
      console.error("Failed to load sales summary:", e);
      setErr("Failed to load sales summary. Check the date range or server.");
    } finally {
      setLoading(false);
    }
  }

  const salesPageQty = sales.reduce((sum, row) => sum + Number(row.qty_sold || 0), 0);
  const salesPageRevenue = sales.reduce(
    (sum, row) => sum + Number(row.revenue || 0),
    0
  );
  const maxQtySold = sales.reduce(
    (max, row) => Math.max(max, Number(row.qty_sold || 0)),
    0
  );

  function handleSubmit(e) {
    e.preventDefault();
    run(1);
  }

  function handleExport() {
    if (!sales || sales.length === 0) return;

    const headers = ["menu_item_id", "menu_item_name", "qty_sold", "revenue"];
    const rows = sales.map((s) => [
      s.id,
      s.name,
      s.qty_sold,
      Number(s.revenue || 0).toFixed(2)
    ]);

    const filename = `sales_report_${from || "start"}_${to || "end"}_page_${page}.csv`;
    downloadCSV(filename, toCSV(headers, rows));
  }

  return (
    <div className="manager-analyze-sales">
      <h1>Sales Analytics</h1>

      {/* Date Range Form */}
      <form className="analyze-sales-form" onSubmit={handleSubmit}>
        <label>
          From:
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>

        <label>
          To:
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>

        <button type="submit" className="submit-button" disabled={loading}>
          {loading ? "Loading..." : "Run"}
        </button>
      </form>

      {err && <div className="error-message">{err}</div>}

      {/* Summary Bar */}
      <div className="summary-bar">
        <div className="summary-card">
          <div className="summary-card-label">Range</div>
          <div className="summary-card-value">
            {from || "—"} → {to || "—"}
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Sales Rows (page)</div>
          <div className="summary-card-value">{sales.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Qty Sold (page)</div>
          <div className="summary-card-value">{salesPageQty}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Revenue (page)</div>
          <div className="summary-card-value">
            {fmtCurrency(salesPageRevenue)}
          </div>
        </div>
      </div>

      {/* Sales Chart */}
      <section className="analytics-section">
        <h2>Sales Quantity Chart</h2>
        {sales.length === 0 ? (
          <p className="analytics-empty">Run a report to see charted sales by drink.</p>
        ) : (
          <div className="usage-chart">
            {sales.map((s) => {
              const qty = Number(s.qty_sold || 0);
              const pct = maxQtySold > 0 ? (qty / maxQtySold) * 100 : 0;
              return (
                <div key={s.id} className="usage-chart-row">
                  <div className="usage-chart-label" title={s.name}>
                    {s.name}
                  </div>
                  <div className="usage-chart-bar-outer">
                    <div
                      className="usage-chart-bar-inner"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="usage-chart-value">{qty}</div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Sales Table */}
      <section className="analytics-section">
        <h2>Sales Report</h2>

        <button
          type="button"
          className="export-button"
          disabled={!sales || sales.length === 0}
          onClick={handleExport}
        >
          Export CSV
        </button>

        <table className="analytics-table">
          <thead>
            <tr>
              <th>Drink</th>
              <th>Qty Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {sales.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  {loading
                    ? "Loading..."
                    : "No sales data for this range. Try a different date range."}
                </td>
              </tr>
            ) : (
              sales.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.qty_sold}</td>
                  <td>{fmtCurrency(s.revenue)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Pagination controls */}
        <div className="pagination">
          <button
            onClick={() => run(page - 1)}
            disabled={loading || page <= 1}
          >
            Prev
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button
            onClick={() => run(page + 1)}
            disabled={loading || page >= totalPages}
          >
            Next
          </button>
        </div>
      </section>

      {/* Back link */}
      <Link to="/manager" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}