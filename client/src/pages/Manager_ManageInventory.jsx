import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getInventory } from "../services/managerService";

export default function ManagerManageInventory() {
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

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

  return (
    <>
      <h1>Manage Inventory</h1>

      {error && <div className="error">{error}</div>}

      {loading ? (
        <div>Loading inventory...</div>
      ) : inventory && inventory.length > 0 ? (
        <div className="inventory-results">
          <h2>Items ({inventory.length})</h2>
          <table>
            <thead>
              <tr>
                {Object.keys(inventory[0]).map((key) => (
                  <th key={key}>{key}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {inventory.map((row, idx) => (
                <tr key={idx}>
                  {Object.keys(inventory[0]).map((k) => (
                    <td key={k + idx}>{String(row[k])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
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
