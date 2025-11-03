import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CashierMenu from './pages/CashierMenu';
import CashierCheckout from './pages/CashierCheckout';
import CustomerMenu from './pages/CustomerMenu';
import './App.css'


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/cashierMenu" element={<CashierMenu />} />
        <Route path="/cashierCheckout" element={<CashierCheckout />} />
        <Route path="/customerMenu" element={<CustomerMenu />} />
      </Routes>
    </Router>
  );
}

