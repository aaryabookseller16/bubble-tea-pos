// Resolve API base: prefer VITE_API_BASE_URL (e.g., http://localhost:3000/api), then VITE_API_URL (e.g., http://localhost:3000); default to relative '/api'
const RAW_API = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
const BASE_API = RAW_API ? (RAW_API.endsWith('/api') ? RAW_API : `${RAW_API}/api`) : '/api';
if (BASE_API === '/api' && !window.__API_BASE_WARNED__) {
  console.warn('[managerService] VITE_API_URL / VITE_API_BASE_URL not set; defaulting to relative /api. Requests will go to the Vite dev server unless a dev proxy is configured.');
  window.__API_BASE_WARNED__ = true;
}
export async function getSales(startDate, endDate) {

    try {
        const res = await fetch(`${BASE_API}/manager/getSales`,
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
        const res = await fetch(`${BASE_API}/manager/getInventory`, { method: 'GET', credentials: 'same-origin' });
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
  return [];
}

export async function getStaff() {
  return [];
}


// Fetch summarized sales data (POST)
export async function getSalesSummary(startDate, endDate, page = 1, limit = 25) {
  try {
    if (!startDate || !endDate) {
      console.warn('getSalesSummary missing startDate/endDate', { startDate, endDate });
      return [];
    }

    const res = await fetch(`${BASE_API}/manager/getSalesSummary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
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
export async function getProductUsage(from, to) {
  // Allow calling with an object: getProductUsage({ from, to })
  if (from && typeof from === 'object') {
    const obj = from;
    from = obj.from ?? obj.startDate ?? obj.fromDate;
    to = obj.to ?? obj.endDate ?? obj.toDate;
  }

  if (!from || !to) {
    console.warn('getProductUsage missing from/to', { from, to });
    return [];
  }

  const params = new URLSearchParams({ from, to });

  try {
    const res = await fetch(`${BASE_API}/manager/getProductUsage?${params.toString()}`, {
      method: 'GET',
      credentials: 'same-origin',
    });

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
