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

const X_HOURLY_PAGE_SIZE = 6;

const TABS = {
  X: "x",
  Z: "z",
  MONTH: "month",
};

const fmtCurrency = (n) => `$${Number(n || 0).toFixed(2)}`;

const fmtHour = (hourVal) => {
  if (hourVal === null || hourVal === undefined) return "—";

  const hourNum = Number(hourVal);
  if (!Number.isFinite(hourNum)) {
    return String(hourVal);
  }

  const d = new Date(0, 0, 1);
  d.setHours(hourNum, 0, 0, 0);

  return d.toLocaleTimeString(undefined, {
    hour: "numeric",
    minute: "2-digit",
  });
};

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
  const [xPage, setXPage] = useState(1);
  const [xDate, setXDate] = useState(() => {
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  });

  const [zResult, setZResult] = useState(null);
  const [zLoading, setZLoading] = useState(false);
  const [zErr, setZErr] = useState(null);

  const [activeTab, setActiveTab] = useState(TABS.X);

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

  useEffect(() => {
    if (!xDate) return;

    const loadXReport = async () => {
      try {
        setXLoading(true);
        setXErr(null);
        const data = await getXReport(xDate);
        setXReport(data);
        setXPage(1);
      } catch (e) {
        console.error(e);
        setXErr("Failed to generate X-Report.");
      } finally {
        setXLoading(false);
      }
    };

    loadXReport();
  }, [xDate]);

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
      const data = await getXReport(xDate);
      setXReport(data);
      setXPage(1);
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

  const xHourly = Array.isArray(xReport?.hourly) ? xReport.hourly : [];

  const zTotals = zResult
    ? (() => {
        const totalOrders =
          zResult.totalOrders ??
          zResult.orderCount ??
          zResult.orders ??
          0;

        const totalRevenue =
          zResult.totalSales ??
          zResult.sales ??
          zResult.totalRevenue ??
          0;

        const avgTicket =
          totalOrders && Number.isFinite(Number(totalRevenue))
            ? Number(totalRevenue) / Number(totalOrders)
            : 0;

        return { totalOrders, totalRevenue, avgTicket };
      })()
    : null;

  return (
    <div className="manager-analyze-sales">
      <h1 style={{color: '#1f1f1f'}}>Reports</h1>

      {/* Tab Bar */}
      <div
        style={{
          display: "inline-flex",
          gap: 8,
          marginBottom: 16,
          borderBottom: "1px solid #262626",
          paddingBottom: 6,
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab(TABS.X)}
          style={{
            padding: "6px 12px",
            background:
              activeTab === TABS.X ? "#111827" : "transparent",
            border: "none",
            borderRadius: "4px 4px 0 0",
            color: activeTab === TABS.X ? "#f9fafb" : "#9ca3af",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 500,
            borderBottom:
              activeTab === TABS.X ? "2px solid #2563eb" : "none",
          }}
        >
          X Report
        </button>
        <button
          type="button"
          onClick={() => setActiveTab(TABS.Z)}
          style={{
            padding: "6px 12px",
            background:
              activeTab === TABS.Z ? "#111827" : "transparent",
            border: "none",
            borderRadius: "4px 4px 0 0",
            color: activeTab === TABS.Z ? "#f9fafb" : "#9ca3af",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 500,
            borderBottom:
              activeTab === TABS.Z ? "2px solid #2563eb" : "none",
          }}
        >
          Z Report
        </button>
        <button
          type="button"
          onClick={() => setActiveTab(TABS.MONTH)}
          style={{
            padding: "6px 12px",
            background:
              activeTab === TABS.MONTH ? "#111827" : "transparent",
            border: "none",
            borderRadius: "4px 4px 0 0",
            color: activeTab === TABS.MONTH ? "#f9fafb" : "#9ca3af",
            cursor: "pointer",
            fontSize: 14,
            fontWeight: 500,
            borderBottom:
              activeTab === TABS.MONTH ? "2px solid #2563eb" : "none",
          }}
        >
          Monthly Overview
        </button>
      </div>

      {/* X Report Tab */}
      {activeTab === TABS.X && (
        <section className="analytics-section" style={{ marginBottom: 24 }}>
          <h2>X Report (By Day)</h2>
          <small className="field-hint">
            X-Report shows sales activity per hour for the current day of operation. Managers use this to check whether a "rush" really was a large sales volume or a "lull" really had almost no sales. This report has no side effects and can be run as often as desired. Example daily totals often include sales, returns, voids, discards, and payment methods (where available).
          </small>
          <div style={{ marginTop: 12, marginBottom: 12, maxWidth: 260 }}>
            <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              Report Date
              <input
                type="date"
                value={xDate}
                onChange={(e) => setXDate(e.target.value)}
              />
            </label>
            <small className="field-hint">
              Choose any business day to review its hourly activity.
            </small>
          </div>
          <div className="summary-bar" style={{ marginTop: 12 }}>
            <div className="summary-card">
              <div className="summary-card-label">Selected Day Totals</div>
              {xLoading ? (
                <div className="summary-card-value">Loading…</div>
              ) : xReport ? (
                <div className="summary-card-value">
                  Orders: {xReport.totalOrders ?? xReport.orderCount ?? 0} &nbsp;•&nbsp; Sales:{" "}
                  {fmtCurrency(xReport.totalSales ?? xReport.sales ?? xReport.total_sales ?? 0)}
                </div>
              ) : (
                <div className="summary-card-value">No X-report yet.</div>
              )}
            </div>
          </div>

          {xErr && <div className="error-message">{xErr}</div>}

          <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
            <button
              type="button"
              className="submit-button"
              onClick={handleXReport}
              disabled={xLoading}
            >
              Generate X-Report
            </button>
          </div>

          {xHourly.length > 0 && (
            <XReportHourlyTable
              rows={xHourly}
              page={xPage}
              pageSize={X_HOURLY_PAGE_SIZE}
              onPageChange={setXPage}
            />
          )}
        </section>
      )}

      {/* Z Report Tab */}
      {activeTab === TABS.Z && (
        <section className="analytics-section" style={{ marginBottom: 24 }}>
          <h2>Z Report (Close Day)</h2>
          <small className="field-hint">
            Z-Report closes out the current business day, prints final totals, and resets them for tomorrow.
          </small>

          <div className="summary-bar" style={{ marginTop: 12 }}>
            <div className="summary-card">
              <div className="summary-card-label">Last Z-Report</div>
              {zLoading ? (
                <div className="summary-card-value">Running…</div>
              ) : zResult ? (
                <div className="summary-card-value">
                  <div style={{ fontSize: 18, fontWeight: 600 }}>
                    {zResult.closedAt ? "Day Closed" : "Closed"}
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                    {zResult.closedAt
                      ? `Closed at ${zResult.closedAt}`
                      : "Z-report successfully run for the current business day."}
                  </div>
                </div>
              ) : (
                <div className="summary-card-value">
                  <div style={{ fontSize: 18, fontWeight: 600 }}>No Z-report</div>
                  <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                    Run a Z-report when you are done serving customers for the day.
                  </div>
                </div>
              )}
            </div>

            <div className="summary-card">
              <div className="summary-card-label">Day Totals</div>
              {zLoading ? (
                <div className="summary-card-value">Calculating…</div>
              ) : zTotals ? (
                <div
                  className="summary-card-value"
                  style={{
                    display: "flex",
                    gap: 16,
                    justifyContent: "space-between",
                    alignItems: "stretch",
                    fontSize: 13,
                  }}
                >
                  <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {zTotals.totalOrders}
                    </div>
                    <div style={{ opacity: 0.8, marginTop: 2 }}>Orders</div>
                  </div>
                  <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {fmtCurrency(zTotals.totalRevenue)}
                    </div>
                    <div style={{ opacity: 0.8, marginTop: 2 }}>Total Sales</div>
                  </div>
                  <div style={{ textAlign: "center", flex: 1 }}>
                    <div style={{ fontSize: 20, fontWeight: 600 }}>
                      {fmtCurrency(zTotals.avgTicket)}
                    </div>
                    <div style={{ opacity: 0.8, marginTop: 2 }}>Avg Ticket</div>
                  </div>
                </div>
              ) : (
                <div className="summary-card-value">
                  <div style={{ fontSize: 18, fontWeight: 600 }}>
                    No totals yet
                  </div>
                  <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                    Run a Z-report to calculate daily revenue and ticket metrics.
                  </div>
                </div>
              )}
            </div>
          </div>

          {zErr && <div className="error-message">{zErr}</div>}

          <div style={{ marginTop: 12, display: "flex", gap: 12 }}>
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
      )}

      {/* Monthly Overview Tab */}
      {activeTab === TABS.MONTH && (
        <>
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
        </>
      )}

      {/* Back */}
      <Link to="/managerMenu" className="back-button">
        ⬅ Back to Manager Menu
      </Link>
    </div>
  );
}

function XReportHourlyTable({ rows, page, pageSize, onPageChange }) {
  if (!Array.isArray(rows) || rows.length === 0) {
    return null;
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);

  return (
    <div style={{ marginTop: 16 }}>
      <h3 style={{ marginBottom: 8 }}>Hourly Breakdown</h3>
      <div style={{ maxHeight: 260, overflowY: "auto" }}>
        <table className="analytics-table">
          <thead>
            <tr>
              <th>Hour</th>
              <th>Orders</th>
              <th>Sales</th>
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, idx) => {
              const orderCount =
                row.orderCount ??
                row.orders ??
                row.order_count ??
                0;

              const sales =
                row.totalSales ??
                row.sales ??
                row.total_sales ??
                0;

              return (
                <tr key={idx}>
                  <td>{fmtHour(row.hour)}</td>
                  <td>{orderCount}</td>
                  <td>{fmtCurrency(sales)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        style={{
          marginTop: 8,
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          Page {safePage} of {totalPages}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="button"
            className="export-button"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
          >
            Previous
          </button>
          <button
            type="button"
            className="export-button"
            disabled={safePage >= totalPages}
            onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}