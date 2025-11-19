import { Link } from "react-router-dom";

export default function ManagerMenu() {
  return (
    <div className="manager-menu-page">
      <div className="manager-menu-card">
        <h1 className="manager-menu-title">Manager Portal</h1>
        <p className="manager-menu-subtitle">
          Select a section below to manage sales analytics, menu, inventory, and staff.
        </p>

        <div className="manager-menu-grid">
          <div className="manager-menu-section">
            <div className="manager-menu-section-title">Operations</div>
            <div className="manager-menu-buttons">
              <div>
                <Link to="/analyzeSales" className="manager-menu-link">
                  Analyze Sales
                </Link>
              </div>
              <div>
                <Link to="/manager/reports" className="manager-menu-link">
                  Reports &amp; Monthly Summary
                </Link>
              </div>
            </div>
          </div>

          <div className="manager-menu-section">
            <div className="manager-menu-section-title">Store Management</div>
            <div className="manager-menu-buttons">
              <div>
                <Link to="/manageMenu" className="manager-menu-link">
                  Manage Menu
                </Link>
              </div>
              <div>
                <Link to="/manageInventory" className="manager-menu-link">
                  Manage Inventory
                </Link>
              </div>
              <div>
                <Link to="/manageStaff" className="manager-menu-link">
                  Manage Staff
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="manager-menu-footer">
          <Link to="/" className="manager-menu-link-secondary">
            ← Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}