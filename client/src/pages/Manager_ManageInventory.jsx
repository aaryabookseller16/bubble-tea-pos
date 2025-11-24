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
      if (!inventory || inventory.length === 0) {
        alert("No inventory schema available to add item.");
        return;
      }

      // Validate that all fields (except 'id' and computed fields) are provided
      const keys = Object.keys(inventory[0]).filter(
        (k) => k !== "id" && k !== "isLow"
      );
      for (const k of keys) {
        const val = newItemValues[k];
        if (val === undefined || val === null || String(val).trim() === "") {
          alert(`Please enter a value for ${k}`);
          return;
        }
      }

      // Call backend to insert new item (modificationIndex 3)
      const result = await editInventoryItem(3, newItemValues);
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
    if (row && typeof row.isLow === "boolean") return row.isLow;
    return !isNaN(qty) && qty <= 10;
  };

  return (
    <>
      <h1>Manage Inventory</h1>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div>Loading inventory...</div>
      ) : inventory && inventory.length > 0 ? (
        <div className="inventory-results">
          {(() => {
            // Hide internal/computed fields like isLow from raw table columns
            const displayKeys = Object.keys(inventory[0] || {}).filter(
              (k) => k !== "isLow"
            );

            return (
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  tableLayout: "auto",
                  color: "#111",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f5f5f5" }}>
                    {displayKeys.map((key) => (
                      <th
                        key={key}
                        style={{
                          padding: "1rem",
                          textAlign: "left",
                          borderBottom: "2px solid #ddd",
                          color: "#111",
                        }}
                      >
                        {key}
                      </th>
                    ))}
                    <th
                      style={{
                        padding: "1rem",
                        textAlign: "center",
                        borderBottom: "2px solid #ddd",
                        color: "#111",
                      }}
                    >
                      Status
                    </th>
                    <th
                      style={{
                        padding: "1rem",
                        textAlign: "center",
                        borderBottom: "2px solid #ddd",
                        width: "500px",
                        minWidth: "300px",
                        color: "#111",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((row, idx) => (
                    <tr
                      key={idx}
                      style={{
                        backgroundColor: isLowStock(row)
                          ? "#ffcccc"
                          : idx % 2 === 0
                          ? "#ffffff"
                          : "#f9f9f9",
                        borderBottom: "1px solid #ddd",
                        color: "#111",
                      }}
                    >
                      {displayKeys.map((k) => (
                        <td
                          key={k + idx}
                          style={{
                            padding: "1rem",
                            textAlign: k === "quantity" ? "center" : "left",
                            color: "#111",
                          }}
                        >
                          {String(row[k])}
                        </td>
                      ))}
                      <td
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                          fontWeight: "bold",
                        }}
                      >
                        {isLowStock(row) ? (
                          <span style={{ color: "#cc0000" }}>Low In Stock</span>
                        ) : (
                          <span style={{ color: "#00aa00" }}>OK</span>
                        )}
                      </td>
                      <td
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                          width: "300px",
                          minWidth: "300px",
                        }}
                      >
                        {editingId === row.id ? (
                          <div
                            style={{
                              display: "flex",
                              gap: "0.75rem",
                              alignItems: "center",
                              justifyContent: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            <select
                              value={editMode}
                              onChange={(e) =>
                                setEditMode(Number(e.target.value))}
                              style={{
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid #ccc",
                              }}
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
                                })}
                              style={{
                                width: "80px",
                                padding: "0.5rem",
                                borderRadius: "4px",
                                border: "1px solid #ccc",
                              }}
                            />
                            <button
                              onClick={() => handleEditSave(row.id)}
                              style={{
                                background: "#28a745",
                                color: "white",
                                border: "none",
                                padding: "0.5rem 1rem",
                                cursor: "pointer",
                                borderRadius: "4px",
                                fontSize: "0.9rem",
                              }}
                            >
                              Save
                            </button>
                            <button
                              onClick={handleEditCancel}
                              style={{
                                background: "#dc3545",
                                color: "white",
                                border: "none",
                                padding: "0.5rem 1rem",
                                cursor: "pointer",
                                borderRadius: "4px",
                                fontSize: "0.9rem",
                              }}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div
                            style={{
                              display: "flex",
                              gap: "0.75rem",
                              alignItems: "center",
                              justifyContent: "center",
                              flexWrap: "wrap",
                            }}
                          >
                            <button
                              onClick={() => handleEditStart(row)}
                              style={{
                                background: "#007bff",
                                color: "white",
                                border: "none",
                                padding: "0.5rem 1rem",
                                cursor: "pointer",
                                borderRadius: "4px",
                                fontSize: "0.9rem",
                              }}
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(row.id)}
                              style={{
                                background: "#dc3545",
                                color: "white",
                                border: "none",
                                padding: "0.5rem 1rem",
                                cursor: "pointer",
                                borderRadius: "4px",
                                fontSize: "0.9rem",
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}

                  {showAddForm && (
                    <tr
                      style={{
                        backgroundColor: "#e8f4f8",
                        borderBottom: "1px solid #ddd",
                        marginLeft: "10rem",
                        color: "#111",
                      }}
                    >
                      {inventory.length > 0 &&
                        Object.keys(inventory[0])
                          .filter((k) => k !== "id" && k !== "isLow")
                          .map((k) => (
                            <td
                              key={`add-${k}`}
                              style={{
                                padding: "1rem",
                                color: "#111",
                              }}
                            >
                              <input
                                type="text"
                                placeholder={`Enter ${k}`}
                                value={newItemValues[k] || ""}
                                onChange={(e) =>
                                  setNewItemValues({
                                    ...newItemValues,
                                    [k]: e.target.value,
                                  })}
                                style={{
                                  width: "100%",
                                  padding: "0.5rem",
                                  borderRadius: "4px",
                                  border: "1px solid #ccc",
                                  boxSizing: "border-box",
                                }}
                              />
                            </td>
                          ))}
                      <td
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                        }}
                      >
                        —
                      </td>
                      <td
                        style={{
                          padding: "1rem",
                          textAlign: "center",
                          width: "300px",
                          minWidth: "300px",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: "0.75rem",
                            alignItems: "center",
                            justifyContent: "center",
                            flexWrap: "wrap",
                          }}
                        >
                          <button
                            onClick={handleAddNew}
                            style={{
                              background: "#28a745",
                              color: "white",
                              border: "none",
                              padding: "0.5rem 1rem",
                              cursor: "pointer",
                              borderRadius: "4px",
                              fontSize: "0.9rem",
                            }}
                          >
                            Save
                          </button>
                          <button
                            onClick={handleAddCancel}
                            style={{
                              background: "#dc3545",
                              color: "white",
                              border: "none",
                              padding: "0.5rem 1rem",
                              cursor: "pointer",
                              borderRadius: "4px",
                              fontSize: "0.9rem",
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            );
          })()}

          {/* Add New Item Button */}
          <div
            style={{
              marginTop: "1rem",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                background: "#17a2b8",
                color: "white",
                border: "none",
                padding: "0.75rem 1.5rem",
                cursor: "pointer",
                borderRadius: "50%",
                fontSize: "1.5rem",
                width: "50px",
                height: "50px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
              title="Add new inventory item"
            >
              +
            </button>
          </div>
        </div>
      ) : (
        <div className="no-results">No inventory items found.</div>
      )}

      <br />
      <Link to="/managerMenu" className="back-button">
        Back to Manager Menu
      </Link>
    </>
  );
}
