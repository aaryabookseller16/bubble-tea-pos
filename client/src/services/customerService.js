/**
 * This file provides services primarily related to the customers, like rewards.
 * It fetches information from endpoints defined in /server.
 * 
 * Author: Henry Hoover
 */
const API_URL = import.meta.env.VITE_API_URL;

//returns the customer id given a phone number, -1 if none exists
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
