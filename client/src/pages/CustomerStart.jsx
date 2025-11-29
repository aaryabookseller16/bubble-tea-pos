/**
 * Start page for customers at the beginning of any order.
 * Allows them to link, create, or skip customer rewards.
 * 
 * Author: Henry Hoover
 */
import Numpad from '../components/Numpad'
import { useState } from 'react'
import { findCustomer } from '../services/customerService'

export default function CustomerStart() {
    const [phoneNumber, setPhoneNumber] = useState('');
    const [id, setId] = useState('Default');

    const handleKeypadPress = (btn) => {
        setPhoneNumber(prev => prev + btn);
    };

    const handleKeypadDelete = () => {
        setPhoneNumber(prev => prev.slice(0, -1));
    };

    const handleSubmit = async () => {
        const number = await findCustomer({ phoneNumber });
        setId(number.id);
    };

    return (
        <>
            <Numpad 
                onInput={handleKeypadPress} 
                onBackspace={handleKeypadDelete} 
                onSubmit={handleSubmit}
            />
            <p>Phone: {phoneNumber}</p>
            <p>Id: {id}</p>
        </>
    );
}