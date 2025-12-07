/**
 * This file provides services primarily related to ordering.
 * It fetches information from endpoints defined in /server.
 * 
 * Author: Henry Hoover
 */

const API_URL = import.meta.env.VITE_API_URL;

//returns next available order id
export async function getNextOrderId() {
    const res = await fetch(`${API_URL}/api/order/id`);
    if (!res.ok) throw new Error('Failed to fetch next order ID');
    return await res.json();
}
  
//returns next available order item id
export async function getNextOrderItemId() {
    const res = await fetch(`${API_URL}/api/order/itemId`);
    if (!res.ok) throw new Error('Failed to fetch next order item ID');
    return await res.json();
}

//sends an order and its items to the database, updates inventory quantities
export async function sendOrder({order, orderItems}) {
    //orderId + orderItemIds are only calculated at the moment of checkout
    const nextOrderId = await getNextOrderId();
    const nextOrderItemId = await getNextOrderItemId();

    const postData = {
        order: order,
        orderItems: orderItems,
        orderId: nextOrderId.nextId,
        orderItemId: nextOrderItemId.nextId
    };

    const res = await fetch(`${API_URL}/api/order/checkout`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(postData)
    });
    if (!res.ok) throw new Error('Failed to place order.');
    return await res.json();
}

//sends feedback from the feedback form to the database
//contains a number rating 1-5 and user-inputted comments
export async function sendFeedback({rating, comments}) {
    const postData = {
         rating: rating,
         comments: comments
     };
 
     const res = await fetch(`${API_URL}/api/order/feedback`, {
         method: 'POST',
         headers: {
             'Content-Type': 'application/json',
             'Accept': 'application/json'
         },
         body: JSON.stringify(postData)
     });
     if (!res.ok) throw new Error('Failed to send feedback.');
     return await res.json();
}


// =============================
// Customer points
// =============================
export async function getCustomerPoints(customerId) {
  try {
    const res = await fetch(`${API_URL}/api/order/customerPoints`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ customerId })
    });
    if (!res.ok) {
      throw new Error("Failed to fetch customer points");
    }
    return await res.json();
  } catch (err) {
    console.error(err);
    return { points: 0 };
  }
}

export async function updateCustomerPoints(customerId, points) {
  try {
    console.log("Client fetching points service.");
    
    const res = await fetch(`${API_URL}/api/order/updateCustomerPoints`, {
        method: "POST",
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ customerId, points })
    });
    if (!res.ok) {
      throw new Error("Failed to update customer points");
    }
    return await res.json();
  } catch (err) {
    console.error(err);
    return { success: false };
  }
}