/**
 * This file provides services primarily related to the customers, like rewards.
 * It fetches information from endpoints defined in /server.
 * 
 * Author: Henry Hoover
 */
const API_URL = import.meta.env.VITE_API_URL;

//returns the customer id and name given a phone number, -1 if none exists
export async function findCustomer({ phoneNumber }) {
    const res = await fetch(`${API_URL}/api/customer/id`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ phoneNumber })
    });

    if (!res.ok) throw new Error('Failed to retrieve customer id.');
    return await res.json();
}

//adds a new customer to the database given their name and phone number
export async function registerCustomer({ name, phoneNumber }) {
    const res = await fetch(`${API_URL}/api/customer/register`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({ name, phoneNumber })
    });

    if (!res.ok) throw new Error('Failed to register customer.');
    return await res.json();
}
