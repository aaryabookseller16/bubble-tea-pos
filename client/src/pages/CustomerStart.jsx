/**
 * Start page for customers at the beginning of any order.
 * Allows them to link, create, or skip customer rewards.
 * 
 * Author: Henry Hoover, Suhas Guddeti
 */
import Numpad from '../components/Numpad'
import { useState } from 'react'
import Blur from '../components/Blur'
import { Link, useNavigate } from 'react-router-dom'
import { findCustomer, registerCustomer } from '../services/customerService'
import TextField from '../components/TextField'
import '../styles/customer-start.css'

export default function CustomerStart() {
    const navigate = useNavigate();

    const [phoneNumber, setPhoneNumber] = useState('');
    //used to ask for customer's name if customer is new
    const [isNew, setIsNew] = useState(false);
    const [name, setName] = useState('Customer');

    const handleKeypadPress = (btn) => {
        setPhoneNumber(prev => prev + btn);
    };

    const handleKeypadDelete = () => {
        setPhoneNumber(prev => prev.slice(0, -1));
    };

    const handleSubmit = async () => {
        const customer = await findCustomer({ phoneNumber });

        //existing customer, proceed to menu screen
        if (customer.id !== -1) {
            navigate("/customerMenu", {
                state: {
                    customerId: customer.id,
                    customerName: customer.name
                }
            });
            return;
        }

        //new customer logic
        setIsNew(true);
    };

    const handleTextChange = (newText) => {
        setName(newText);
    };

    //attempt to register new customer and proceed to menu
    const handleRegister = async () => {
        const customer = await registerCustomer({ name, phoneNumber });

        navigate("/customerMenu", {
            state: {
                customerId: customer.id,
                customerName: name
            }
        });
    };

    return (
        <div className="customer-start-container">
            <div className="customer-start-header">
                <h1>Enter your phone number</h1>
                <h3>Get started with your order</h3>
            </div>
            
            <div className="phone-display">
                {phoneNumber || '(000) 000-0000'}
            </div>

            <Numpad 
                onInput={handleKeypadPress} 
                onSubmit={handleSubmit}
                onBackspace={handleKeypadDelete}
            />

            <div className="customer-start-actions">
                <Link to="/customerMenu" className="guest-link">
                    Continue as guest
                </Link>
            </div>

            {isNew && 
            <>
                <Blur />
                <div className='name-container'>
                    <h3>What's your name?</h3>
                    <TextField
                        prompt="Enter your name"
                        onChange={handleTextChange}
                        style='name-field'
                    />
                    <button 
                        onClick={handleRegister}
                        className="name-submit-btn"
                    >
                        Register & Continue
                    </button>
                </div>
            </>}
        </div>
    );
}