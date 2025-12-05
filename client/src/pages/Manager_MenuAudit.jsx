import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getMenuAudit } from "../services/managerService";
import "../App.css";

// Menu Audit page: shows before/after snapshots of menu edits.
export default function Manager_MenuAudit() {
  const [audit, setAudit] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [limit, setLimit] = useState(100);
  const [expanded, setExpanded] = useState({}); // map auditId -> bool

  async function loadAudit(currLimit = limit) {
    setLoading(true);
    setError("");
    try {
      const data = await getMenuAudit(currLimit);
      setAudit(data || []);
    } catch (e) {
      console.error(e);
      setError("Failed to load menu audit trail.");
      setAudit([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAudit(limit);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rows = useMemo(() => {
    return (audit || []).map((r) => {
      const when = r.changedAt ? new Date(r.changedAt) : null;
      return {
        ...r,
        _whenStr: when ? when.toLocaleString() : "",
        _actionStr: (r.action || "").toUpperCase(),
      };
    });
  }, [audit]);

  function toggleExpanded(id) {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function renderSnapshot(obj) {
    if (!obj) return <span style={{ opacity: 0.7 }}>—</span>;
    return (
      <pre
        style={{
          margin: 0,
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          background: "rgba(0,0,0,0.04)",
          padding: "8px",
          borderRadius: "6px",
          maxHeight: "240px",
          overflow: "auto",
          fontSize: "0.85rem",
        }}
      >
        {JSON.stringify(obj, null, 2)}
      </pre>
    );
  }

  return (
    <div className="page-container">
      <h1 className="page-title">Menu Audit Report</h1>
      <p style={{ maxWidth: 900 }}>
        This report lists every create/update/delete of menu items with before/after snapshots.
      </p>

      <div style={{ display: "flex", gap: 12, alignItems: "center", margin: "16px 0" }}>
        <label htmlFor="limit" style={{ fontWeight: 600 }}>Limit</label>
        <input
          id="limit"
          type="number"
          min={1}
          max={500}
          value={limit}
          onChange={(e) => setLimit(Number(e.target.value))}
          style={{ width: 100, padding: "6px 8px" }}
        />
        <button
          className="primary-btn"
          onClick={() => loadAudit(limit)}
          disabled={loading}
        >
          Refresh
        </button>
        <div style={{ marginLeft: "auto" }}>
          <Link to="/managerMenu" className="secondary-btn">Back to Manager Menu</Link>
        </div>
      </div>

      {loading && <p>Loading audit trail…</p>}
      {!loading && error && (
        <p style={{ color: "crimson", fontWeight: 600 }}>{error}</p>
      )}

      {!loading && !error && rows.length === 0 && (
        <p>No audit records yet. Make a menu edit to generate one.</p>
      )}

      {!loading && !error && rows.length > 0 && (
        <div style={{ overflowX: "auto" }}>
          <table className="table" style={{ minWidth: 900 }}>
            <thead>
              <tr>
                <th style={{ width: 160 }}>Time</th>
                <th style={{ width: 90 }}>Action</th>
                <th style={{ width: 110 }}>Menu ID</th>
                <th>Changed By</th>
                <th style={{ width: 120 }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const isOpen = !!expanded[r.id];
                return (
                  <>
                    <tr key={r.id}>
                      <td>{r._whenStr}</td>
                      <td>{r._actionStr}</td>
                      <td>{r.menuItemId ?? ""}</td>
                      <td>
                        {r.changedByName || ""}
                        {r.changedByEmail ? ` (${r.changedByEmail})` : ""}
                      </td>
                      <td>
                        <button
                          className="secondary-btn"
                          onClick={() => toggleExpanded(r.id)}
                        >
                          {isOpen ? "Hide" : "View"}
                        </button>
                      </td>
                    </tr>
                    {isOpen && (
                      <tr key={`${r.id}-expanded`}>
                        <td colSpan={5} style={{ padding: "12px 8px" }}>
                          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                            <div>
                              <h3 style={{ margin: "0 0 6px 0" }}>Before</h3>
                              {renderSnapshot(r.before)}
                            </div>
                            <div>
                              <h3 style={{ margin: "0 0 6px 0" }}>After</h3>
                              {renderSnapshot(r.after)}
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
