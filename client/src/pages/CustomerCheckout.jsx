import {useState} from 'react'
import {Link, useLocation} from 'react-router-dom';

export default function CustomerCheckout() {
    const location = useLocation();
    
    const order = location.state.order;
    const orderItems = location.state.orderItems;
    
    const handleBackToOrder = () => {
        
    }
    const handleCheckout = () => {
    }

    return (
        <>
        <Link to="/customerMenu" state={{order: order, orderItems: orderItems}}>
            Back To Order 
        </Link>
        <button onClick={handleCheckout}>
            Checkout
        </button>
        <p>watup</p>
        </>
    );
}

