import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getProductUsage, getSalesSummary } from "../services/managerService";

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
    // Basic validation (client-side)
    if (!rangeFrom || !rangeTo) {
      setErr("Please select both start and end dates.");
      return;
    }
    if (rangeFrom > rangeTo) {
      setErr("Start date must be before or equal to end date.");
      return;
    }

    setLoading(true);
    setErr("");

    try {
      // Fire both requests in parallel
      const [u, s] = await Promise.all([
        getProductUsage({ from: rangeFrom, to: rangeTo }),
        getSalesSummary({ startDate: rangeFrom, endDate: rangeTo, page: p, limit })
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

  return (
    <div className="manager-analyze-sales" style={{ padding: 16 }}>
      <h1>Manager Analytics</h1>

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
        <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Ingredient</th>
              <th>Total Used</th>
              <th>Unit</th>
            </tr>
          </thead>
          <tbody>
            {(usage || []).length > 0 ? (
              usage.map((u) => (
                <tr key={u.id}>
                  <td>{u.name}</td>
                  <td>{u.total_used}</td>
                  <td>{u.unit}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
                  {loading ? "Loading..." : "No usage data for the selected range."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>

      {/* Sales Summary with Pagination */}
      <section>
        <h2>Sales Report</h2>
        <table border="1" cellPadding="6" style={{ borderCollapse: "collapse", width: "100%" }}>
          <thead>
            <tr>
              <th>Menu Item</th>
              <th>Qty Sold</th>
              <th>Revenue</th>
            </tr>
          </thead>
          <tbody>
            {(sales || []).length > 0 ? (
              sales.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.qty_sold}</td>
                  <td>${Number(s.revenue || 0).toFixed(2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="3" style={{ textAlign: "center" }}>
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
