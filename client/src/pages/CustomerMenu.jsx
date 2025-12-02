/**
 * This file creates the menu view for customers.
 * 
 * Author: Henry Hoover, Suhas Guddeti 
 */

import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getMenuItems } from '../services/menuService';
import { getNextOrderId, getNextOrderItemId } from '../services/orderService';
import '../styles/menu.css';
import '../styles/homepage.css';
import ItemCustomization from '../components/ItemCustomization';
import TeaSeriesGrid from '../components/TeaSeriesGrid';
import OrderItemList from '../components/OrderItemList';
import Blur from '../components/Blur';

export default function CustomerMenu() {
  const location = useLocation();

  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemListOpen, setItemListOpen] = useState(false);  

  //obtain information from location if returning from checkout page
  const [order, setOrder] = useState({
    orderId: location.state?.orderId || -1,
    employeeId: location.state?.employeeId || location.state?.order?.employeeId || -1,
    customerId: location.state?.customerId || location.state?.order?.customerId || 1
  });
  const [orderItems, setOrderItems] = useState(location.state?.orderItems || []);
  const [nextOrderItemId, setNextOrderItemId] = useState(0); 

  //load full menu and orderId once on mount
  useEffect(() => {
    async function loadMenu() {
      const items = await getMenuItems();
      setMenuItems(items);
    }
    loadMenu();

    async function loadOrderId() {
      const id = await getNextOrderId();
      setOrder(prev => ({
        ...prev,
        orderId: id.nextId
      }));
    }
    loadOrderId();
  }, [])

  return (
    <div className="hp-root">
      <header className="hp-header" style={{marginBottom: '1rem'}}>
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea</div>
        </div>
        <nav className="hp-nav">
          <Link to="/" className="hp-nav-link">Home</Link>
          <Link to="/customerCheckout" className="hp-nav-link">Checkout</Link>
        </nav>
      </header>

      <main>
  <h2 className="series series-black">Black Tea Series</h2>
        <TeaSeriesGrid menuItems={menuItems} teaId={1} onClick={setItemOpen} />

  <h2 className="series series-green">Green Tea Series</h2>
        <TeaSeriesGrid menuItems={menuItems} teaId={2} onClick={setItemOpen} />

  <h2 className="series series-oolong">Oolong Tea Series</h2>
        <TeaSeriesGrid menuItems={menuItems} teaId={3} onClick={setItemOpen} />

    <button 
      className="edit-order-button" 
      onClick={() => setItemListOpen(true)} 
      disabled={orderItems.length === 0}>
        Edit Order ({orderItems.length})
    </button>
    
    {//open item customization pane if an item has been clicked, passing order information
    }
    {(itemOpen || itemListOpen) && <Blur />}
    {itemOpen && <ItemCustomization 
        item={itemOpen} 
        orderId={order.orderId} 
        orderItemId={nextOrderItemId} 
        onExit={setItemOpen} 
        onSuccess={(newItem) => {
          setOrderItems([...orderItems, newItem]); 
          setNextOrderItemId(prev => prev + 1);
        }}/>}

    {//open edit order view if the edit order button is clicked
    }
    {itemListOpen && <OrderItemList 
      orderItems={orderItems} 
      onExit={setItemListOpen}
      setOrderItems={setOrderItems}/>}

    <br></br>
    
    {//only enable checkout once items are in the cart
    }
    {orderItems.length === 0 ? (
      <button disabled className="disabled-link">Checkout</button>
    ) : (
      <Link 
        to="/customerCheckout" 
        state={
          {order: order, 
          orderItems: orderItems}
        } 
        disabled={orderItems.length === 0}
        className="checkout-button">
        Checkout ${Number(orderItems.reduce((sum, oi) => {return sum + oi.totalPrice; }, 0)).toFixed(2)}
      </Link>
    )}
      </main>
    </div>
  );
}
