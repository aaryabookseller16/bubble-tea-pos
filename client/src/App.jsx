import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Customer views
import Homepage from './pages/Homepage';
import CustomerStart from './pages/CustomerStart';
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
import ManagerCustomerReviews from './pages/Manager_CustomerReviews';
import ManagerRoute from './components/ManagerRoute.jsx';
import ManagerMenuAudit from './pages/Manager_MenuAudit';
import ManagerInventoryMovement from './pages/Manager_InventoryMovement';

import ThemeToggle from './components/ThemeToggle';
import './App.css';
import './styles/high-contrast.css';
import MenuBoard from './pages/MenuBoard';
import GoogleTranslate from "./services/GoogleTranslate";
import Weather from './components/Weather.jsx';

export default function App() {
  return (
    <Router>
      <div style={{
        display: "flex",
        alignItems: "center",
        gap: "10rem",
      }} 
          role="navigation"
      >
        <Weather />
        <GoogleTranslate />
      </div>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<Homepage/>} />
        <Route path="/customerMenu" element={<CustomerMenu />} />
        <Route path="/customerCheckout" element={<CustomerCheckout />} />
        <Route path="/customerStart" element={<CustomerStart />} />

        {/* Cashier flows */}
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />
        <Route path="/menuBoard" element={<MenuBoard />} />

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
          path="/manager/customerReviews"
          element={
            <ManagerRoute>
              <ManagerCustomerReviews />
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
              <Manager_ManageInventory />
            </ManagerRoute>
          }
        />
        <Route
          path="/manager/audit"
          element={
            <ManagerRoute>
              <ManagerMenuAudit />
            </ManagerRoute>
          }
        />
        
        <Route
          path="/manager/inventoryMovement"
          element={
            <ManagerRoute>
              <ManagerInventoryMovement />
            </ManagerRoute>
          }
        />
        <Route path="*" element={<Homepage />} />
      </Routes>
    </Router>
    
  );
}
