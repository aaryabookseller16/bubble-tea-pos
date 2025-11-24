import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchStaff,
  createStaff,
  updateStaff,
  deleteStaff
} from '../services/managerService';

export default function ManagerManageStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // {id,name,is_manager}
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      const data = await fetchStaff();
      if (mounted) {
        setStaff(Array.isArray(data) ? data : []);
        setLoading(false);
      }
    }
    load();
    return () => { mounted = false; };
  }, []);

  function openNew() {
    setIsNew(true);
    setEditing({ id: null, name: '', is_manager: false });
  }

  function openEdit(item) {
    setIsNew(false);
    setEditing({ ...item });
  }

  function closeModal() {
    setEditing(null);
    setIsNew(false);
    setSaving(false);
    setError('');
  }

  function updateField(field, value) {
    setEditing(prev => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    if (!editing) return;
    const nameTrim = String(editing.name || '').trim();
    if (!nameTrim) {
      setError('Name required');
      return;
    }
    setSaving(true);
    setError('');
    try {
      if (isNew) {
        await createStaff({ name: nameTrim, is_manager: !!editing.is_manager });
      } else {
        await updateStaff({ id: editing.id, name: nameTrim, is_manager: !!editing.is_manager });
      }
      const refreshed = await fetchStaff();
      setStaff(Array.isArray(refreshed) ? refreshed : []);
      closeModal();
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
      await deleteStaff(editing.id);
      const refreshed = await fetchStaff();
      setStaff(Array.isArray(refreshed) ? refreshed : []);
      closeModal();
    } catch (e) {
      console.error(e);
      setError('Delete failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h1>Manage Staff</h1>
      <div style={{ marginBottom: '1rem' }}>
        <Link to="/managerMenu" style={btnStyle}>Back</Link>
        <button style={{ ...btnStyle, marginLeft: '0.5rem' }} onClick={openNew}>Add Staff</button>
      </div>

      {loading && <p>Loading...</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      {!loading && staff.length === 0 && <p>No staff yet.</p>}

      {!loading && staff.length > 0 && (
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thtd}>ID</th>
              <th style={thtd}>Name</th>
              <th style={thtd}>Manager?</th>
            </tr>
          </thead>
            <tbody>
              {staff.map(s => (
                <tr key={s.id} style={{ cursor: 'pointer' }} onClick={() => openEdit(s)}>
                  <td style={thtd}>{s.id}</td>
                  <td style={thtd}>{s.name}</td>
                  <td style={thtd}>{s.is_manager ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
        </table>
      )}

      {editing && (
        <div style={overlayStyle}>
          <div style={modalStyle}>
            <h2>{isNew ? 'New Staff' : 'Edit Staff'}</h2>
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
              <label style={labelStyle}>Manager</label>
              <input
                type="checkbox"
                checked={!!editing.is_manager}
                onChange={e => updateField('is_manager', e.target.checked)}
              />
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
                Back
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  background: '#fff'
};

const thtd = {
  border: '1px solid #ccc',
  padding: '0.5rem',
  textAlign: 'left'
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
  width: 'min(400px,90%)',
  padding: '1rem',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.3)'
};

const formRow = {
  display: 'flex',
  alignItems: 'center',
  gap: '0.5rem',
  marginTop: '0.5rem'
};

const labelStyle = {
  width: '90px',
  fontWeight: 'bold'
};

const inputStyle = {
  flex: 1,
  padding: '0.4rem',
  border: '1px solid #ccc',
  borderRadius: '4px'
};