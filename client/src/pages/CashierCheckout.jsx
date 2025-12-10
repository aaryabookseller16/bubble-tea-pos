import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { sendOrder } from "../services/orderService";
import { findCustomer, registerCustomer } from "../services/customerService";
import Blur from "../components/Blur";
import Numpad from "../components/Numpad";
import TextField from "../components/TextField";

export default function CashierCheckout() {
  const location = useLocation();
  const navigate = useNavigate();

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

  //customer phone number (for rewards)
  const [phoneNumber, setPhoneNumber] = useState("");
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState(false);
  const [customerName, setCustomerName] = useState("Customer");

  const calcTotal = () =>
    originalOrderItems.reduce(
      (sum, item) => sum + Number(item.totalPrice) * (item.quantity ?? 1),
      0
    );

  const handleCheckout = async () => {
    console.log("Place order", { order, orderItems: expandedOrderItems });
    //modify to reflect send order status, include success/failure behavior.
    if (!order.customerId || order.customerId < 1) {
      order.customerId = 1;  // Guest customer
    }

    await sendOrder({ order, orderItems: expandedOrderItems });
    alert("Order placed successfully.");
    navigate("/cashierMenu");
  };

  //helper functions for rewards functionality
  const handleKeypadPress = (btn) => {
    setPhoneNumber((prev) => prev + btn);
  };

  const handleKeypadDelete = () => {
    setPhoneNumber((prev) => prev.slice(0, -1));
  };

  const handleTextChange = (newText) => {
    setCustomerName(newText);
  };

  const handleRewards = async () => {
    const customer = await findCustomer({ phoneNumber });

    //existing customer, display available rewards and information
    if (customer.id !== -1) {
      //TODO
      console.log("Found customer");
      setRewardsOpen(false);
    }
    //new customer, prompt cashier to register them
    else {
      setNewCustomer(true);
    }
  };

  //register customer once cashier inputs name
  const handleRegister = async () => {
    const customer = await registerCustomer({ name, phoneNumber });
    order.customerId = customer.id;

    setNewCustomer(false);
    setRewardsOpen(false);
  };

  return (
    <>
      <h2>Order Details</h2>
      <p>
        <strong>Order ID:</strong> {order.orderId ?? order.id ?? "—"}
      </p>

      {expandedOrderItems.length === 0 ? (
        <p>No items in order.</p>
      ) : (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <ul
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              width: "100%",
              maxWidth: 540,
            }}
          >
            {originalOrderItems.map((it, idx) => (
              <li key={idx} style={{ marginBottom: 10 }}>
                <div>
                  <strong>{it.menuItem.name}</strong>
                  <div style={{ fontSize: 13, color: "#666" }}>
                    ${Number(it.totalPrice * (it.quantity ?? 1)).toFixed(2)}
                  </div>
                </div>
                <div style={{ fontSize: 13, color: "#444", marginLeft: 8 }}>
                  {Number(it.quantity ?? 1)} × $
                  {Number(it.menuItem.price).toFixed(2)} = $
                  {(
                    Number(it.menuItem.price) * Number(it.quantity ?? 1)
                  ).toFixed(2)}
                  {it.size && <span> • Size: {it.size}</span>}
                  {it.sugar !== undefined && <span> • Sugar: {it.sugar}</span>}
                  {it.ice !== undefined && <span> • Ice: {it.ice}</span>}
                  {it.notes !== undefined && <span> • Notes: {it.notes}</span>}
                  {it.style !== undefined && <span> • Style: {it.style}</span>}
                  {it.quantity && it.quantity > 1 && (
                    <span> • Quantity: {it.quantity}</span>
                  )}
                  {<br />}
                  {Array.isArray(it.toppings) && it.toppings.length > 0 && (
                    <span>
                      {" "}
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
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <p>
            <strong>Total:</strong> ${calcTotal().toFixed(2)}
          </p>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Link
          to="/cashierMenu"
          state={{ order, orderItems: originalOrderItems }}
          style={{ marginRight: 12 }}
        >
          Back To Order
        </Link>

        <button onClick={handleCheckout}>Place Order</button>
      </div>

      {rewardsOpen && (
        <>
          <Numpad
            onInput={handleKeypadPress}
            onBackspace={handleKeypadDelete}
            onSubmit={handleRewards}
          />
          <p>Phone: {phoneNumber}</p>
        </>
      )}

      {newCustomer && (
        <>
          <Blur />
          <div className="name-container">
            <h3>Enter customer name.</h3>
            <TextField
              prompt="Leave blank to continue without name"
              onChange={handleTextChange}
              style="name-field"
            />
            <button onClick={handleRegister}>Submit</button>
          </div>
        </>
      )}
    </>
  );
}
