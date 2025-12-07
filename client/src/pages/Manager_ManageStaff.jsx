import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  fetchStaff,
  createStaff,
  updateStaff,
  deleteStaff,
  // preferred aliases (added in managerService.js)
  getEmployees,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '../services/managerService';
import "../styles/manager-manage-staff.css";

export default function ManagerManageStaff() {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // {id,name,email,is_manager}
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoading(true);
      const data = getEmployees ? await getEmployees() : await fetchStaff();
      if (mounted) {
        setStaff(Array.isArray(data) ? data : []);
        setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  function openNew() {
    setIsNew(true);
    setEditing({ id: null, name: '', email: '', is_manager: false });
    setError('');
  }

  function openEdit(item) {
    setIsNew(false);
    setEditing({
      id: item.id,
      name: item.name,
      email: item.email || '',
      is_manager: item.is_manager !== undefined ? item.is_manager : !!item.isManager
    });
    setError('');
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
    const emailTrim = String(editing.email || '').trim();

    if (!nameTrim) {
      setError('Name required');
      return;
    }
    if (!emailTrim) {
      setError('Email required');
      return;
    }

    setSaving(true);
    setError('');
    try {
      if (isNew) {
        const fn = createEmployee || createStaff;
        await fn({ name: nameTrim, email: emailTrim, is_manager: !!editing.is_manager });
      } else {
        const fn = updateEmployee || updateStaff;
        await fn({ id: editing.id, name: nameTrim, email: emailTrim, is_manager: !!editing.is_manager });
      }
      const refreshed = getEmployees ? await getEmployees() : await fetchStaff();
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
      const fn = deleteEmployee || deleteStaff;
      await fn(editing.id);
      const refreshed = getEmployees ? await getEmployees() : await fetchStaff();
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
    <div className="manager-staff-page">
      <div className="manager-staff-card">
        <header className="manager-staff-header">
          <div>
            <h1 className="manager-staff-title">Manage Staff</h1>
            <p className="manager-staff-subtitle">
              View, add, and edit employee accounts for this store.
            </p>
          </div>
          <div className="manager-staff-actions">
            <Link to="/managerMenu" className="mm-btn mm-btn-secondary">
              Back to Manager Menu
            </Link>
            <button
              type="button"
              className="mm-btn mm-btn-primary"
              onClick={openNew}
            >
              + Add Staff
            </button>
          </div>
        </header>

        {loading && (
          <div className="manager-staff-status">
            Loading staff…
          </div>
        )}

        {!loading && error && (
          <div className="manager-staff-status manager-staff-status-error">
            {error}
          </div>
        )}

        {!loading && !error && staff.length === 0 && (
          <div className="manager-staff-status">
            No staff yet. Click “Add Staff” to create the first employee.
          </div>
        )}

        {!loading && !error && staff.length > 0 && (
          <div className="manager-staff-table-wrapper">
            <table className="manager-staff-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th style={{ width: '90px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s.id}>
                    <td>{s.id}</td>
                    <td>{s.name}</td>
                    <td className="manager-staff-email-cell">
                      {s.email || '—'}
                    </td>
                    <td>
                      <span
                        className={
                          s.is_manager
                            ? 'manager-staff-role-chip manager-staff-role-manager'
                            : 'manager-staff-role-chip manager-staff-role-employee'
                        }
                      >
                        {s.is_manager ? 'Manager' : 'Staff'}
                      </span>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="mm-btn mm-btn-small"
                        onClick={() => openEdit(s)}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {editing && (
        <div className="manager-staff-modal-overlay">
          <div className="manager-staff-modal">
            <h2 className="manager-staff-modal-title">
              {isNew ? 'Add New Staff' : 'Edit Staff'}
            </h2>

            <div className="manager-staff-modal-body">
              {error && (
                <div className="manager-staff-status manager-staff-status-error">
                  {error}
                </div>
              )}

              <div className="manager-staff-form-row">
                <label className="manager-staff-label">Name</label>
                <input
                  className="manager-staff-input"
                  value={editing.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Full name"
                />
              </div>

              <div className="manager-staff-form-row">
                <label className="manager-staff-label">Email</label>
                <input
                  className="manager-staff-input"
                  value={editing.email || ''}
                  onChange={(e) => updateField('email', e.target.value)}
                  placeholder="name@tamu.edu"
                />
              </div>

              <div className="manager-staff-form-row manager-staff-checkbox-row">
                <label className="manager-staff-label">Role</label>
                <label className="manager-staff-toggle">
                  <input
                    type="checkbox"
                    checked={
                      !!(
                        editing.is_manager !== undefined
                          ? editing.is_manager
                          : editing.isManager
                      )
                    }
                    onChange={(e) => updateField('is_manager', e.target.checked)}
                  />
                  <span className="manager-staff-toggle-slider" />
                  <span className="manager-staff-toggle-text">
                    {(
                      editing.is_manager !== undefined
                        ? editing.is_manager
                        : editing.isManager
                    )
                      ? 'Manager'
                      : 'Staff'}
                  </span>
                </label>
              </div>
            </div>

            <div className="manager-staff-modal-footer">
              <button
                disabled={saving}
                onClick={handleSave}
                className="mm-btn mm-btn-primary"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              {!isNew && (
                <button
                  disabled={saving}
                  onClick={handleDelete}
                  className="mm-btn mm-btn-danger"
                >
                  {saving ? 'Deleting…' : 'Delete'}
              </button>
              )}
              <button
                disabled={saving}
                onClick={closeModal}
                className="mm-btn mm-btn-muted"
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