import { useState } from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import CashierMenu from './pages/CashierMenu';
import './App.css'


export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/pos" element={<CashierMenu />} />
      </Routes>
    </Router>
  );
}

