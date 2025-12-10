import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getInventory, editInventoryItem } from "../services/managerService";

export default function ManagerManageInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [editMode, setEditMode] = useState(0); // 0: add, 1: remove, 2: set exact, 3: add new item, 4: delete item
  const [showAddForm, setShowAddForm] = useState(false);

  const [newItemValues, setNewItemValues] = useState({});

  useEffect(() => {
    let mounted = true;
    async function load() {
      setError(null);
      setLoading(true);
      try {
        const data = await getInventory();
        if (!mounted) return;
        setInventory(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(err);
        if (!mounted) return;
        setError("Failed to load inventory.");
      } finally {
        if (mounted) setLoading(false);
      }
    }

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const handleEditStart = (item) => {
    setEditingId(item.id);
    setEditValues({ quantity: item.quantity });
    setEditMode(2); // Default to set quantity
  };

  const handleEditCancel = () => {
    setEditingId(null);
    setEditValues({});
  };

  const handleAddNew = async () => {
    try {
      // Validate that all fields are provided
      const fields = ["name", "quantity", "unit", "threshold"];
      for (const k of fields) {
        const val = newItemValues[k];
        if ((k !== "threshold" && (val === undefined || val === null || String(val).trim() === "")) ||
            (k === "quantity" && (isNaN(Number(val)) || Number(val) < 0))) {
          alert(`Please enter a valid value for ${k}`);
          return;
        }
      }

      const payload = {
        name: String(newItemValues.name || "").trim(),
        quantity: Number(newItemValues.quantity),
        unit: String(newItemValues.unit || "").trim(),
        threshold:
          newItemValues.threshold === "" || newItemValues.threshold == null
            ? null
            : Number(newItemValues.threshold),
      };

      // Never send isLow from frontend
      delete payload.isLow;

      // Call backend to insert new item (modificationIndex 3)
      const result = await editInventoryItem(3, payload);
      if (result) {
        const data = await getInventory();
        setInventory(Array.isArray(data) ? data : []);
        setShowAddForm(false);
        setNewItemValues({});
        alert("New inventory item added successfully");
      } else {
        alert("Failed to add new inventory item");
      }
    } catch (err) {
      console.error(err);
      alert("Error adding new inventory item");
    }
  };

  const handleAddCancel = () => {
    setShowAddForm(false);
    setNewItemValues({});
  };

  const handleEditSave = async (itemId) => {
    try {
      const qty = Number(editValues.quantity);
      if (isNaN(qty) || qty < 0) {
        alert("Please enter a valid quantity");
        return;
      }

      const result = await editInventoryItem(editMode, itemId, qty);
      if (result) {
        // Update local state with the new value
        setInventory(
          inventory.map((item) =>
            item.id === itemId ? { ...item, quantity: result.quantity } : item
          )
        );
        setEditingId(null);
        setEditValues({});
        alert("Inventory updated successfully");
      } else {
        alert("Failed to update inventory");
      }
    } catch (err) {
      console.error(err);
      alert("Error updating inventory");
    }
  };

  const handleDelete = async (itemId) => {
    try {
      if (
        !window.confirm("Are you sure you want to delete this inventory item?")
      ) {
        return;
      }

      const result = await editInventoryItem(4, itemId);
      if (result) {
        // Refresh the inventory list
        const data = await getInventory();
        setInventory(Array.isArray(data) ? data : []);
        alert("Inventory item deleted successfully");
      } else {
        alert("Failed to delete inventory item");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting inventory item");
    }
  };

  // Prefer backend `isLow` if present, fallback to qty <= 10
  const isLowStock = (row) => {
    const qty = Number(row?.quantity);
    const threshold = row.threshold != null ? Number(row.threshold) : 10; // default threshold 10
    return !isNaN(qty) && qty <= threshold;
  };

  return (
    <div className="manager-inventory-page">
      <h1 className="page-title">Manage Inventory</h1>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div className="loading-message">Loading inventory...</div>
      ) : inventory && inventory.length > 0 ? (
        <div className="inventory-results">
          <table className="inventory-table" style={{ borderSpacing: "0 8px" }}>
            <thead>
              <tr>
                <th>Name</th>
                <th>On Hand</th>
                <th>Threshold</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inventory.map((row, idx) => (
                <tr
                  key={idx}
                  className={`inventory-row ${
                    isLowStock(row) ? "low-stock-row" : ""
                  } ${idx % 2 === 0 ? "row-even" : "row-odd"}`}
                >
                  <td className="cell-name" style={{ padding: "12px 8px" }}>{row.name}</td>
                  <td className="cell-center" style={{ padding: "12px 8px" }}>
                    {row.quantity} {row.unit}
                  </td>
                  <td className="cell-center" style={{ padding: "12px 8px" }}>
                    {row.threshold != null ? row.threshold : "—"}
                  </td>
                  <td className="status-cell">
                    {isLowStock(row) ? (
                      <span className="status-badge" style={{ color: "red", fontWeight: "600" }}>Low</span>
                    ) : (
                      <span className="status-badge" style={{ color: "green", fontWeight: "600" }}>Good</span>
                    )}
                  </td>
                  <td className="actions-cell">
                    {editingId === row.id ? (
                      <div className="actions-group" style={{ display: "flex", gap: "8px" }}>
                        <select
                          value={editMode}
                          onChange={(e) => setEditMode(Number(e.target.value))}
                          className="edit-mode-select"
                        >
                          <option value={0}>Add</option>
                          <option value={1}>Remove</option>
                          <option value={2}>Set</option>
                        </select>
                        <input
                          type="number"
                          min="0"
                          value={editValues.quantity || ""}
                          onChange={(e) =>
                            setEditValues({
                              ...editValues,
                              quantity: e.target.value,
                            })
                          }
                          className="quantity-input"
                        />
                        <button
                          onClick={() => handleEditSave(row.id)}
                          className="btn btn-primary"
                        >
                          Save
                        </button>
                        <button
                          onClick={handleEditCancel}
                          className="btn btn-danger"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <div className="actions-group" style={{ display: "flex", gap: "8px" }}>
                        <button
                          onClick={() => handleEditStart(row)}
                          className="btn btn-secondary"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(row.id)}
                          className="btn btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {showAddForm && (
                <tr className="add-row">
                  <td>
                    <input
                      type="text"
                      placeholder="Name"
                      value={newItemValues.name || ""}
                      onChange={(e) =>
                        setNewItemValues({ ...newItemValues, name: e.target.value })
                      }
                      className="add-input"
                      style={{ width: "90%" }}
                    />
                  </td>
                  <td className="cell-center" style={{ padding: "12px 8px" }}>
                    <input
                      type="number"
                      min="0"
                      placeholder="Quantity"
                      value={newItemValues.quantity || ""}
                      onChange={(e) =>
                        setNewItemValues({ ...newItemValues, quantity: e.target.value })
                      }
                      className="add-input"
                      style={{ width: "80%" }}
                    />
                    <input
                      type="text"
                      placeholder="Unit"
                      value={newItemValues.unit || ""}
                      onChange={(e) =>
                        setNewItemValues({ ...newItemValues, unit: e.target.value })
                      }
                      className="add-input add-input-unit"
                      style={{ width: "80%" }}
                    />
                  </td>
                  <td className="cell-center" style={{ padding: "12px 8px" }}>
                    <input
                      type="number"
                      min="0"
                      placeholder="Threshold"
                      value={newItemValues.threshold || ""}
                      onChange={(e) =>
                        setNewItemValues({
                          ...newItemValues,
                          threshold: e.target.value,
                        })
                      }
                      className="add-input"
                      style={{ width: "80%" }}
                    />
                  </td>
                  <td className="status-cell">—</td>
                  <td className="actions-cell">
                    <div className="actions-group" style={{ display: "flex", gap: "8px" }}>
                      <button onClick={handleAddNew} className="btn btn-primary">
                        Save
                      </button>
                      <button onClick={handleAddCancel} className="btn btn-danger">
                        Cancel
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>

          {/* Add New Item Button */}
          <div className="add-button-container">
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="fab-add-button"
              title="Add new inventory item"
            >
              +
            </button>
          </div>
        </div>
      ) : (
        <div className="no-results inventory-empty">No inventory items found.</div>
      )}

      <br />
      <Link to="/managerMenu" className="back-button">
        Back to Manager Menu
      </Link>
    </div>
  );
}
