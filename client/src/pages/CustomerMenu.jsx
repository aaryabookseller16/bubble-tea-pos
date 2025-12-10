import { use, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getMenuItems } from "../services/menuService";
import { getNextOrderId } from "../services/orderService";
import "../styles/menu.css";
import "../styles/homepage.css";
import ItemCustomization from "../components/ItemCustomization";
import TeaSeriesGrid from "../components/TeaSeriesGrid";
import OrderItemList from "../components/OrderItemList";
import Blur from "../components/Blur";
import { getCustomerPoints } from "../services/orderService";

export default function CustomerMenu() {
  const location = useLocation();
  const navigate = useNavigate();

  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemListOpen, setItemListOpen] = useState(false);
  const [editingExistingItem, setEditingExistingItem] = useState(null);

  const [pointsToUse, setPointsToUse] = useState("");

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
    (location.state?.orderItems ?? []).map((oi) => ({
      ...oi,
      quantity: oi.quantity ?? 1,
    }))
  );

  const [nextOrderItemId, setNextOrderItemId] = useState(0);
  const customer = location.state?.customer;

  const [customerPoints, setCustomerPoints] = useState(0);

  // load full menu, orderId, and customerPoints once on mount
  useEffect(() => {
    async function loadMenu() {
      const items = await getMenuItems();
      setMenuItems(items);
    }

    async function loadOrderId() {
      const id = await getNextOrderId();
      setOrder((prev) => ({
        ...prev,
        orderId: id.nextId,
      }));
    }

    async function loadCustomerPoints() {
      try {
        const res = await getCustomerPoints(order.customerId);
        const pts = Number(res.points ?? 0);
        console.log("Fetched customer points:", pts);
        setCustomerPoints(pts);
      } catch (err) {
        console.error("Failed to load customer points:", err);
        setCustomerPoints(0);
      }
    }

    loadMenu();
    loadOrderId();

    if (order.customerId > 1) {
      loadCustomerPoints();
      setPointsToUse(location.state?.pointsToUse?.toString());
    }
    else {
      setCustomerPoints(-1);
    }
  }, [location.key, order.customerId]);

  //for customers inputting rewards points, clamp between 0 and points or dollar total
  const handlePointsChange = (newPoints) => {
    const maxAllowable = Math.min(
      customerPoints,
      Math.floor(
        Number(
          orderItems.reduce((sum, oi) => sum + (oi.totalPrice || 0) * (oi.quantity ?? 1), 0)
        ).toFixed(2) * 10
      )
    );
    
    const clampedPoints = Math.max(0, Math.min(maxAllowable, newPoints || 0));
    setPointsToUse(clampedPoints.toString());
  };

  return (
    <div className="hp-root">
      <header className="hp-header" style={{ marginBottom: "1rem" }}>
        <div className="hp-brand">
          <div className="hp-logo">T21</div>
          <div className="hp-title">Team 21 Tea</div>
        </div>
        <h1 className="hp-greeting">Hello, {customer?.name ?? "Customer"}!</h1>
        <nav className="hp-nav">
          {/* Placeholder for future nav items, originally for link to go back home */}
        </nav>
      </header>

      <main className="customer-layout">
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

        <aside className="customer-panel">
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
                <div className="summary-empty">No items yet...</div>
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
            {orderItems.length > 0 && (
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
          {customerPoints >= 0 && (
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
              <h3
                style={{
                  marginTop: 0,
                  marginBottom: "0.5rem",
                  color: "#1f1f1f",
                }}
              >
                Reward Points
              </h3>
              <p
                style={{
                  margin: "0 0 1rem 0",
                  fontSize: "14px",
                  color: "#1f1f1f",
                }}
              >
                You have <strong>{customerPoints}</strong> points
              </p>
              <label
                style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  fontSize: "14px",
                  color: "#1f1f1f",
                }}
              >
                How many points do you want to use for discount?
              </label>
              <div className="quantity-wrapper">
                <button 
                  className="qty-btn" 
                  onClick={() => handlePointsChange((Number(pointsToUse) || 0) - 1)}
                >
                  -
                </button>
                <input
                  disabled={orderItems.length === 0}
                  placeholder="0"
                  min="0"
                  max={Math.min(
                    customerPoints,
                    Math.floor(
                      Number(
                        orderItems.reduce(
                          (sum, oi) => sum + oi.totalPrice * (oi.quantity ?? 1),
                          0
                        )
                      ).toFixed(2) * 10
                    )
                  )}
                  value={pointsToUse}
                  onChange={(e) => {
                    const raw = e.target.value;

                    if (raw === "") return setPointsToUse("");

                    const maxAllowable = Math.min(
                      customerPoints,
                      Math.floor(
                        Number(
                          orderItems.reduce(
                            (sum, oi) => sum + oi.totalPrice * (oi.quantity ?? 1),
                            0
                          )
                        ).toFixed(2) * 10
                      )
                    );
                    const val = Math.max(
                      0,
                      Math.min(maxAllowable, parseInt(e.target.value) || 0)
                    );
                    setPointsToUse(val.toString());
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
                  aria-label="Points To Use"
                />
                <button 
                  className="qty-btn" 
                  onClick={() => handlePointsChange((Number(pointsToUse) || 0) + 1)}
                >
                  +
                </button>
              </div>
              <small style={{ display: "block", color: "#666" }}>
                Discount: ${((Number(pointsToUse) || 0) * 0.1).toFixed(1)} (1 point = $0.1)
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
                  customer: customer,
                  pointsToUse: Math.min(Number(pointsToUse), 
                    Math.floor(Number(orderItems.reduce((sum, oi) => sum + oi.totalPrice * (oi.quantity ?? 1),0)))),
                  pointsAvailable: customerPoints ?? 0,
                  discountAmount: pointsToUse * 0.1,
                }}
                className="checkout-button"
              >
                Checkout $
                {(
                  Number(
                    orderItems.reduce(
                      (sum, oi) => sum + oi.totalPrice * (oi.quantity ?? 1),
                      0
                    )
                  ).toFixed(2) - ((Number(pointsToUse) || 0) * 0.1).toFixed(2)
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
            const normalizedItem = {
              ...newItem,
              quantity: newItem.quantity ?? 1,
            };

            if (editingExistingItem) {
              setOrderItems((prev) =>
                prev.map((oi) =>
                  oi.id === normalizedItem.id ? normalizedItem : oi
                )
              );
              setEditingExistingItem(null);
            } else {
              setOrderItems((prev) => [...prev, normalizedItem]);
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
