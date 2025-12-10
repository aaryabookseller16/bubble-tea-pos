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

    document.body.classList.add('hide-widgets');
    return () => document.body.classList.remove('hide-widgets');
  }, []);

  //update edit order and checkout buttons when order items change
  useEffect(() => {}, [orderItems]);

  return (
    <div className="hp-root">
      <header className="hp-header" style={{ marginBottom: "0rem" }}>
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea — Cashier</div>
        </div>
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
          <div className="order-summary cashier">
            <h3>Current Order</h3>
            <div className="summary-meta">
              Items:{" "}
              <strong>
                {orderItems.reduce((sum, oi) => sum + (oi.quantity ?? 1), 0)}
              </strong>
            </div>
            

            <div className="panel-actions cashier">
              <button
                className="panel-button cashier"
                onClick={() => setItemListOpen(true)}
                disabled={orderItems.length === 0}
              >
                View/Edit Order
              </button>

              {orderItems.length === 0 ? (
                <button
                  disabled
                  className="disabled-link"
                  style={{ width: "100%"}}
                >
                  Checkout
                </button>
              ) : (
                <Link
                  to="/cashierCheckout"
                  state={{ order: order, orderItems: orderItems }}
                  className="checkout-button"
                  style={{ width: "100%"}}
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
          style="cashier"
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
