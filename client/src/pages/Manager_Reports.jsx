import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  getSalesSummary,
  getProductUsage,
  getMonthlySummary,
  getXReport,
  runZReport,
} from "../services/managerService";
import "../styles/manager-analyze-sales.css";

const fmtCurrency = (n) => `$${Number(n || 0).toFixed(2)}`;

export default function Manager_Reports() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);

  const [sales, setSales] = useState([]);
  const [usage, setUsage] = useState([]);

  // Monthly summary (current calendar month)
  const [monthlySummary, setMonthlySummary] = useState(null);
  const [monthlyLoading, setMonthlyLoading] = useState(false);
  const [monthlyErr, setMonthlyErr] = useState(null);

  // X / Z report state
  const [xReport, setXReport] = useState(null);
  const [xLoading, setXLoading] = useState(false);
  const [xErr, setXErr] = useState(null);

  const [zResult, setZResult] = useState(null);
  const [zLoading, setZLoading] = useState(false);
  const [zErr, setZErr] = useState(null);

  // Load monthly summary on mount
  useEffect(() => {
    let cancelled = false;

    async function loadMonthly() {
      try {
        setMonthlyLoading(true);
        setMonthlyErr(null);
        const data = await getMonthlySummary();
        if (!cancelled) {
          setMonthlySummary(data);
        }
      } catch (e) {
        console.error(e);
        if (!cancelled) {
          setMonthlyErr("Failed to load monthly summary.");
        }
      } finally {
        if (!cancelled) {
          setMonthlyLoading(false);
        }
      }
    }

    loadMonthly();
    return () => {
      cancelled = true;
    };
  }, []);

  async function runRangeReport() {
    setLoading(true);
    setErr(null);

    try {
      const [salesResult, usageResult] = await Promise.all([
        getSalesSummary(from, to, 1, 9999), // grab all rows, no pagination here
        getProductUsage(from, to),
      ]);

      setSales(salesResult?.data || []);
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

  function exportCombinedCSV() {
    const fileName = `Full_Report_${from || "start"}_${to || "end"}.csv`;

    const salesHeaders = ["menu_item_id", "menu_item_name", "qty_sold", "revenue"];
    const salesRows = sales.map((s) => [
      s.id,
      s.name,
      s.qty_sold,
      Number(s.revenue || 0).toFixed(2),
    ]);

    const usageHeaders = ["ingredient_id", "ingredient_name", "total_used", "unit"];
    const usageRows = usage.map((u) => [
      u.id,
      u.name,
      u.total_used,
      u.unit,
    ]);

    const csv =
      toCSV(salesHeaders, salesRows) +
      "\n\n" +
      "Ingredient Usage\n" +
      toCSV(usageHeaders, usageRows);

    downloadCSV(fileName, csv);
  }

  // Handlers for X / Z reports
  async function handleXReport() {
    try {
      setXLoading(true);
      setXErr(null);
      const data = await getXReport();
      setXReport(data);
    } catch (e) {
      console.error(e);
      setXErr("Failed to generate X-Report.");
    } finally {
      setXLoading(false);
    }
  }

  async function handleZReport() {
    const ok = window.confirm(
      "Running a Z-Report will close out the day and reset totals. Continue?"
    );
    if (!ok) return;

    try {
      setZLoading(true);
      setZErr(null);
      const data = await runZReport();
      setZResult(data);
    } catch (e) {
      console.error(e);
      setZErr("Failed to run Z-Report.");
    } finally {
      setZLoading(false);
    }
  }

  return (
    <div className="manager-analyze-sales">
      <h1>Reports</h1>

      {/* Monthly Summary (current calendar month) */}
      <section className="analytics-section" style={{ marginBottom: 24 }}>
        <h2>Current Month Overview</h2>
        <small className="field-hint">
          This summary automatically covers the current calendar month (from the
          1st up to today).
        </small>

        <button
          type="button"
          className="export-button download-pdf-btn"
          style={{ marginBottom: 12 }}
          onClick={() => window.print()}
        >
          Download Monthly PDF
        </button>

        {monthlyLoading && (
          <div className="loading-message">Loading monthly summary…</div>
        )}
        {monthlyErr && <div className="error-message">{monthlyErr}</div>}

        {monthlySummary && !monthlyLoading && (
          <>
            <div className="summary-bar" style={{ marginBottom: 16 }}>
              <div className="summary-card">
                <div className="summary-card-label">Total Orders (Month)</div>
                <div className="summary-card-value">
                  {monthlySummary.totalOrders ?? 0}
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-card-label">Total Revenue (Month)</div>
                <div className="summary-card-value">
                  {fmtCurrency(monthlySummary.totalRevenue)}
                </div>
              </div>

              <div className="summary-card">
                <div className="summary-card-label">Avg Ticket</div>
                <div className="summary-card-value">
                  {fmtCurrency(monthlySummary.avgTicket)}
                </div>
              </div>
            </div>

            {Array.isArray(monthlySummary.topItems) &&
              monthlySummary.topItems.length > 0 && (
                <div className="top-items-wrapper">
                  <h3 style={{ marginBottom: 8 }}>Top 5 Items This Month</h3>
                  <table className="analytics-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Times Ordered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlySummary.topItems.map((item, idx) => (
                        <tr key={idx}>
                          <td>{item.name}</td>
                          <td>{item.times_ordered}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
          </>
        )}

        <button
          type="button"
          className="export-button"
          style={{ marginTop: 12 }}
          onClick={async () => {
            try {
              setMonthlyLoading(true);
              setMonthlyErr(null);
              const data = await getMonthlySummary();
              setMonthlySummary(data);
            } catch (e) {
              console.error(e);
              setMonthlyErr("Failed to refresh monthly summary.");
            } finally {
              setMonthlyLoading(false);
            }
          }}
        >
          Refresh Monthly Summary
        </button>
      </section>

      {/* End-of-Day X/Z Reports */}
      <section className="analytics-section" style={{ marginBottom: 24 }}>
        <h2>End-of-Day X / Z Reports</h2>
        <small className="field-hint">
          X-Report: Shows today&apos;s totals without resetting. Z-Report:
          Prints and resets end-of-day totals.
        </small>

        <div className="summary-bar" style={{ marginTop: 12 }}>
          <div className="summary-card">
            <div className="summary-card-label">X-Report (Today)</div>
            {xLoading ? (
              <div className="summary-card-value">Loading…</div>
            ) : xReport ? (
              <div className="summary-card-value">
                Orders: {xReport.totalOrders ?? 0} &nbsp;•&nbsp; Sales:{" "}
                {fmtCurrency(xReport.totalSales)}
              </div>
            ) : (
              <div className="summary-card-value">No X-report yet.</div>
            )}
          </div>

          <div className="summary-card">
            <div className="summary-card-label">Last Z-Report</div>
            {zLoading ? (
              <div className="summary-card-value">Running…</div>
            ) : zResult ? (
              <div className="summary-card-value">
                {zResult.closedAt
                  ? `Closed at ${zResult.closedAt}`
                  : "Closed."}
              </div>
            ) : (
              <div className="summary-card-value">No Z-report run yet.</div>
            )}
          </div>
        </div>

        {xErr && <div className="error-message">{xErr}</div>}
        {zErr && <div className="error-message">{zErr}</div>}

        <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
          <button
            type="button"
            className="submit-button"
            onClick={handleXReport}
            disabled={xLoading}
          >
            Generate X-Report (Today)
          </button>

          <button
            type="button"
            className="export-button"
            onClick={handleZReport}
            disabled={zLoading}
          >
            Run Z-Report (Close Day)
          </button>
        </div>
      </section>

      {/* Date Range Form for detailed CSV report */}
      <form
        className="analyze-sales-form"
        onSubmit={(e) => {
          e.preventDefault();
          runRangeReport();
        }}
      >
        <label title="Include orders on or after this date.">
          From:
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
          <small className="field-hint">Format: YYYY-MM-DD</small>
        </label>

        <label title="Include orders on or before this date.">
          To:
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
          <small className="field-hint">
            Leave empty to include up to today&apos;s date.
          </small>
        </label>

        <button type="submit" className="submit-button" disabled={loading}>
          Generate Report
        </button>
        <small className="field-hint">
          Tip: Use smaller date ranges (for example, 1–7 days) for faster CSV
          exports.
        </small>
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
                  <td>{fmtCurrency(s.revenue)}</td>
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
      <Link to="/managerMenu" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}