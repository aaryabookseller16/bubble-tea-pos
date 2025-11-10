import {useState} from 'react'
import {Link, useLocation} from 'react-router-dom';

export default function CustomerCheckout() {
    const location = useLocation();
    
    const order = location.state.order;
    const orderItems = location.state.orderItems;
    
    const handleBackToOrder = () => {
        
    }
    const calcTotal = () => {
        return orderItems.reduce((sum, item) => {
            const price = Number(item.price);
            const qty = Number(item.quantity);
            return sum + price * qty;
        }, 0);
    };

    const handleCheckout = () => {
        // placeholder: integrate with backend or navigate to confirmation
        console.log('Place order', { order, orderItems });
        alert('Order placed (simulated). Check console for details.');
    };

    return (
        <>
            <h2>Order Details</h2>
            <p><strong>Order ID:</strong> {order.orderId}</p>

            {orderItems.length === 0 ? ( <p>No items in order.</p>) : (
            <div>
                <ul>
                    {orderItems.map((it, idx) => {
                        const name = it.name;
                        const qty = Number(it.quantity);
                        const price = Number(it.price);
                        const subtotal = (price * qty).toFixed(2);
                        const size = it.size;
                        const sugar = it.sugar;
                        const ice = it.ice;
                        const extras =[];
                        return (
                                <li key={idx} style={{ marginBottom: 10 }}>
                                    <div><strong>{name}</strong> — {qty} × ${price.toFixed(2)} = ${subtotal}</div>
                                    <div style={{ fontSize: 13, color: '#ffffffff', marginLeft: 8 }}>
                                        {size && <span>Size: {size} • </span>}
                                        {sugar && <span>Sugar: {sugar} • </span>}
                                        {ice && <span>Ice: {ice} • </span>}
                                        {Array.isArray(extras) && extras.length > 0 && <span>Extras: {extras.join(', ')}</span>}
                                    </div>
                                </li>
                            );
                        })}
                    </ul>

                    <p><strong>Total:</strong> ${calcTotal().toFixed(2)}</p>
                </div>
            )}

            <div style={{ marginTop: 16 }}>
                <Link to="/customerMenu" state={{ order, orderItems }} style={{ marginRight: 12 }}>
                    Back To Order
                </Link>

                <button onClick={handleCheckout}>
                    Place Order
                </button>
            </div>
        </>
    );
}

