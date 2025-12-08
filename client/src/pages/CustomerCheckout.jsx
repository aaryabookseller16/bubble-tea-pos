import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { sendOrder, sendFeedback } from "../services/orderService";
import { updateCustomerPoints } from "../services/orderService";
import Blur from "../components/Blur";
import FeedbackForm from "../components/FeedbackForm";
import "../styles/checkout.css";

export default function CustomerCheckout() {
  const location = useLocation();
  const order = location.state.order;
  const originalOrderItems = location.state.orderItems;

  // Helper function to expand orderItems by quantity
  const expandOrderItemsByQuantity = (items) => {
    const expandedItems = [];
    items.forEach((item) => {
      const quantity = item.quantity ?? 1;
      for (let i = 0; i < quantity; i++) {
        expandedItems.push({
          ...item,
          quantity: 1, // reset quantity to 1 for each individual item
        });
      }
    });
    return expandedItems;
  };

  // Use expanded items only for backend, original for display
  const expandedOrderItems = expandOrderItemsByQuantity(originalOrderItems);
  const customerName = location.state.customerName;
  const customerID = location.state.customerID;

  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(
    location.state.discountAmount || 0
  );
  const [pointsAvailable, setPointsAvailable] = useState(
    location.state.pointsAvailable || 0
  );

  const calcSubTotal = () =>
    originalOrderItems.reduce(
      (sum, item) => sum + Number(item.totalPrice) * (item.quantity ?? 1),
      0
    );

  const subtotal = calcSubTotal();
  const finalTotal = subtotal - Number(discountAmount);

  const handleCheckout = async () => {
    console.log("Place order", { order, orderItems: expandedOrderItems });
    //modify to reflect send order status, include success/failure behavior.
    sendOrder({ order, orderItems: expandedOrderItems });

    if (customerID > 1) {
      await updateCustomerPoints(
        customerID,
        pointsAvailable -
          Math.round(discountAmount / 0.1) +
          Math.floor(finalTotal)
      );
    }

    alert("Order placed successfully! Thank you.");
    setFeedbackOpen(true);
  };

  return (
    <div className="checkout-container">
      <div className="checkout-header">
        <h2>Order Details</h2>
        <p>
          <strong>Order ID:</strong> {order.orderId ?? order.id ?? "—"}
        </p>
      </div>

      {expandedOrderItems.length === 0 ? (
        <p style={{ textAlign: "center", fontSize: "1.1rem" }}>
          No items in order.
        </p>
      ) : (
        <>
          <ul className="order-items-list">
            {originalOrderItems.map((it, idx) => (
              <li key={idx} className="checkout-item">
                <img
                  src={`/drink${it.menuItem?.id ?? it.id ?? 0}.png`}
                  onError={(e) => {
                    e.target.src = "/drink0.png";
                  }}
                  alt={it.menuItem?.name ?? it.name ?? "Item"}
                  className="checkout-item-image"
                  style={{
                    width: 64,
                    height: 64,
                    objectFit: "contain",
                    marginRight: "0.75rem",
                  }}
                />
                <div className="checkout-item-name">{it.menuItem.name}</div>
                <div className="checkout-item-details">
                  <span>
                    {Number(it.quantity ?? 1)} × $
                    {Number(it.menuItem.price).toFixed(2)}
                  </span>
                  <span>=</span>
                  <span>
                    $
                    {(
                      Number(it.menuItem.price) * Number(it.quantity ?? 1)
                    ).toFixed(2)}
                  </span>
                  {it.size && <span>• Size: {it.size}</span>}
                  {it.sugar !== undefined && <span>• Sugar: {it.sugar}</span>}
                  {it.ice !== undefined && <span>• Ice: {it.ice}</span>}
                  {it.notes && <span>• Notes: {it.notes}</span>}
                  {it.style && <span>• Style: {it.style}</span>}
                  {Array.isArray(it.toppings) && it.toppings.length > 0 && (
                    <span>
                      • Extras:{" "}
                      {it.toppings
                        .map((t) => {
                          const name =
                            typeof t === "string" ? t : t?.name ?? "";
                          const price =
                            typeof t === "object" && t?.price != null
                              ? ` ($${Number(t.price).toFixed(2)})`
                              : "";
                          return name + price;
                        })
                        .filter(Boolean)
                        .join(", ")}
                  {it.quantity && it.quantity > 1 && (
                    <span>• Quantity: {it.quantity}</span>
                  )}
                    </span>
                  )}
                </div>
                <div className="checkout-item-price">
                  Total: $
                  {Number(it.totalPrice * (it.quantity ?? 1)).toFixed(2)}
                </div>
              </li>
            ))}
          </ul>

          <div className="checkout-total-section">
            <p className="checkout-total-label">Order Sub-total</p>
            <p className="checkout-total-amount">${subtotal.toFixed(2)}</p>

            <p className="checkout-total-label">Discount</p>
            <p className="checkout-total-amount">
              -${Number(discountAmount).toFixed(2)}
            </p>

            <p className="checkout-total-label">Order Total</p>
            <p className="checkout-total-amount final">
              ${finalTotal.toFixed(2)}
            </p>
          </div>
        </>
      )}

      <div className="checkout-actions">
        <Link
          to="/customerMenu"
          state={{ order, orderItems: originalOrderItems, customerName }}
          className="back-link"
        >
          Back To Menu
        </Link>
        <button onClick={handleCheckout} className="place-order-btn">
          Place Order
        </button>
      </div>

      {feedbackOpen && <Blur />}
      {feedbackOpen && <FeedbackForm />}
    </div>
  );
}
