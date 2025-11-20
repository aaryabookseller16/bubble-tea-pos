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

        <Link to="/manager/inventory" className="manager-menu-card">
          <h2>Inventory</h2>
          <p>Review and manage inventory levels.</p>
        </Link>
      </div>
    </div>
  );
}