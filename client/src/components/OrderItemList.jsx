/**
 * Given a list of order items, displays them and provides functionality to
 * edit and delete drinks on the order.
 *
 * Author: Henry Hoover, Suhas Guddeti, Jack Lao
 */

import { useState } from "react";

// onRequestEdit(orderItem) should be provided by the parent to open the global ItemCustomization
export default function OrderItemList({
  orderItems,
  onExit,
  setOrderItems,
  onRequestEdit,
}) {
  //removes a drink from the list of order items
  const handleDeleteItem = (id) => {
    setOrderItems((prev) => prev.filter((item) => item.id != id));
  };

  return (
    <div className="order-item-list">
      <button className="list-back-button" onClick={() => onExit(false)}>
        Back to Order
      </button>
      <p>Your Order</p>

      {/*list of order items with all relevant customizations displayed
           each order item gets its own edit and delete button*/}
      <div className="order-items">
        {orderItems.map((orderItem) => {
          return (
            <div key={orderItem.id} className="order-item">
              <div>
                <b>{orderItem.menuItem.name}</b>
                <p>
                  <i> Size</i>: {orderItem.size} &nbsp;&nbsp; | &nbsp;&nbsp;
                  <i> Ice</i>: {orderItem.ice}% &nbsp;&nbsp; | &nbsp;&nbsp;
                  <i> Sweetness</i>: {orderItem.sugar}% &nbsp;&nbsp; |
                  &nbsp;&nbsp;
                  <i> Tea</i>: {orderItem.tea} &nbsp;&nbsp; | &nbsp;&nbsp;
                  <i> Style</i>: {orderItem.style} &nbsp;&nbsp; | &nbsp;&nbsp;
                  <i>Quantity</i>: {orderItem.quantity}
                </p>
                <p>{orderItem.toppings.map((t) => t.name).join(" | ")}</p>
                <p>
                  <i>Notes</i>: {orderItem.notes || ""}
                </p>
                ${Number(orderItem.totalPrice).toFixed(2)}
              </div>
              <button
                className="edit-item-button"
                onClick={() => {
                  if (onRequestEdit) {
                    onRequestEdit(orderItem);
                  }
                }}
              >
                Edit
              </button>
              <button
                className="delete-item-button"
                onClick={() => handleDeleteItem(orderItem.id)}
              >
                Delete
              </button>
            </div>
          );
        })}
      </div>

      {/* Editing is delegated to the parent via onRequestEdit to open the global ItemCustomization popup */}
    </div>
  );
}