const API_URL = import.meta.env.VITE_API_URL;

function buildUrl(path) {
    if (API_URL && String(API_URL).trim() !== "") {
        return `${API_URL.replace(/\/$/, "")}${path}`;
    }
    return path;
}

function authHeaders(extra = {}) {
    const token = localStorage.getItem("token");
    const base = token ? { Authorization: `Bearer ${token}` } : {};
    return { ...base, ...extra };
}

async function parseJsonSafe(res) {
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
        const text = await res.text().catch(() => "<unable to read response body>");
        throw new Error(`Expected JSON response but got content-type="${contentType}". Response body:\n${text}`);
    }
    return res.json();
}

export async function getSales(startDate, endDate) {
    try {
        const res = await fetch(buildUrl("/api/manager/getSales"), {
            method: "POST",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify({ startDate, endDate }),
        });
        if (!res.ok) {
            const text = await res.text().catch(() => "<unable to read response body>");
            console.error("getSales failed:", res.status, text);
            throw new Error("Failed to fetch sales data");
        }
        return await parseJsonSafe(res);
    } catch (err) {
        console.error(err);
        return [];
    }
}

export async function getInventory() {
    try {
        // Prefer new low-stock inventory endpoint
        let res = await fetch(buildUrl("/api/manager/getInventoryLow"), {
            method: "GET",
            headers: authHeaders(),
        });

        // Fallback to newer alias if present
        if (res.status === 404) {
            res = await fetch(buildUrl("/api/manager/inventory"), {
                method: "GET",
                headers: authHeaders(),
            });
        }

        // Fallback to legacy endpoint if needed
        if (res.status === 404) {
            res = await fetch(buildUrl("/api/manager/getInventory"), {
                method: "GET",
                headers: authHeaders(),
            });
        }

        if (!res.ok) {
            const text = await res.text().catch(() => "<unable to read response body>");
            console.error("getInventory failed:", res.status, text);
            throw new Error("Failed to fetch inventory data");
        }

        const data = await parseJsonSafe(res);
        return Array.isArray(data)
            ? data.map(i => ({
                  ...i,
                  quantity: Number(i.quantity),
                  isLow: i.isLow ?? (Number(i.quantity) <= 10),
              }))
            : [];
    } catch (err) {
        console.error(err);
        return [];
    }
}

export async function getInventoryLow(threshold) {
    try {
        const qs = threshold !== undefined && threshold !== null
            ? `?threshold=${encodeURIComponent(threshold)}`
            : "";

        const res = await fetch(buildUrl(`/api/manager/getInventoryLow${qs}`), {
            method: "GET",
            headers: authHeaders(),
        });

        if (!res.ok) {
            const text = await res.text().catch(() => "<unable to read response body>");
            console.error("getInventoryLow failed:", res.status, text);
            throw new Error("Failed to fetch low-stock inventory data");
        }

        const data = await parseJsonSafe(res);
        return Array.isArray(data)
            ? data.map(i => ({
                  ...i,
                  quantity: Number(i.quantity),
                  isLow: i.isLow ?? (Number(i.quantity) <= 10),
              }))
            : [];
    } catch (err) {
        console.error(err);
        return [];
    }
}

export async function editInventoryItem(modificationIndex, itemIdOrData, newQuantity) {
    try {
        const payload = { modificationIndex };
        if (modificationIndex === 3) {
            payload.newItem = itemIdOrData;
        } else if (modificationIndex === 4) {
            payload.itemId = itemIdOrData;
        } else {
            payload.itemId = itemIdOrData;
            payload.newQuantity = newQuantity;
        }

        const res = await fetch(buildUrl("/api/manager/editInventoryItem"), {
            method: "POST",
            headers: authHeaders({ "Content-Type": "application/json" }),
            body: JSON.stringify(payload),
        });

        if (!res.ok) {
            const text = await res.text().catch(() => "<unable to read response body>");
            console.error("editInventoryItem failed:", res.status, text);
            throw new Error("Failed to edit inventory item");
        }

        return await parseJsonSafe(res);
    } catch (err) {
        console.error(err);
        return null;
    }
}

// Backwards compatible aliases
export async function getMenu() {
  return await fetchManagerMenuItems();
}

export async function getStaff() {
  return await fetchStaff();
}

// Preferred names for employee CRUD (used by Manage Staff page)
export async function getEmployees() { return await fetchStaff(); }
export async function createEmployee(emp) { return await createStaff(emp); }
export async function updateEmployee(emp) { return await updateStaff(emp); }
export async function deleteEmployee(id) { return await deleteStaff(id); }


