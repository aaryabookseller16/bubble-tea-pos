/**
 * Start page for customers at the beginning of any order.
 * Allows them to link, create, or skip customer rewards.
 * 
 * Author: Henry Hoover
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
            }
        });
    };

    return (
        <>
            <h1>Enter your phone number to get started!</h1>
            <h3>No account? We'll create one automatically.</h3>
            <Numpad 
                onInput={handleKeypadPress} 
                onBackspace={handleKeypadDelete} 
                onSubmit={handleSubmit}
            />
            <p>Phone: {phoneNumber}</p>

            <Link to="/customerMenu">
                Continue as guest
            </Link>

            {isNew && 
            <>
                <Blur />
                <div className='name-container'>
                    <h3>What would you like us to call you?</h3>
                    <TextField
                        prompt="Leave blank to continue without name"
                        onChange={handleTextChange}
                        style='name-field'
                    />
                    <button onClick={handleRegister}>Submit</button>
                </div>
            </>}
        </>
    );
}