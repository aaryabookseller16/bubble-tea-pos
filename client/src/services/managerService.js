const API_URL = import.meta.env.VITE_API_URL;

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

export async function getMenu() {
}

export async function getStaff() {
}

