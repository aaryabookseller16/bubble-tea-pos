import { useState } from "react";
import { Link } from "react-router-dom";
import { getSalesSummary, getProductUsage } from "../services/managerService";
import "../styles/Manager_AnalyzeSales.css";

export default function Manager_Reports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const [sales, setSales] = useState([]);
  const [usage, setUsage] = useState([]);

  async function run() {
    setLoading(true);
    setErr(null);

    try {
      const [salesResult, usageResult] = await Promise.all([
        getSalesSummary(from, to, 1, 9999), // get everything, no pagination
        getProductUsage(from, to)
      ]);

      setSales(salesResult.data || []);
      setUsage(usageResult || []);
    } catch (e) {
      console.error(e);
      setErr("Failed to generate report. Check your date range.");
    }

    setLoading(false);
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

  function exportCombinedCSV() {
    const fileName = `Full_Report_${from || "start"}_${to || "end"}.csv`;

    const salesHeaders = ["menu_item_id", "menu_item_name", "qty_sold", "revenue"];
    const salesRows = sales.map((s) => [
      s.id,
      s.name,
      s.qty_sold,
      Number(s.revenue || 0).toFixed(2)
    ]);

    const usageHeaders = ["ingredient_id", "ingredient_name", "total_used", "unit"];
    const usageRows = usage.map((u) => [
      u.id,
      u.name,
      u.total_used,
      u.unit
    ]);

    const divider = [["-----"], [""]];

    const csv = toCSV(salesHeaders, salesRows)
      + "\n\n"
      + "Ingredient Usage\n"
      + toCSV(usageHeaders, usageRows);

    downloadCSV(fileName, csv);
  }

  return (
    <div className="manager-analyze-sales">
      <h1>Reports</h1>

      {/* Date Range Form */}
      <form
        className="analyze-sales-form"
        onSubmit={(e) => {
          e.preventDefault();
          run();
        }}
      >
        <label>
          From:
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>

        <label>
          To:
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>

        <button type="submit" className="submit-button" disabled={loading}>
          Generate Report
        </button>
      </form>

      {err && <div className="error-message">{err}</div>}

      {/* Download button */}
      <div style={{ marginTop: 12, marginBottom: 20 }}>
        <button
          onClick={exportCombinedCSV}
          className="export-button"
          disabled={sales.length === 0 && usage.length === 0}
        >
          Download Full CSV Report
        </button>
      </div>

      {/* Results Summary */}
      <div className="summary-bar">
        <div className="summary-card">
          <div className="summary-card-label">Date Range</div>
          <div className="summary-card-value">
            {from || "—"} → {to || "—"}
          </div>
        </div>

        <div className="summary-card">
          <div className="summary-card-label">Sales Rows</div>
          <div className="summary-card-value">{sales.length}</div>
        </div>

        <div className="summary-card">
          <div className="summary-card-label">Usage Rows</div>
          <div className="summary-card-value">{usage.length}</div>
        </div>
      </div>

      {/* Sales Report Table */}
      {sales.length > 0 && (
        <section className="analytics-section" style={{ marginBottom: 30 }}>
          <h2>Sales Summary</h2>
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Drink</th>
                <th>Qty Sold</th>
                <th>Revenue</th>
              </tr>
            </thead>
            <tbody>
              {sales.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.qty_sold}</td>
                  <td>${Number(s.revenue).toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Usage Report Table */}
      {usage.length > 0 && (
        <section className="analytics-section">
          <h2>Ingredient Usage</h2>
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Ingredient</th>
                <th>Total Used</th>
                <th>Unit</th>
              </tr>
            </thead>
            <tbody>
              {usage.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.total_used}</td>
                  <td>{u.unit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {/* Back */}
      <Link to="/manager" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}