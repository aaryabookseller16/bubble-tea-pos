import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CashierMenu from './pages/CashierMenu';
import CashierCheckout from './pages/CashierCheckout';
import CustomerMenu from './pages/CustomerMenu';
import CustomerCheckout from './pages/CustomerCheckout';
import ManagerMenu from './pages/ManagerMenu';
import Homepage from './pages/Homepage'
import './App.css'


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Homepage/>} />
         <Route path="/*" element={<Homepage/>} />
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />
        <Route path="/customerMenu" element={<CustomerMenu />} />
        <Route path="/customerCheckout" element={<CustomerCheckout />} />
        <Route path="/managerMenu" element={<ManagerMenu />} />
      </Routes>
    </Router>
  );
}

