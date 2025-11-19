// Resolve API base: prefer VITE_API_BASE_URL (e.g., http://localhost:3000/api), then VITE_API_URL (e.g., http://localhost:3000); default to relative '/api'
const RAW_API = import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || '';
const BASE_API = RAW_API ? (RAW_API.endsWith('/api') ? RAW_API : `${RAW_API}/api`) : '/api';
if (BASE_API === '/api' && !window.__API_BASE_WARNED__) {
  console.warn('[managerService] VITE_API_URL / VITE_API_BASE_URL not set; defaulting to relative /api. Requests will go to the Vite dev server unless a dev proxy is configured.');
  window.__API_BASE_WARNED__ = true;
}

// Normalize various date-like inputs to YYYY-MM-DD
function toISODate(value) {
  if (!value) return '';
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string') {
    // If it's already ISO-like, just trim to date part
    return value.slice(0, 10);
  }
  // Fallback: stringify and trim
  return String(value).slice(0, 10);
}

export async function getSales(startDate, endDate) {
  const from = toISODate(startDate);
  const to = toISODate(endDate);

  if (!from || !to) {
    console.warn('getSales missing startDate/endDate', { startDate, endDate });
    return [];
  }

  try {
    const res = await fetch(`${BASE_API}/manager/getSales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'same-origin',
      body: JSON.stringify({ startDate: from, endDate: to }),
    });

    if (!res.ok) {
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
  } catch (err) {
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
  const from = toISODate(startDate);
  const to = toISODate(endDate);

  if (!from || !to) {
    console.warn('getSalesSummary missing startDate/endDate', { startDate, endDate });
    return [];
  }

  try {
    const res = await fetch(`${BASE_API}/manager/getSalesSummary`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({ startDate: from, endDate: to, page, limit }),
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
  if (from && typeof from === 'object' && !(from instanceof Date)) {
    const obj = from;
    from = obj.from ?? obj.startDate ?? obj.fromDate;
    to = obj.to ?? obj.endDate ?? obj.toDate;
  }

  const fromStr = toISODate(from);
  const toStr = toISODate(to);

  if (!fromStr || !toStr) {
    console.warn('getProductUsage missing from/to', { from, to });
    return [];
  }

  const params = new URLSearchParams({ from: fromStr, to: toStr });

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

// Fetch current-month analytics summary (GET)
export async function getMonthlySummary() {
  try {
    const res = await fetch(`${BASE_API}/manager/getMonthlySummary`, {
      method: 'GET',
      credentials: 'same-origin',
    });

    if (!res.ok) {
      let text;
      try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
      console.error('getMonthlySummary failed:', res.status, text);
      throw new Error('Failed to fetch monthly summary');
    }

    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Fetch X-Report (beginning of current day to now)
export async function getXReport() {
  try {
    const res = await fetch(`${BASE_API}/manager/getXReport`, {
      method: 'GET',
      credentials: 'same-origin',
    });

    if (!res.ok) {
      let text;
      try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
      console.error('getXReport failed:', res.status, text);
      throw new Error('Failed to fetch X-Report');
    }

    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Run Z-Report (current day closing report)
export async function runZReport() {
  try {
    const res = await fetch(`${BASE_API}/manager/runZReport`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify({}), // no payload needed for now
    });

    if (!res.ok) {
      let text;
      try { text = await res.text(); } catch (e) { text = '<unable to read response body>'; }
      console.error('runZReport failed:', res.status, text);
      throw new Error('Failed to run Z-Report');
    }

    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}