// Fetch summarized sales data (POST)
export async function getSalesSummary(startDate, endDate, page = 1, limit = 25) {

  const from = `${startDate}T00:00:00.000Z`;
  const to = `${endDate}T23:59:59.999Z`;

  if (!from || !to) {
    console.warn('getSalesSummary missing startDate/endDate', { startDate, endDate });
    return [];
  }

  try {
    const res = await fetch(buildUrl("/api/manager/getSalesSummary"), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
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

  const fromStr = `${from}T00:00:00.000Z`;
  const toStr = `${to}T23:59:59.999Z`;

  if (!fromStr || !toStr) {
    console.warn('getProductUsage missing from/to', { from, to });
    return [];
  }

  const params = new URLSearchParams({ from: fromStr, to: toStr });

  try {
    const res = await fetch(buildUrl(`/api/manager/getProductUsage?${params.toString()}`), {
      method: 'GET',
      headers: authHeaders(),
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
    const res = await fetch(buildUrl("/api/manager/getMonthlySummary"), {
      method: 'GET',
      headers: authHeaders(),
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
    const res = await fetch(buildUrl("/api/manager/getXReport"), {
      method: 'GET',
      headers: authHeaders(),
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
    const res = await fetch(buildUrl("/api/manager/runZReport"), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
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

export async function fetchMenuItems() {
  try {
      const res = await fetch(buildUrl('/api/menu/items'));
      if (!res.ok) throw new Error('Failed to fetch menu');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
}

export async function fetchManagerMenuItems() {
  try {
    const url = buildUrl('/api/manager/getMenuItems');
    const res = await fetch(url, { method: "GET", headers: authHeaders() });
    if (!res.ok) {
      const text = await res.text().catch(()=>'');
      console.error('fetchManagerMenuItems HTTP error', res.status, text);
      return [];
    }
    const data = await parseJsonSafe(res);
    return data.map(item => ({
      ...item,
      ingredients: Array.isArray(item.ingredients)
        ? item.ingredients.map(r => ({
            inventoryId: Number(r.inventoryId),
            quantity: Number(r.quantity),
            unit: r.unit,
            inventoryName: r.inventoryName
          }))
        : []
    }));
  } catch (e) {
    console.error('fetchManagerMenuItems failed:', e);
    return [];
  }
}

export async function createMenuItem(data) {
  try {
    const res = await fetch(buildUrl('/api/manager/createMenuItem'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      console.error('createMenuItem failed:', res.status);
      return null;
    }
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function updateMenuItem(data) {
  try {
    const res = await fetch(buildUrl('/api/manager/updateMenuItem'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify(data)
    });
    if (!res.ok) {
      console.error('updateMenuItem failed:', res.status);
      return null;
    }
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function deleteMenuItem(id) {
  try {
    const res = await fetch(buildUrl('/api/manager/deleteMenuItem'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ id })
    });
    if (!res.ok) {
      console.error('deleteMenuItem failed:', res.status);
      return null;
    }
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}

// Fetch menu audit trail (GET)
export async function getMenuAudit(limit = 100) {
  try {
    const qs = limit !== undefined && limit !== null
      ? `?limit=${encodeURIComponent(limit)}`
      : "";

    let res = await fetch(buildUrl(`/api/manager/getMenuAudit${qs}`), {
      method: "GET",
      headers: authHeaders(),
    });

    // Fallback alias if route name differs
    if (res.status === 404) {
      res = await fetch(buildUrl(`/api/manager/menuAudit${qs}`), {
        method: "GET",
        headers: authHeaders(),
      });
    }

    if (!res.ok) {
      const text = await res.text().catch(() => "<unable to read response body>");
      console.error("getMenuAudit failed:", res.status, text);
      throw new Error("Failed to fetch menu audit trail");
    }

    const data = await parseJsonSafe(res);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Backwards compatible alias
export async function fetchMenuAudit(limit = 100) {
  return await getMenuAudit(limit);
}

export async function fetchStaff() {
  try {
    const res = await fetch(buildUrl('/api/manager/getStaff'), { method: "GET", headers: authHeaders() });
    if (!res.ok) return [];
    const data = await parseJsonSafe(res);
    return Array.isArray(data)
      ? data.map(e => ({
          id: Number(e.id),
          name: e.name,
          email: e.email,
          is_manager: e.is_manager !== undefined ? !!e.is_manager : !!e.isManager,
          role: (e.is_manager !== undefined ? !!e.is_manager : !!e.isManager) ? "manager" : "cashier",
        }))
      : [];
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function createStaff(data) {
  try {
    const res = await fetch(buildUrl('/api/manager/createStaff'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        name: data?.name,
        email: data?.email,
        is_manager: !!(data?.is_manager ?? data?.isManager ?? data?.role === "manager")
      })
    });
    if (!res.ok) return null;
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function updateStaff(data) {
  try {
    const res = await fetch(buildUrl('/api/manager/updateStaff'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        id: data?.id,
        name: data?.name,
        email: data?.email,
        is_manager: !!(data?.is_manager ?? data?.isManager ?? data?.role === "manager")
      })
    });
    if (!res.ok) return null;
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}

export async function deleteStaff(id) {
  try {
    const res = await fetch(buildUrl('/api/manager/deleteStaff'), {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({ id })
    });
    if (!res.ok) return null;
    return await parseJsonSafe(res);
  } catch (e) {
    console.error(e);
    return null;
  }
}
