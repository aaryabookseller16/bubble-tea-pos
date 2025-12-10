import React from "react";
import { Link } from "react-router-dom";
import "../styles/manager-menu.css";

export default function ManagerMenu() {
  return (
    <div className="manager-menu-container">
      <Link to="/" className="back-button">← Back to Home</Link>
      <div className="manager-menu-page">
        <h1 className="manager-menu-title">Manager Menu</h1>

        <div className="manager-menu-grid">
          <Link to="/manager/analytics" className="manager-menu-card">
            <h2>Analytics Dashboard</h2>
            <p>View sales, product usage, and monthly summaries.</p>
          </Link>

          <Link to="/manager/reports" className="manager-menu-card">
            <h2>Reports</h2>
            <p>Access CSV/PDF reports and exports.</p>
          </Link>

          <Link to="/manager/inventoryMovement" className="manager-menu-card">
            <h2>Inventory Movement</h2>
            <p>View inventory usage and movement over time.</p>
          </Link>

          <Link to="/manageInventory" className="manager-menu-card">
            <h2>Inventory</h2>
            <p>Review and manage inventory levels.</p>
          </Link>

          <Link to="/manageMenu" className="manager-menu-card">
            <h2>Menu Items</h2>
            <p>Add, edit, or remove menu items and their ingredients.</p>
          </Link>

          <Link to="/manager/audit" className="manager-menu-card">
            <h2>Menu Audit Report</h2>
            <p>View historical menu edits with before/after details.</p>
          </Link>

          <Link to="/manageStaff" className="manager-menu-card">
            <h2>Staff</h2>
            <p>Manage staff names and roles.</p>
          </Link>

          <Link to="/manager/customer-reviews" className="manager-menu-card">
            <h2>Customer Reviews</h2>
            <p>Read feedback submitted by customers.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}