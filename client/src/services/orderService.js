/*
This file provides services primarily related to ordering.
It fetches information from endpoints defined in /server.

Author: Henry Hoover
*/

const API_URL = import.meta.env.VITE_API_URL;

//returns next available order id
export async function getNextOrderId() {
    const res = await fetch(`${API_URL}/api/orders/id`);
    if (!res.ok) throw new Error('Failed to fetch next order ID');
    return await res.json();
}
  
//returns next available order item id
export async function getNextOrderItemId() {
    const res = await fetch(`${API_URL}/api/orderItems/itemId`);
    if (!res.ok) throw new Error('Failed to fetch next order item ID');
    return await res.json();
}

//TODO: sends an order and its items to the database, updates inventory quantities
export async function sendOrder({order, orderItems}) {
    /*
    const postData = {
        order: order,
        orderItems: orderItems
    };

    const res = await fetch(`${API_URL}/api/orders/checkout`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify(postData)
    });
    if (!res.ok) throw new Error('Failed to place order.');

    */
}