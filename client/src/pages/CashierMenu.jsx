import React, { useEffect, useState } from 'react';
import { getMenuItems } from '../services/menuService';


export default function CashierPOS() {
  const [menu, setMenu] = useState([]);
  const [cart, setCart] = useState([]);

  useEffect(() => {
    getMenuItems().then(setMenu);
  }, []);

  function addToCart(item) {
    setCart(prev => [...prev, item]);
  }

  return (
    <>
    <h2>Hi. My name is snapple.</h2>
    <ul>
        {menu.map(item => (
          <li key={item.id}>
            {item.name} - ${item.price.toFixed(2)}{' '}
            <button onClick={() => addToCart(item)}>Add</button>
          </li>
        ))}
    </ul>
    </>
  );
}
