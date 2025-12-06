import React, { useEffect, useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchManagerMenuItems,
  createMenuItem,
  updateMenuItem,
  deleteMenuItem,
  getInventory
} from '../services/managerService';

export default function ManagerManageMenu() {
  const [loading, setLoading] = useState(true);
  const [menuItems, setMenuItems] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(null); // {id,name,price,ingredients:[]}
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);

  // Load data
  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError('');
      try {
        const [inv, menu] = await Promise.all([
          getInventory(),
          fetchManagerMenuItems()
        ]);
        if (mounted) {
          setInventory(Array.isArray(inv) ? inv : []);
          setMenuItems(Array.isArray(menu) ? menu : []);
        }
      } catch (e) {
        setError('Failed to load data');
      } finally {
        if (mounted) setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  // Build a fast lookup for editing ingredient quantities
  const recipeMap = useMemo(() => {
    const map = {};
    if (editing && Array.isArray(editing.ingredients)) {
      editing.ingredients.forEach(r => {
        map[Number(r.inventoryId)] = Number(r.quantity);
      });
    }
    return map;
  }, [editing]);

  const baseTeaOptions = useMemo(() => {
    const names = ['black tea leaves', 'green tea leaves', 'oolong tea leaves'];
    return inventory.filter(inv =>
      names.includes(String(inv.name).toLowerCase())
    );
  }, [inventory]);

  function openNew() {
    setIsNew(true);
    setEditing({
      id: null,
      name: '',
      price: 0,
      baseteaid: 0,
      ingredients: []
    });
  }

  function openEdit(item) {
    setIsNew(false);
    let ing = Array.isArray(item.ingredients) ? item.ingredients : [];
    if (!Array.isArray(item.ingredients) && typeof item.ingredients === 'string') {
      try {
        const parsed = JSON.parse(item.ingredients);
        if (Array.isArray(parsed)) ing = parsed;
      } catch {
        ing = [];
      }
    }
    setEditing({
      id: item.id,
      name: item.name,
      price: item.price,
      baseteaid: item.baseteaid != null ? Number(item.baseteaid) : null, // ensure integer
      ingredients: ing
    });
  }

  function closeModal() {
    setEditing(null);
    setIsNew(false);
    setSaving(false);
  }

  function updateField(field, value) {
    setEditing(prev => ({ ...prev, [field]: value }));
  }

  function updateIngredientQuantity(inventoryId, qty) {
    qty = Number(qty);
    setEditing(prev => {
      const existing = prev.ingredients.find(i => i.inventoryId === inventoryId);
      let newIngredients;
      if (existing) {
        existing.quantity = qty;
        if (qty <= 0) {
          newIngredients = prev.ingredients.filter(i => i.inventoryId !== inventoryId);
        } else {
          newIngredients = [...prev.ingredients];
        }
      } else {
        if (qty > 0) {
          newIngredients = [
            ...prev.ingredients,
            {
              inventoryId,
              quantity: qty,
              unit: (inventory.find(inv => inv.id === inventoryId)?.unit) || null
            }
          ];
        } else {
          newIngredients = [...prev.ingredients];
        }
      }
      return { ...prev, ingredients: newIngredients };
    });
  }

  async function handleSave() {
    if (!editing) return;
    const nameTrim = String(editing.name || '').trim();
    if (!nameTrim) {
      setError('Name required');
      return;
    }
    const priceNum = Number(editing.price);
    if (isNaN(priceNum) || priceNum < 0) {
      setError('Price invalid');
      return;
    }

    const baseTeaIdNum = Number(editing.baseteaid);
    if (!Number.isFinite(baseTeaIdNum) || ![1,2,3].includes(baseTeaIdNum)) {
      setError('Base tea required: choose Black (1), Green (2), or Oolong (3).');
      setSaving(false);
      return;
    }

    setSaving(true);
    setError('');

    const payload = {
      name: nameTrim,
      price: priceNum,
      baseteaid: baseTeaIdNum, // send integer
      ingredients: (editing.ingredients || [])
        .filter(i => Number(i.quantity) > 0)
        .map(i => ({ inventoryId: i.inventoryId, quantity: Number(i.quantity), unit: i.unit || null }))
    };

    try {
      if (isNew) {
        await createMenuItem(payload);
      } else {
        // send id inside payload, not as a separate arg
        await updateMenuItem({ id: editing.id, ...payload });
      }
      // Refetch fresh list from server to ensure view is up to date
      const refreshed = await fetchManagerMenuItems();
      setMenuItems(Array.isArray(refreshed) ? refreshed : []);
      closeModal(); // close after successful save
    } catch (e) {
      console.error(e);
      setError('Save failed');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!editing || !editing.id) return;
    setSaving(true);
    setError('');
    try {
      await deleteMenuItem(editing.id); // ignore return; just refetch
      const refreshed = await fetchManagerMenuItems();
      setMenuItems(Array.isArray(refreshed) ? refreshed : []);
      closeModal();
    } catch (e) {
      console.error(e);
      setError('Delete failed');
    } finally {
      setSaving(false);
    }
  }

  const baseTeaLabel = (id) => {
    const n = Number(id);
    if (n === 1) return 'Black Tea Leaves';
    if (n === 2) return 'Green Tea Leaves';
    if (n === 3) return 'Oolong Tea Leaves';
    return '—';
  };

  return (
    <div className="manager-manage-menu-page" style={{ padding: '1rem' }}>
      <h1>Manage Menu Items</h1>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/managerMenu" className="back-button" style={btnStyle}>Back</Link>
        <button onClick={openNew} style={{ ...btnStyle, marginLeft: '0.5rem' }}>Add Menu Item</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && !error && (
        <div className="menu-item-list" style={gridStyle}>
          {menuItems.map(item => (
            <div
              key={item.id}
              className="menu-item-card"
              style={cardStyle}
              onClick={() => openEdit(item)}
            >
              <h3 style={{ margin: '0 0 0.25rem' }}>{item.name}</h3>
              <p style={{ margin: 0 }}>Price: ${Number(item.price).toFixed(2)}</p>
              <p style={{ margin: 0, opacity: 0.8 }}>
                Base Tea: {baseTeaLabel(item.baseteaid)}
              </p>
              <small style={{ display: 'block', marginTop: '0.25rem', opacity: 0.7 }}>
                Ingredients: {Array.isArray(item.ingredients) ? item.ingredients.filter(i => i.quantity > 0).length : 0}
              </small>
            </div>
          ))}
          {menuItems.length === 0 && (
            <p style={{ gridColumn: '1 / -1' }}>No menu items yet.</p>
          )}
        </div>
      )}

      {editing && (
        <div className="modal-overlay" style={overlayStyle}>
          <div className="modal" style={modalStyle}>
            <h2>{isNew ? 'New Menu Item' : 'Edit Menu Item'}</h2>
            <div style={formRow}>
              <label style={labelStyle}>Name</label>
              <input
                style={inputStyle}
                value={editing.name}
                onChange={e => updateField('name', e.target.value)}
                placeholder="Name"
              />
            </div>
            <div style={formRow}>
              <label style={labelStyle}>Price</label>
              <input
                type="number"
                style={inputStyle}
                value={editing.price}
                onChange={e => updateField('price', e.target.value)}
                min="0"
                step="0.01"
              />
            </div>
            <div style={formRow}>
              <label style={labelStyle}>Base Tea</label>
              <select
                style={inputStyle}
                value={editing.baseteaid ?? ''}
                onChange={e => updateField('baseteaid', Number(e.target.value))} // keep integer
              >
                <option value="" disabled>Select base tea</option>
                <option value={1}>Black Tea Leaves</option>
                <option value={2}>Green Tea Leaves</option>
                <option value={3}>Oolong Tea Leaves</option>
              </select>
            </div>

            <h3 style={{ marginTop: '1rem' }}>Ingredients (0 = not included)</h3>
            <div style={ingredientScroll}>
              {inventory.map(inv => {
                const current = recipeMap[Number(inv.id)] ?? 0;
                return (
                  <div key={inv.id} style={ingredientRow}>
                    <div style={{ flex: 1 }}>
                      <strong>{inv.name}</strong>{' '}
                      <span style={{ opacity: 0.6 }}>{inv.unit ? `(${inv.unit})` : ''}</span>
                    </div>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={current}
                      onChange={e => updateIngredientQuantity(inv.id, e.target.value)}
                      style={ingredientInput}
                    />
                  </div>
                );
              })}
              {inventory.length === 0 && <p>No inventory items.</p>}
            </div>

            <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button
                disabled={saving}
                onClick={handleSave}
                style={{ ...btnStyle, background: '#2d7', color: '#fff' }}
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
              {!isNew && (
                <button
                  disabled={saving}
                  onClick={handleDelete}
                  style={{ ...btnStyle, background: '#d22', color: '#fff' }}
                >
                  {saving ? 'Deleting...' : 'Delete'}
                </button>
              )}
              <button
                disabled={saving}
                onClick={closeModal}
                style={{ ...btnStyle, background: '#777', color: '#fff' }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Inline styles (simple)
const btnStyle = {
  padding: '0.5rem 0.75rem',
  background: '#004b8d',
  color: '#fff',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  textDecoration: 'none',
  display: 'inline-block'
};

const gridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: '0.75rem'
};

const cardStyle = {
  background: '#f7f7f7',
  padding: '0.75rem',
  borderRadius: '6px',
  boxShadow: '0 1px 3px rgba(0,0,0,0.15)',
  cursor: 'pointer',
  transition: 'background .15s',
  color: '#000'
};

const overlayStyle = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.4)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000
};

const modalStyle = {
  background: '#fff',
  width: 'min(800px,90%)',
  maxHeight: '90vh',
  overflow: 'auto',
  padding: '1rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  color: '#000'
};

const formRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginTop: '0.5rem'
};

const labelStyle = {
  width: '80px',
  fontWeight: 'bold'
};

const inputStyle = {
  flex: 1,
  padding: '0.4rem',
  border: '1px solid #ccc',
  borderRadius: '4px',
  color: '#000'
};

const ingredientScroll = {
  maxHeight: '250px',
  overflowY: 'auto',
  border: '1px solid #ddd',
  borderRadius: '6px',
  padding: '0.5rem',
  background: '#fafafa'
};

const ingredientRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginBottom: '0.35rem'
};

const ingredientInput = {
  width: '90px',
  padding: '0.3rem',
  border: '1px solid #ccc',
  borderRadius: '4px',
  color: '#000'
};