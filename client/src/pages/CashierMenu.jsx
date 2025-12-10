/**
 * This file creates the menu view for cashiers.
 *
 * Author: Henry Hoover, Suhas Guddeti, Jack Lao
 */

import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getMenuItems } from "../services/menuService";
import { getNextOrderId, getNextOrderItemId } from "../services/orderService";
import "../styles/menu.css";
import "../styles/homepage.css";
import ItemCustomization from "../components/ItemCustomization";
import TeaSeriesGrid from "../components/TeaSeriesGrid";
import OrderItemList from "../components/OrderItemList";
import Blur from "../components/Blur";

export default function CashierMenu() {
  const location = useLocation();

  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemListOpen, setItemListOpen] = useState(false);
  const [editingExistingItem, setEditingExistingItem] = useState(null);
  const [order, setOrder] = useState({
    orderId: location.state?.orderId || -1,
    employeeId: location.state?.employeeId || -1,
    customerId: location.state?.customerId || -1,
  });

  const [orderItems, setOrderItems] = useState(
    (location.state?.orderItems ?? []).map((oi) => ({
      ...oi,
      quantity: oi.quantity ?? 1,
    }))
  );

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
      setOrder((prev) => ({
        ...prev,
        orderId: id.nextId,
      }));
    }
    loadOrderId();
  }, []);

  //update edit order and checkout buttons when order items change
  useEffect(() => {}, [orderItems]);

  return (
    <div className="hp-root">
      <header className="hp-header" style={{ marginBottom: "1rem" }}>
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea — Cashier</div>
        </div>
        {/* 
        <nav className="hp-nav">
          <Link to="/" className="hp-nav-link">Home</Link>
        </nav>
        */}
      </header>

      <main className="cashier-layout">
        <section className="cashier-menu">
          <h2 className="series series-black">Black Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={1}
            onClick={setItemOpen}
            style=" cashier"
          />

          <h2 className="series series-green">Green Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={2}
            onClick={setItemOpen}
            style=" cashier"
          />

          <h2 className="series series-oolong">Oolong Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={3}
            onClick={setItemOpen}
            style=" cashier"
          />
        </section>

        <aside className="cashier-panel">
          <div className="order-summary">
            <h3>Current Order</h3>
            <div className="summary-meta">
              Items:{" "}
              <strong>
                {orderItems.reduce((sum, oi) => sum + (oi.quantity ?? 1), 0)}
              </strong>
            </div>
            <div className="summary-list">
              {orderItems.length === 0 ? (
                <div className="summary-empty">
                  No items yet. Add items from the menu.
                </div>
              ) : (
                orderItems.slice(0, 6).map((oi, idx) => (
                  <div key={idx} className="summary-item-detailed">
                    <div className="summary-item-header">
                      <strong>{oi.menuItem?.name || oi.name || "Item"}</strong>
                      <span
                        style={{
                          marginLeft: "0.5rem",
                          fontSize: "0.9rem",
                          color: "#666",
                        }}
                      >
                        Qty: {oi.quantity ?? 1}
                      </span>
                      <span className="summary-price">
                        ${Number(oi.totalPrice * (oi.quantity ?? 1)).toFixed(2)}
                      </span>
                    </div>
                    <div className="summary-item-details">
                      <small>
                        Size: {oi.size} | Ice: {oi.ice}% | Sweetness: {oi.sugar}
                        %
                      </small>
                      {oi.toppings && oi.toppings.length > 0 && (
                        <small>
                          Toppings: {oi.toppings.map((t) => t.name).join(", ")}
                        </small>
                      )}
                      {oi.notes && <small>Notes: {oi.notes}</small>}
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="summary-total">
              Total:{" "}
              <strong>
                $
                {Number(
                  orderItems.reduce(
                    (sum, oi) => sum + oi.totalPrice * (oi.quantity ?? 1),
                    0
                  )
                ).toFixed(2)}
              </strong>
            </div>

            <div className="panel-actions">
              <button
                className="panel-button"
                onClick={() => setItemListOpen(true)}
                disabled={orderItems.length === 0}
              >
                Edit Order
              </button>

              {orderItems.length === 0 ? (
                <button
                  disabled
                  className="disabled-link"
                  style={{ width: "100%", marginTop: "0.75rem" }}
                >
                  Checkout
                </button>
              ) : (
                <Link
                  to="/cashierCheckout"
                  state={{ order: order, orderItems: orderItems }}
                  className="checkout-button"
                  style={{ width: "100%", marginTop: "0.75rem" }}
                >
                  Checkout $
                  {Number(
                    orderItems.reduce((sum, oi) => {
                      return sum + oi.totalPrice * (oi.quantity ?? 1);
                    }, 0)
                  ).toFixed(2)}
                </Link>
              )}
            </div>
          </div>
        </aside>
      </main>

      {(itemOpen || itemListOpen) && <Blur />}
      {itemOpen && (
        <ItemCustomization
          item={editingExistingItem ? itemOpen : itemOpen}
          orderId={order.orderId}
          orderItemId={
            editingExistingItem ? editingExistingItem.id : nextOrderItemId
          }
          onExit={(v) => {
            setItemOpen(false);
            setEditingExistingItem(null);
          }}
          onSuccess={(newItem) => {
            if (editingExistingItem) {
              setOrderItems((prev) =>
                prev.map((oi) => (oi.id === newItem.id ? newItem : oi))
              );
              setEditingExistingItem(null);
            } else {
              setOrderItems((prev) => [...prev, newItem]);
              setNextOrderItemId((prev) => prev + 1);
            }
            setItemOpen(false);
          }}
          existingItem={editingExistingItem}
        />
      )}

      {itemListOpen && (
        <OrderItemList
          orderItems={orderItems}
          onExit={setItemListOpen}
          setOrderItems={setOrderItems}
          onRequestEdit={(orderItem) => {
            setItemListOpen(false);
            setEditingExistingItem(orderItem);
            setItemOpen(orderItem.menuItem);
          }}
        />
      )}
    </div>
  );
}
