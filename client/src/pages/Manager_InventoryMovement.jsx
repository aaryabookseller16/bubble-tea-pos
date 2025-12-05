import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getInventoryMovement } from "../services/managerService";
import "../styles/manager-inventory-movement.css";

// Inventory Movement Report Page
// Shows inventory changes between a start/end date and allows CSV export.

export default function Manager_InventoryMovement() {
  const todayStr = new Date().toISOString().slice(0, 10);
  const weekAgoStr = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [from, setFrom] = useState(weekAgoStr);
  const [to, setTo] = useState(todayStr);
  const [limit, setLimit] = useState(500);

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function refresh() {
    setLoading(true);
    setError("");
    try {
      const data = await getInventoryMovement(from, to, limit);
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error(e);
      setError("Failed to load inventory movement.");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const normalizedRows = useMemo(() => {
    return (rows || []).map((r) => {
      const changedAt = r.changed_at || r.changedAt || r.created_at || r.createdAt || null;
      const inventoryName =
        r.inventory_name || r.inventoryName || r.name || r.item_name || r.itemName || null;
      const inventoryId = r.inventory_id || r.inventoryId || r.id || null;
      const delta =
        r.delta ?? r.change ?? r.quantity_change ?? r.quantityChange ?? r.used ?? r.movement ?? null;
      const beforeQty = r.before_quantity ?? r.beforeQty ?? r.before ?? null;
      const afterQty = r.after_quantity ?? r.afterQty ?? r.after ?? null;
      const unit = r.unit || r.units || "";
      const reason = r.reason || r.source || r.type || r.action || "";
      const orderId = r.order_id || r.orderId || "";

      return {
        changedAt,
        inventoryName,
        inventoryId,
        delta,
        beforeQty,
        afterQty,
        unit,
        reason,
        orderId,
      };
    });
  }, [rows]);

  function toCsvValue(v) {
    if (v === null || v === undefined) return "";
    const s = String(v);
    if (s.includes(",") || s.includes("\n") || s.includes('"')) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  }

  function downloadCsv() {
    const headers = [
      "changedAt",
      "inventoryId",
      "inventoryName",
      "delta",
      "beforeQty",
      "afterQty",
      "unit",
      "reason",
      "orderId",
    ];

    const lines = [headers.join(",")];
    for (const r of normalizedRows) {
      const row = headers.map((h) => toCsvValue(r[h]));
      lines.push(row.join(","));
    }

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `inventory_movement_${from}_to_${to}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="manager-movement-page">
      <h1>Inventory Movement Report</h1>
      <p className="subtitle">
        Shows all inventory changes in the selected timeframe (sales usage, restocks, manual edits).
      </p>

      <div className="controls">
        <label>
          From
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>

        <label>
          To
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>

        <label>
          Limit
          <input
            type="number"
            min="1"
            max="5000"
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value) || 500)}
          />
        </label>

        <button className="primary" onClick={refresh} disabled={loading}>
          {loading ? "Loading..." : "Refresh"}
        </button>

        <button
          className="secondary"
          onClick={downloadCsv}
          disabled={normalizedRows.length === 0}
        >
          Download CSV
        </button>

        <Link className="link-btn" to="/managerMenu">
          Back to Manager Menu
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      <div className="table-wrap">
        <table className="movement-table">
          <thead>
            <tr>
              <th>Time</th>
              <th>Item</th>
              <th>Δ Qty</th>
              <th>Before</th>
              <th>After</th>
              <th>Reason</th>
              <th>Order</th>
            </tr>
          </thead>
          <tbody>
            {normalizedRows.length === 0 && !loading ? (
              <tr>
                <td colSpan="7" style={{ textAlign: "center" }}>
                  No movement records found.
                </td>
              </tr>
            ) : (
              normalizedRows.map((r, idx) => {
                const deltaNum = Number(r.delta);
                const deltaClass = Number.isFinite(deltaNum)
                  ? deltaNum < 0
                    ? "neg"
                    : "pos"
                  : "";

                return (
                  <tr key={`${r.inventoryId ?? "item"}-${idx}`}>
                    <td>{r.changedAt ? new Date(r.changedAt).toLocaleString() : "—"}</td>
                    <td>
                      <div className="item-name">{r.inventoryName || "Unknown Item"}</div>
                      <div className="item-id">ID: {r.inventoryId ?? "—"}</div>
                    </td>
                    <td className={deltaClass}>
                      {r.delta ?? "—"} {r.unit}
                    </td>
                    <td>{r.beforeQty ?? "—"}</td>
                    <td>{r.afterQty ?? "—"}</td>
                    <td>{r.reason || "—"}</td>
                    <td>{r.orderId || "—"}</td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}