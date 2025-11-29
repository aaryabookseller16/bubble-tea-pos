import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { sendOrder, sendFeedback } from '../services/orderService'
import Blur from '../components/Blur'
import FeedbackForm from '../components/FeedbackForm'
import '../styles/checkout.css'

export default function CustomerCheckout() {
    const location = useLocation()
    const order = location.state.order;
    const orderItems = location.state.orderItems;

    const [rewardsOpen, setRewardsOpen] = useState(false);
    const [feedbackOpen, setFeedbackOpen] = useState(false);

    const calcTotal = () => orderItems.reduce((sum, item) =>
        sum + Number((item.totalPrice)) * 1, 0)

    const handleCheckout = () => {
        console.log('Place order', { order, orderItems })
        //TODO: Modify to reflect send order status, include success/failure behavior.
        sendOrder({order, orderItems});
        alert('Order placed (simulated). Check console for details.');
        setFeedbackOpen(true);
    }

    return (
        <>
            <h2>Order Details</h2>
            <p><strong>Order ID:</strong> {order.orderId ?? order.id ?? '—'}</p>

            {orderItems.length === 0 ? (
                <p>No items in order.</p>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, width: '100%', maxWidth: 540 }}>
                        {orderItems.map((it, idx) => (
                            <li key={idx} style={{ marginBottom: 10 }}>
                                <div>
                                    <strong>{it.menuItem.name}</strong>
                                    <div style={{ fontSize: 13, color: '#666' }}>
                                        ${Number(it.totalPrice).toFixed(2)}
                                    </div>
                                </div>
                                <div style={{ fontSize: 13, color: '#444', marginLeft: 8 }}>
                                    {Number(it.quantity ?? it.qty ?? 1)} × ${Number(it.menuItem.price).toFixed(2)} = ${(Number(it.menuItem.price) * Number(it.quantity ?? it.qty ?? 1)).toFixed(2)}
                                    {it.size && <span> • Size: {it.size}</span>}
                                    {it.sugar !== undefined && <span> • Sugar: {it.sugar}</span>}
                                    {it.ice !== undefined && <span> • Ice: {it.ice}</span>}
                                    {it.notes !== undefined && <span> • Notes: {it.notes}</span>}
                                    {<br/>}
                                    {Array.isArray(it.toppings) && it.toppings.length > 0 && <span> • Extras: {it.toppings.map(t => {
                                        const name = typeof t === 'string' ? t : t?.name ?? '';
                                        const price = typeof t === 'object' && t?.price != null ? ` ($${Number(t.price).toFixed(2)})` : '';
                                        return name + price;
                                        }).filter(Boolean).join(', ')}</span>}  
                                </div>
                            </li>
                        ))}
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

            <button className='rewards-button' onClick={() => setFeedbackOpen(true)}>TestFeedback</button>

            {feedbackOpen && <Blur />}
            {feedbackOpen && <FeedbackForm />}
        </>
    )
}