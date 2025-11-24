import React from "react";
import { Link } from "react-router-dom";

export default function ManagerMenu() {
  return (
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

        <Link to="/manageInventory" className="manager-menu-card">
          <h2>Inventory</h2>
          <p>Review and manage inventory levels.</p>
        </Link>

        <Link to="/manager/lowInventory" className="manager-menu-card">
          <h2>Low Inventory</h2>
          <p>Quickly view items below threshold and restock needs.</p>
        </Link>

        <Link to="/manageMenu" className="manager-menu-card">
          <h2>Menu Items</h2>
          <p>Add, edit, or remove menu items and their ingredients.</p>
        </Link>

        <Link to="/manager/auditLog" className="manager-menu-card">
          <h2>Menu Audit Log</h2>
          <p>Review historical menu edits and accountability records.</p>
        </Link>

        <Link to="/manageStaff" className="manager-menu-card">
          <h2>Staff</h2>
          <p>Manage staff names and roles.</p>
        </Link>
      </div>
    </div>
  );
}