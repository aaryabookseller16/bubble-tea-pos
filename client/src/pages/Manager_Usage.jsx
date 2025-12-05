import { useState } from "react";
import { Link } from "react-router-dom";
import { getProductUsage } from "../services/managerService";
import "../styles/manager-analyze-sales.css";

function toCSV(headers, rows) {
  const clean = (val) =>
    typeof val === "string" ? `"${val.replace(/"/g, '""')}"` : val ?? "";

  return [
    headers.join(","),
    ...rows.map((row) => row.map(clean).join(",")),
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

export default function Manager_Usage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [usage, setUsage] = useState([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  async function run() {
    if (!from || !to) {
      setErr("Please select a start and end date.");
      return;
    }

    setLoading(true);
    setErr(null);

    try {
      const result = await getProductUsage(from, to);
      setUsage(result || []);
    } catch (e) {
      console.error("Failed to load product usage:", e);
      setErr("Failed to load product usage. Check the date range or server.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    run();
  }

  const totalUsedSum = usage.reduce(
    (sum, u) => sum + Number(u.total_used || 0),
    0
  );

  const maxUsed = usage.reduce(
    (max, u) => Math.max(max, Number(u.total_used || 0)),
    0
  );

  function handleExport() {
    if (!usage || usage.length === 0) return;

    const headers = ["ingredient_id", "ingredient_name", "total_used", "unit"];
    const rows = usage.map((u) => [u.id, u.name, u.total_used, u.unit]);

    const filename = `product_usage_${from || "start"}_${to || "end"}.csv`;
    downloadCSV(filename, toCSV(headers, rows));
  }

  return (
    <div className="manager-analyze-sales">
      <h1>Ingredient Usage Analytics</h1>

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
          <div className="summary-card-label">Usage Rows</div>
          <div className="summary-card-value">{usage.length}</div>
        </div>
        <div className="summary-card">
          <div className="summary-card-label">Total Used (sum)</div>
          <div className="summary-card-value">{totalUsedSum.toFixed(2)}</div>
        </div>
      </div>

      {/* Product Usage Table + Chart */}
      <section className="analytics-section">
        <h2>Ingredient Usage</h2>

        <button
          type="button"
          className="export-button"
          disabled={!usage || usage.length === 0}
          onClick={handleExport}
        >
          Export CSV
        </button>

        <table className="analytics-table">
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Total Used</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {usage.length === 0 ? (
              <tr>
                <td colSpan={3}>
                  {loading
                    ? "Loading..."
                    : "No usage data for this range. Try a different date range."}
                </td>
              </tr>
            ) : (
              usage.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{Number(u.total_used || 0).toFixed(2)}</td>
                  <td>{u.unit}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {/* Simple Horizontal Bar Chart for Product Usage */}
        <div className="usage-chart-container">
          <h3>Ingredient Usage Chart</h3>
          {usage.length > 0 ? (
            usage.map((u) => {
              const used = Number(u.total_used || 0);
              const widthPct = maxUsed > 0 ? (used / maxUsed) * 100 : 0;
              return (
                <div key={u.id} className="usage-bar-wrapper">
                  <div className="usage-bar-label">
                    {u.name} — {used.toFixed(2)} {u.unit}
                  </div>
                  <div
                    className="usage-bar"
                    style={{ width: `${widthPct}%` }}
                  ></div>
                </div>
              );
            })
          ) : (
            <div className="no-data">
              {loading ? "Loading chart..." : "No usage data to display."}
            </div>
          )}
        </div>
      </section>

      {/* Back link */}
      <Link to="/managerMenu" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}