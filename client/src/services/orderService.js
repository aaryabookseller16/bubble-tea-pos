const API_URL = import.meta.env.VITE_API_URL;

export async function getNextOrderId() {
    const res = await fetch(`${API_URL}/api/orders/id`);
    if (!res.ok) throw new Error('Failed to fetch next order ID');
    return await res.json();
}
  
export async function getNextOrderItemId() {
    const res = await fetch(`${API_URL}/api/orderItems/itemId`);
    if (!res.ok) throw new Error('Failed to fetch next order item ID');
    return await res.json();
}


  