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
  const [editingExistingItem, setEditingExistingItem] = useState(null);

  //obtain information from location if returning from checkout page
  const [order, setOrder] = useState({
    orderId: location.state?.orderId ?? -1,
    employeeId: location.state?.employeeId ?? location.state?.order?.employeeId ?? -1,
    customerId: location.state?.customerId ?? location.state?.order?.customerId ?? 1
  });
  const [orderItems, setOrderItems] = useState(location.state?.orderItems ?? []);
  const [nextOrderItemId, setNextOrderItemId] = useState(0); 

  const [customerName, setCustomerName] = useState(location.state?.customerName ?? 'Customer');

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
        <h1 className="hp-greeting">Hello, {customerName}!</h1>
        <nav className="hp-nav">
          <Link to="/" className="hp-nav-link">Home </Link>
        </nav>
      </header>

      <main className="cashier-layout">
        <section className="cashier-menu">
          <h2 className="series series-black">Black Tea Series</h2>
          <TeaSeriesGrid menuItems={menuItems} teaId={1} onClick={setItemOpen} />

          <h2 className="series series-green">Green Tea Series</h2>
          <TeaSeriesGrid menuItems={menuItems} teaId={2} onClick={setItemOpen} />

          <h2 className="series series-oolong">Oolong Tea Series</h2>
          <TeaSeriesGrid menuItems={menuItems} teaId={3} onClick={setItemOpen} />
        </section>

        <aside className="cashier-panel">
          <div className="order-summary">
            <h3>Current Order</h3>
            <div className="summary-meta">Items: <strong>{orderItems.length}</strong></div>
            <div className="summary-list">
              {orderItems.length === 0 ? (
                <div className="summary-empty">No items yet...</div>
              ) : (
                orderItems.slice(0, 6).map((oi, idx) => (
                  <div key={idx} className="summary-item-detailed">
                    <div className="summary-item-header">
                      <strong>{oi.menuItem?.name || oi.name || 'Item'}</strong>
                      <span className="summary-price">${Number(oi.totalPrice).toFixed(2)}</span>
                    </div>
                    <div className="summary-item-details">
                      <small>Size: {oi.size} | Ice: {oi.ice}% | Sweetness: {oi.sugar}%</small>
                      {oi.toppings && oi.toppings.length > 0 && (
                        <small>Toppings: {oi.toppings.map(t => t.name).join(', ')}</small>
                      )}
                      {oi.notes && <small>Notes: {oi.notes}</small>}
                    </div>
                  </div>
                ))
              )}
            </div>
            {orderItems.length > 0 && <div className="summary-total">Total: <strong>${Number(orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)).toFixed(2)}</strong></div>}
            <div className="panel-actions">
              <button 
                className="panel-button" 
                onClick={() => setItemListOpen(true)} 
                disabled={orderItems.length === 0}>
                Edit Order
              </button>
              {orderItems.length === 0 ? (
                <button disabled className="disabled-link">Checkout</button>
              ) : (
                <Link 
                  to="/customerCheckout" 
                  state={{ order: order, orderItems: orderItems, customerName: customerName }}
                  className="checkout-button">
                  Checkout ${Number(orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)).toFixed(2)}
                </Link>
              )}
            </div>
          </div>
        </aside>
      </main>

      {//open item customization pane if an item has been clicked, passing order information
      }
      {(itemOpen || itemListOpen) && <Blur />}
      {itemOpen && <ItemCustomization 
          item={editingExistingItem ? itemOpen : itemOpen} 
          orderId={order.orderId} 
          orderItemId={editingExistingItem ? editingExistingItem.id : nextOrderItemId} 
          onExit={(v) => { setItemOpen(false); setEditingExistingItem(null); }} 
          onSuccess={(newItem) => {
            if (editingExistingItem) {
              // replace existing item
              setOrderItems(prev => prev.map(oi => oi.id === newItem.id ? newItem : oi));
              setEditingExistingItem(null);
            } else {
              setOrderItems(prev => [...prev, newItem]);
              setNextOrderItemId(prev => prev + 1);
            }
            setItemOpen(false);
          }}
          existingItem={editingExistingItem}
      />}

      {//open edit order view if the edit order button is clicked
      }
      {itemListOpen && <OrderItemList 
        orderItems={orderItems} 
        onExit={setItemListOpen}
        setOrderItems={setOrderItems}
        onRequestEdit={(orderItem) => { setItemListOpen(false); setEditingExistingItem(orderItem); setItemOpen(orderItem.menuItem); }}
      />}    
    </div>
  );
}
