export async function getSales(startDate, endDate) {

    try {
        const res = await fetch(`/api/manager/getSales`,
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
        const res = await fetch('/api/manager/getInventory');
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


// Fetch summarized sales data (POST)
export async function getSalesSummary({ startDate, endDate, page = 1, limit = 25 }) {
    try {
        const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
        const res = await fetch(`${base}/manager/getSalesSummary`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ startDate, endDate, page, limit }),
        });
        if (!res.ok) {
            let text;
            try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
            console.error('getSalesSummary failed:', res.status, text);
            throw new Error('Failed to fetch sales summary');
        }
        return await res.json();
    } catch (err) {
        console.error(err);
        return [];
    }
}

// Fetch product usage data (GET)
export async function getProductUsage({ from, to }) {
    try {
        const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';
        const url = new URL(`${base}/manager/getProductUsage`);
        url.searchParams.set('from', from);
        url.searchParams.set('to', to);

        const res = await fetch(url);
        if (!res.ok) {
            let text;
            try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
            console.error('getProductUsage failed:', res.status, text);
            throw new Error('Failed to fetch product usage');
        }

        return await res.json();
    } catch (err) {
        console.error(err);
        return [];
    }
}

