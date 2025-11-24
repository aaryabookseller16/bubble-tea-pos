import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Customer views
import Homepage from './pages/Homepage';
import CustomerMenu from './pages/CustomerMenu';
import CustomerCheckout from './pages/CustomerCheckout';

// Cashier views
import CashierMenu from './pages/CashierMenu';
import CashierCheckout from './pages/CashierCheckout';

// Manager views
import ManagerMenu from './pages/ManagerMenu';
import ManagerAnalyzeSales from './pages/Manager_AnalyzeSales';
import Manager_ManageInventory from './pages/Manager_ManageInventory';
import ManagerReports from './pages/Manager_Reports';
import ManagerSales from './pages/Manager_Sales';
import ManagerUsage from './pages/Manager_Usage';
import ManagerManageMenu from './pages/Manager_ManageMenu';
import ManagerManageStaff from './pages/Manager_ManageStaff';
import ManagerRoute from './components/ManagerRoute.jsx';

import './App.css';
import MenuBoard from './pages/MenuBoard';
import GoogleTranslate from "./services/GoogleTranslate";

// Temporary placeholders until full pages are implemented
const ManagerLowInventory = () => (
  <div style={{ padding: "2rem" }}>
    <h1>Low Inventory</h1>
    <p>This page will show items below the low‑stock threshold.</p>
  </div>
);

const ManagerAuditLog = () => (
  <div style={{ padding: "2rem" }}>
    <h1>Menu Audit Log</h1>
    <p>This page will show historical menu edits (before/after changes).</p>
  </div>
);

export default function App() {
  return (
    <Router>
      <GoogleTranslate />
      <Routes>
        <Route path="/" element={<Homepage/>} />
        <Route path="/*" element={<Homepage/>} />
        <Route path="/customerMenu" element={<CustomerMenu />} />
        <Route path="/customerCheckout" element={<CustomerCheckout />} />

        {/* Cashier flows */}
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />

        {/* Manager flows */}
        <Route
          path="/managerMenu"
          element={
            <ManagerRoute>
              <ManagerMenu />
            </ManagerRoute>
          }
        />
        <Route
          path="/manager/analytics"
          element={
            <ManagerRoute>
              <ManagerAnalyzeSales />
            </ManagerRoute>
          }
        />
        <Route
          path="/analyzeSales"
          element={
            <ManagerRoute>
              <ManagerAnalyzeSales />
            </ManagerRoute>
          }
        />

        {/* Manager analytics sub‑pages */}
        <Route
          path="/manager/reports"
          element={
            <ManagerRoute>
              <ManagerReports />
            </ManagerRoute>
          }
        />
        <Route
          path="/manager/sales"
          element={
            <ManagerRoute>
              <ManagerSales />
            </ManagerRoute>
          }
        />
        <Route
          path="/manager/usage"
          element={
            <ManagerRoute>
              <ManagerUsage />
            </ManagerRoute>
          }
        />

        {/* Inventory */}
        <Route
          path="/manageInventory"
          element={
            <ManagerRoute>
              <Manager_ManageInventory />
            </ManagerRoute>
          }
        />
        <Route path="/menuBoard" element={<MenuBoard />} />

        {/* Menu and Staff Management */}
        <Route
          path="/manageMenu"
          element={
            <ManagerRoute>
              <ManagerManageMenu />
            </ManagerRoute>
          }
        />
        <Route
          path="/manageStaff"
          element={
            <ManagerRoute>
              <ManagerManageStaff />
            </ManagerRoute>
          }
        />

        {/* Low Inventory and Audit Log */}
        <Route
          path="/manager/lowInventory"
          element={
            <ManagerRoute>
              <ManagerLowInventory />
            </ManagerRoute>
          }
        />
        <Route
          path="/manager/auditLog"
          element={
            <ManagerRoute>
              <ManagerAuditLog />
            </ManagerRoute>
          }
        />
        
      </Routes>
    </Router>
    
  );
}