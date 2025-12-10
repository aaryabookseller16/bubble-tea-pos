import { useEffect, useMemo, useState, Fragment } from "react";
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
    if (!obj) {
      return <span className="audit-snapshot-empty">—</span>;
    }
    return (
      <pre className="audit-snapshot">
        {JSON.stringify(obj, null, 2)}
      </pre>
    );
  }

  return (
    <div className="audit-page">
      {/* Header */}
      <header className="audit-header">
        <div className="audit-header-title">
          <h1>Menu Audit Report</h1>
          <p>
            This report lists every create, update, and delete to menu items,
            with before/after snapshots to help you understand exactly what changed.
          </p>
          <div className="audit-header-actions">
            <Link to="/managerMenu" className="mm-btn mm-btn-secondary">
              ← Back to Manager Menu
            </Link>
          </div>
        </div>
      </header>

      {/* Controls / filters */}
      <section className="audit-controls-card">
        <div className="audit-controls-row">
          <div className="audit-controls-left">
            <label htmlFor="limit" className="audit-label">
              Show latest
            </label>
            <input
              id="limit"
              type="number"
              min={1}
              max={500}
              value={limit}
              onChange={(e) => setLimit(Number(e.target.value) || 1)}
              className="audit-input"
            />
            <span className="audit-label-suffix">entries</span>
            <button
              className="mm-btn mm-btn-primary audit-refresh-btn"
              onClick={() => loadAudit(limit)}
              disabled={loading}
            >
              {loading ? "Refreshing…" : "Refresh"}
            </button>
          </div>
          <div className="audit-controls-meta">
            {!loading && !error && rows.length > 0 && (
              <span>
                Showing <strong>{rows.length}</strong> entr
                {rows.length === 1 ? "y" : "ies"}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Status messages */}
      {loading && (
        <div className="audit-status audit-status-loading">
          Loading audit trail…
        </div>
      )}

      {!loading && error && (
        <div className="audit-status audit-status-error">
          {error}
        </div>
      )}

      {!loading && !error && rows.length === 0 && (
        <div className="audit-status audit-status-empty">
          No audit records yet. Make a menu edit to generate one.
        </div>
      )}

      {/* Table */}
      {!loading && !error && rows.length > 0 && (
        <section className="audit-table-section">
          <article className="audit-table-card">
            <header className="audit-table-header">
              <h2>Audit Entries</h2>
              <p>
                Expand a row to inspect the JSON snapshots of the menu item
                before and after the change.
              </p>
            </header>

            <div className="audit-table-scroll">
              <table className="audit-table">
                <thead>
                  <tr>
                    <th style={{ width: "18%" }}>Time</th>
                    <th style={{ width: "12%" }}>Action</th>
                    <th style={{ width: "12%" }}>Menu ID</th>
                    <th style={{ width: "28%" }}>Changed By</th>
                    <th style={{ width: "10%" }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const isOpen = !!expanded[r.id];
                    return (
                      <Fragment key={r.id}>
                        <tr>
                          <td>{r._whenStr}</td>
                          <td>
                            <span
                              className={`audit-action-badge audit-action-${r._actionStr.toLowerCase()}`}
                            >
                              {r._actionStr}
                            </span>
                          </td>
                          <td>{r.menuItemId ?? ""}</td>
                          <td>
                            {r.changedByName || ""}
                            {r.changedByEmail ? (
                              <span className="audit-email">
                                {" "}
                                ({r.changedByEmail})
                              </span>
                            ) : null}
                          </td>
                          <td>
                            <button
                              className="mm-btn mm-btn-secondary audit-toggle-btn"
                              onClick={() => toggleExpanded(r.id)}
                            >
                              {isOpen ? "Hide" : "View"}
                            </button>
                          </td>
                        </tr>

                        {isOpen && (
                          <tr className="audit-expanded-row">
                            <td colSpan={5}>
                              <div className="audit-snapshots-grid">
                                <div className="audit-snapshot-column">
                                  <h3>Before</h3>
                                  {renderSnapshot(r.before)}
                                </div>
                                <div className="audit-snapshot-column">
                                  <h3>After</h3>
                                  {renderSnapshot(r.after)}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </article>
        </section>
      )}
    </div>
  );
}