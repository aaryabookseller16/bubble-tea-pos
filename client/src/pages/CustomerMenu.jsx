

import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getMenuItems } from "../services/menuService";
import { getNextOrderId } from "../services/orderService";
import "../styles/menu.css";
import "../styles/homepage.css";
import ItemCustomization from "../components/ItemCustomization";
import TeaSeriesGrid from "../components/TeaSeriesGrid";
import OrderItemList from "../components/OrderItemList";
import Blur from "../components/Blur";

export default function CustomerMenu() {
  const location = useLocation();
  const navigate = useNavigate();

  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemListOpen, setItemListOpen] = useState(false);
  const [editingExistingItem, setEditingExistingItem] = useState(null);

  const [pointsToUse, setPointsToUse] = useState(0);

  // obtain information from location if returning from checkout page
  // also from proceeding from start page
  const [order, setOrder] = useState({
    orderId: location.state?.orderId ?? -1,
    employeeId:
      location.state?.employeeId ?? location.state?.order?.employeeId ?? -1,
    customerId:
      location.state?.customer?.id ?? location.state?.order?.customerId ?? 1,
  });
  const [orderItems, setOrderItems] = useState(
    location.state?.orderItems ?? []
  );
  const [nextOrderItemId, setNextOrderItemId] = useState(0);
  const customer = location.state?.customer;

  const teaSeries = ["black tea", "green tea", "oolong tea", "something sweet"];

  const [tempMax, setTempMax] = useState(null);
  const [tempMin, setTempMin] = useState(null);
  const [description, setDescription] = useState("");
  const [weatherError, setWeatherError] = useState("");

  const getWeather = async () => {
    const url =
      "https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/College Station/today?unitGroup=us&key=WR9D7J8XNUJC8R4EREPA8JPAM&contentType=json&include=days";

    try {
      setWeatherError("");
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error("Network response was not ok " + response.statusText);
      }
      const weatherData = await response.json();
      const todayWeather = weatherData.days?.[0];
      if (!todayWeather) {
        throw new Error("No weather data for today");
      }
      setTempMax(todayWeather.tempmax);
      setTempMin(todayWeather.tempmin);
      setDescription(todayWeather.description || "");
    } catch (error) {
      console.error("Fetch error: ", error);
      setWeatherError("Unable to load weather right now.");
    }
  };

  // load full menu and orderId once on mount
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

  // pick a suggestion once per render
  const suggestion =
    teaSeries[Math.floor(Math.random() * teaSeries.length)];

  return (
    <div className="hp-root">
      {/* Weather widget with animation-friendly structure */}
      <div className="hp-weather-widget customer">
        <div className="hp-weather-glow" />
        <div className="hp-weather-inner">
          {tempMax !== null && tempMin !== null ? (
            <>
              <div className="hp-weather-header">
                <div className="hp-weather-label">Today in College Station</div>
                <div className="hp-weather-temps">
                  <span className="hp-weather-temp-high">
                    High {tempMax}°F
                  </span>
                  <span className="hp-weather-temp-low">
                    Low {tempMin}°F
                  </span>
                </div>
              </div>

              <div className="hp-weather-body">
                {description && (
                  <div className="hp-weather-description">
                    {description}
                  </div>
                )}
                <div className="hp-weather-mood">
                  It&apos;s a good day for a cup of{" "}
                  <span className="hp-weather-highlight">{suggestion}</span>.
                </div>
              </div>
            </>
          ) : weatherError ? (
            <div className="hp-weather-error">
              {weatherError}
            </div>
          ) : (
            <div className="hp-weather-loading">
              <div className="hp-weather-skeleton-line" />
              <div className="hp-weather-skeleton-line thin" />
              <div className="hp-weather-skeleton-pill" />
            </div>
          )}
        </div>
      </div>

      <header className="hp-header" style={{ marginBottom: "1rem" }}>
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea</div>
        </div>
        <h1 className="hp-greeting">Hello, {customer?.name ?? 'Customer'}!</h1>
        <nav className="hp-nav">
          {/* Placeholder for future nav items, originally for link to go back home */}
        </nav>
      </header>

      <main className="cashier-layout">
        <section className="cashier-menu">
          <h2 className="series series-black">Black Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={1}
            onClick={setItemOpen}
          />

          <h2 className="series series-green">Green Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={2}
            onClick={setItemOpen}
          />

          <h2 className="series series-oolong">Oolong Tea Series</h2>
          <TeaSeriesGrid
            menuItems={menuItems}
            teaId={3}
            onClick={setItemOpen}
          />
        </section>

        <aside className="cashier-panel">
          <div className="order-summary">
            <h3>Current Order</h3>
            <div className="summary-meta">
              Items: <strong>{orderItems.length}</strong>
            </div>
            <div className="summary-list">
              {orderItems.length === 0 ? (
                <div className="summary-empty">No items yet...</div>
              ) : (
                orderItems.slice(0, 6).map((oi, idx) => (
                  <div key={idx} className="summary-item-detailed">
                    <div className="summary-item-header">
                      <strong>{oi.menuItem?.name || oi.name || "Item"}</strong>
                      <span className="summary-price">
                        ${Number(oi.totalPrice).toFixed(2)}
                      </span>
                    </div>
                    <div className="summary-item-details">
                      <small>
                        Size: {oi.size} | Ice: {oi.ice}% | Sweetness:{" "}
                        {oi.sugar}%
                      </small>
                      {oi.toppings && oi.toppings.length > 0 && (
                        <small>
                          Toppings:{" "}
                          {oi.toppings.map((t) => t.name).join(", ")}
                        </small>
                      )}
                      {oi.notes && <small>Notes: {oi.notes}</small>}
                    </div>
                  </div>
                ))
              )}
            </div>
            {orderItems.length > 0 && (
              <div className="summary-total">
                Total:{" "}
                <strong>
                  $
                  {Number(
                    orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)
                  ).toFixed(2)}
                </strong>
              </div>
            )}
            <div className="panel-actions">
              <button
                className="panel-button"
                onClick={() => setItemListOpen(true)}
                disabled={orderItems.length === 0}
              >
                Edit Order
              </button>
            </div>
          </div>

          {/* Points Discount Panel */}
          {customer?.points >= 0 && (
            <div
              className="points-panel"
              style={{
                marginTop: "1.5rem",
                padding: "1rem",
                backgroundColor: "#f9f9f9",
                borderRadius: "8px",
                border: "1px solid #e0e0e0",
              }}
            >
              <h3 style={{ marginTop: 0, marginBottom: "0.5rem", color: '#1f1f1f' }}>
                Reward Points
              </h3>
              <p style={{ margin: "0 0 1rem 0", fontSize: "14px", color: '#1f1f1f' }}>
                You have <strong>{customer?.points}</strong> points
              </p>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontSize: "14px",
                  color: '#1f1f1f',
                }}
              >
                How many points do you want to use for discount?
              </label>
              <input
                type="number"
                min="0"
                max={Math.min(customer?.points, Math.floor(Number(orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)).toFixed(2) * 10))}
                value={pointsToUse}
                onChange={(e) => {
                  const maxAllowable = Math.min(customer?.points, Math.floor(Number(orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)).toFixed(2) * 10));
                  const val = Math.max(
                    0,
                    Math.min(maxAllowable, parseInt(e.target.value) || 0)
                  );
                  setPointsToUse(val);
                }}
                style={{
                  width: "100%",
                  padding: "8px",
                  fontSize: "14px",
                  border: "1px solid #ccc",
                  borderRadius: "4px",
                  boxSizing: "border-box",
                  marginBottom: "0.5rem",
                }}
              />
              <small style={{ display: "block", color: "#666" }}>
                Discount: ${(pointsToUse * 0.1).toFixed(1)} (1 point = $0.1)
              </small>
            </div>
          )}

          <div className="panel-actions" style={{ marginTop: "1rem" }}>
            {orderItems.length === 0 ? (
              <button disabled className="disabled-link">
                Checkout
              </button>
            ) : (
              <Link
                to="/customerCheckout"
                state={{
                  order: order,
                  orderItems: orderItems,
                  customerName: customer?.name,
                  customerID: order.customerId,
                  pointsToUse: pointsToUse,
                  pointsAvailable: customer?.points ?? 0,
                  discountAmount: pointsToUse * 0.1,
                }}
                className="checkout-button"
              >
                Checkout $
                {Number(
                  orderItems.reduce((sum, oi) => sum + oi.totalPrice, 0)
                ).toFixed(2)}
              </Link>
            )}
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
          onExit={() => {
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