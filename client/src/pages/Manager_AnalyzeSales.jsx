import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getSales } from "../services/managerService";

export default function ManagerAnalyzeSales() {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    // no-op for now
  }, []);

  async function handleSubmit(e) {
    e?.preventDefault();
    setError(null);

    // Basic validation
    if (!startDate || !endDate) {
      setError("Please select both start and end dates.");
      return;
    }
    if (startDate > endDate) {
      setError("Start date must be before or equal to end date.");
      return;
    }

    setLoading(true);
    try {
      const data = await getSales(startDate, endDate);
      setSales(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setError("Failed to load sales data.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <h1>Analyze Sales</h1>

      <form onSubmit={handleSubmit} className="analyze-sales-form">
        <label>
          Start Date:
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
        </label>

        <label>
          End Date:
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </label>

        <button type="submit" disabled={loading} className="submit-button">
          {loading ? "Loading..." : "Get Sales"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {sales && sales.length > 0 ? (
        <div className="sales-results">
          <h2>Results ({sales.length})</h2>
          <table>
            <thead>
              <tr>
                {Object.keys(sales[0]).map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sales.map((row, idx) => (
                <tr key={idx}>
                  {Object.keys(sales[0]).map((k) => (
                    <td key={k + idx}>{String(row[k])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        !loading && (
          <div className="no-results">
            No sales found for the selected dates.
          </div>
        )
      )}

      <br />
      <Link to="/managerMenu" className="back-button">
        Back to Manager Menu
      </Link>
    </>
  );
}
