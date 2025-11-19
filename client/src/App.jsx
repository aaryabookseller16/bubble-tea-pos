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

import './App.css';

export default function App() {
  return (
    <Router>
      <Routes>
        {/* Public / entry routes */}
        <Route path="/" element={<Homepage />} />
        {/* Fallback: send any unknown path to the homepage (keeps existing behavior) */}
        <Route path="/*" element={<Homepage />} />

        {/* Customer flows */}
        <Route path="/customerMenu" element={<CustomerMenu />} />
        <Route path="/customerCheckout" element={<CustomerCheckout />} />

        {/* Cashier flows */}
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />

        {/* Manager flows */}
        <Route path="/managerMenu" element={<ManagerMenu />} />
        {/* Two routes pointing to the same analytics view (kept intentionally) */}
        <Route path="/analyzeSales" element={<ManagerAnalyzeSales />} />
        <Route path="/manager/analytics" element={<ManagerAnalyzeSales />} />
        <Route path="/manageInventory" element={<Manager_ManageInventory />} />
      </Routes>
    </Router>
  );
}