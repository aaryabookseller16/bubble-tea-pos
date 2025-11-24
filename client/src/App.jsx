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

import './App.css';
//import Homepage from './pages/Homepage';
import MenuBoard from './pages/MenuBoard';
import './App.css'
import GoogleTranslate from "./services/GoogleTranslate";

export default function App() {
  return (
    <Router>
      <GoogleTranslate />
      <Routes>
        <Route path="/" element={<Homepage/>} />
        <Route path="/*" element={<Homepage/>} />
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />
        <Route path="/customerMenu" element={<CustomerMenu />} />
        <Route path="/customerCheckout" element={<CustomerCheckout />} />

        {/* Cashier flows */}
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />

        {/* Manager flows */}
        <Route path="/managerMenu" element={<ManagerMenu />} />
        <Route path="/manager/analytics" element={<ManagerAnalyzeSales />} />
        <Route path="/analyzeSales" element={<ManagerAnalyzeSales />} />

        {/* Manager analytics sub‑pages */}
        <Route path="/manager/reports" element={<ManagerReports />} />
        <Route path="/manager/sales" element={<ManagerSales />} />
        <Route path="/manager/usage" element={<ManagerUsage />} />

        {/* Inventory */}
        <Route path="/manageInventory" element={<Manager_ManageInventory />} />
        <Route path="/menuBoard" element={<MenuBoard />} />

        {/* Menu and Staff Management */}
        <Route path="/manageMenu" element={<ManagerManageMenu />} />
        <Route path="/manageStaff" element={<ManagerManageStaff />} />
        
      </Routes>
    </Router>
    
  );
}