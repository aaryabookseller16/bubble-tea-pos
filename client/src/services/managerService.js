const API_URL = "http://localhost:3000";

export async function getSales(startDate, endDate) {

    try {
        const res = await fetch(`${API_URL}/api/manager/getSales`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ startDate, endDate }),
            }
        );
        if (!res.ok) {
            // Try to read response body for more detailed error info
            let text;
            try {
                text = await res.text();
            } catch (e) {
                text = '<unable to read response body>';
            }
            console.error('getSales failed:', res.status, text);
            throw new Error('Failed to fetch sales data');
        }
        return await res.json();
    }catch (err) {
        console.error(err);
        return [];
    }


}

export async function getInventory() {
    try {
        const res = await fetch(`${API_URL}/api/manager/getInventory`);
        if (!res.ok) {
            let text;
            try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
            console.error('getInventory failed:', res.status, text);
            throw new Error('Failed to fetch inventory data');
        }
        return await res.json();
    } catch (err) {
        console.error(err);
        return [];
    }
}

export async function editInventoryItem(modificationIndex, itemIdOrData, newQuantity) {
    // If modificationIndex is 0, we are adding stock
    // If modificationIndex is 1, we are removing stock
    // If modificationIndex is 2, we are setting stock to newQuantity
    // If modificationIndex is 3, we are adding a new inventory item (itemIdOrData is the new item object)
    try {
        const res = await fetch(`${API_URL}/api/manager/editInventoryItem`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ modificationIndex, itemId: itemIdOrData, newQuantity }),
        });
        if (!res.ok) {
            let text;
            try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
            console.error('editInventoryItem failed:', res.status, text);
            throw new Error('Failed to edit inventory item');
        }
        return await res.json();
    } catch (err) {
        console.error(err);
        return null;
    }
}

export async function getMenu() {
}

export async function getStaff() {
}

