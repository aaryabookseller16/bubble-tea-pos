import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CashierMenu from './pages/CashierMenu';
import CashierCheckout from './pages/CashierCheckout';
import CustomerMenu from './pages/CustomerMenu';
import CustomerCheckout from './pages/CustomerCheckout';
import ManagerMenu from './pages/ManagerMenu';
import Manager_AnalyzeSales from './pages/Manager_AnalyzeSales';
import Manager_ManageInventory from './pages/Manager_ManageInventory';
import Homepage from './pages/Homepage';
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
        <Route path="/managerMenu" element={<ManagerMenu />} />
        <Route path="/analyzeSales" element={<Manager_AnalyzeSales />} />
        <Route path="/manageInventory" element={<Manager_ManageInventory />} />
        <Route path="/menuBoard" element={<MenuBoard />} />
        {/* 
        <Route path="/manageMenu" element={<Manager_ManageMenu />} />
        <Route path="/manageStaff" element={<Manager_ManageStaff />} />
        */}
      </Routes>
    </Router>
    
  );
}

