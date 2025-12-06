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
    throw new Error(
      `Expected JSON but got content-type="${contentType}". Body:\n${text}`
    );
  }
  return res.json();
}

// =============================
// Public menu (cashier side)
// =============================
export async function fetchMenuItems() {
  try {
    const res = await fetch(buildUrl("/api/menu/items"));
    if (!res.ok) throw new Error("Failed to fetch menu");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return [];
  }
}

// =============================
// Manager menu CRUD
// =============================
export async function fetchManagerMenuItems() {
  try {
    const res = await fetch(buildUrl("/api/manager/getMenuItems"), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error("fetchManagerMenuItems failed:", res.status, text);
      return [];
    }
    const data = await parseJsonSafe(res);
    return Array.isArray(data)
      ? data.map((item) => ({
          ...item,
          price: Number(item.price),
          baseteaid: item.baseteaid != null ? Number(item.baseteaid) : undefined, // include base tea id
          ingredients: Array.isArray(item.ingredients)
            ? item.ingredients.map((r) => ({
                inventoryId: Number(r.inventoryId),
                quantity: Number(r.quantity),
                unit: r.unit,
                inventoryName: r.inventoryName,
              }))
            : [],
        }))
      : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function createMenuItem(payload) {
  try {
    const res = await fetch(buildUrl("/api/manager/createMenuItem"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload), // payload includes baseteaid
    });
    if (!res.ok) throw new Error("Failed to create menu item");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function updateMenuItem(payload) {
  try {
    const res = await fetch(buildUrl("/api/manager/updateMenuItem"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload), // must include { id, name, price, baseteaid, ingredients }
    });
    if (!res.ok) throw new Error("Failed to update menu item");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function deleteMenuItem(id) {
  try {
    const res = await fetch(buildUrl("/api/manager/deleteMenuItem"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id }),
    });
    if (!res.ok) throw new Error("Failed to delete menu item");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

// =============================
// Menu audit
// =============================
export async function getMenuAudit(limit = 100) {
  try {
    const qs = `?limit=${encodeURIComponent(limit)}`;
    const res = await fetch(buildUrl(`/api/manager/getMenuAudit${qs}`), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch menu audit");
    const data = await parseJsonSafe(res);
    return Array.isArray(data) ? data : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Back-compat alias
export async function fetchMenuAudit(limit = 100) {
  return await getMenuAudit(limit);
}

// =============================
// Inventory + low inventory
// =============================
export async function getInventory() {
  try {
    // Preferred low-stock aware endpoint
    let res = await fetch(buildUrl("/api/manager/getInventoryLow"), {
      method: "GET",
      headers: authHeaders(),
    });

    if (res.status === 404) {
      res = await fetch(buildUrl("/api/manager/getInventory"), {
        method: "GET",
        headers: authHeaders(),
      });
    }

    if (!res.ok) throw new Error("Failed to fetch inventory");
    const data = await parseJsonSafe(res);
    return Array.isArray(data)
      ? data.map((i) => ({
          ...i,
          quantity: Number(i.quantity),
          isLow: i.isLow ?? Number(i.quantity) <= 10,
        }))
      : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function getInventoryLow(threshold = 10) {
  try {
    const qs = `?threshold=${encodeURIComponent(threshold)}`;
    const res = await fetch(buildUrl(`/api/manager/getInventoryLow${qs}`), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch low inventory");
    const data = await parseJsonSafe(res);
    return Array.isArray(data)
      ? data.map((i) => ({
          ...i,
          quantity: Number(i.quantity),
          isLow: i.isLow ?? Number(i.quantity) <= threshold,
        }))
      : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

// Existing server contract for Manage Inventory page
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
    if (!res.ok) throw new Error("Failed to edit inventory item");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}
export async function getInventoryMovement(fromDate, toDate, limit = 500) {
  // Normalize to YYYY-MM-DD for backend (date-range aggregation)
  const normalize = (d) => {
    if (!d) return null;

    if (typeof d === "string") {
      if (d.includes("T")) return d.split("T")[0];
      return d.slice(0, 10); // already YYYY-MM-DD from <input type="date" />
    }

    if (d instanceof Date) {
      return d.toISOString().slice(0, 10);
    }

    return String(d).slice(0, 10);
  };

  const from = normalize(fromDate);
  const to = normalize(toDate);

  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  params.set("limit", String(limit || 500));

  const res = await fetch(
    buildUrl(`/api/manager/getInventoryMovement?${params.toString()}`),
    {
      method: "GET",
      headers: authHeaders({ Accept: "application/json" }),
    }
  );

  if (!res.ok) {
    console.error(
      "getInventoryMovement HTTP error:",
      res.status,
      res.statusText
    );
    throw new Error("Failed to fetch inventory movement");
  }

  const raw = await parseJsonSafe(res);
  if (!Array.isArray(raw)) {
    return [];
  }

  // Map backend rows (aggregated over the date range) into UI-friendly shape
  return raw.map((row) => {
    const inventoryId = Number(
      row.inventory_id ?? row.inventoryId ?? row.id ?? 0
    );

    const inventoryName =
      row.inventory_name ??
      row.inventoryName ??
      row.name ??
      (inventoryId ? `Item ${inventoryId}` : "Unknown item");

    const unit = row.inventory_unit ?? row.unit ?? "";

    // Back-end script returns total_used and current_quantity
    const totalUsed = Number(
      row.total_used ?? row.totalUsed ?? row.used ?? 0
    );

    const currentQtyRaw =
      row.current_quantity ?? row.currentQuantity ?? null;
    const currentQty =
      currentQtyRaw === null || currentQtyRaw === undefined
        ? null
        : Number(currentQtyRaw);

    const beforeQty =
      currentQty === null || Number.isNaN(currentQty)
        ? null
        : currentQty + totalUsed;

    return {
      inventoryId,
      inventoryName,
      itemName: inventoryName,
      unit,

      // Primary delta for the UI (negative means usage over the selected range)
      movement: -totalUsed,
      deltaQty: -totalUsed,
      totalUsed,

      // Before/after quantities (null will render as "—" in the UI)
      beforeQuantity: beforeQty,
      afterQuantity: currentQty,
      before: beforeQty,
      after: currentQty,
      currentQuantity: currentQty,

      // No per-order time granularity in this aggregated view
      time: null,
      reason: totalUsed === 0 ? "No usage" : "Sales (orders)",
      orderId: null,
    };
  });
}

// Back-compat alias
export async function getInventoryMovementReport(startDate, endDate, limit = 500) {
  return await getInventoryMovement(startDate, endDate, limit);
}

// =============================
// Sales analytics
// =============================
export async function getSales(startDate, endDate) {
  try {
    const res = await fetch(buildUrl("/api/manager/getSales"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ startDate, endDate }),
    });
    if (!res.ok) throw new Error("Failed to fetch sales");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function getSalesSummary(startDate, endDate, page = 1, limit = 25) {
  try {
    const from = `${startDate}T00:00:00.000Z`;
    const to = `${endDate}T23:59:59.999Z`;

    const res = await fetch(buildUrl("/api/manager/getSalesSummary"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ startDate: from, endDate: to, page, limit }),
    });
    if (!res.ok) throw new Error("Failed to fetch sales summary");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function getProductUsage(from, to) {
  try {
    // Allow object-style call
    if (from && typeof from === "object" && !(from instanceof Date)) {
      const obj = from;
      from = obj.from ?? obj.startDate ?? obj.fromDate;
      to = obj.to ?? obj.endDate ?? obj.toDate;
    }

    const fromStr = `${from}T00:00:00.000Z`;
    const toStr = `${to}T23:59:59.999Z`;
    const params = new URLSearchParams({ from: fromStr, to: toStr });

    const res = await fetch(buildUrl(`/api/manager/getProductUsage?${params}`), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch product usage");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function getMonthlySummary() {
  try {
    const res = await fetch(buildUrl("/api/manager/getMonthlySummary"), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch monthly summary");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function getXReport(date) {
  try {
    let dateStr;
    if (date instanceof Date) {
      dateStr = date.toISOString().slice(0, 10);
    } else if (typeof date === "string" && date.trim() !== "") {
      dateStr = date.trim();
    } else {
      dateStr = new Date().toISOString().slice(0, 10);
    }

    const params = new URLSearchParams({
      reportDate: dateStr,
    });

    const res = await fetch(buildUrl(`/api/manager/getXReport?${params.toString()}`), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch X report");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function runZReport(date) {
  try {
    let dateStr = null;
    if (date instanceof Date) {
      dateStr = date.toISOString().slice(0, 10);
    } else if (typeof date === "string" && date.trim() !== "") {
      dateStr = date.trim();
    }

    const body = dateStr ? { reportDate: dateStr } : {};

    const res = await fetch(buildUrl("/api/manager/runZReport"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(body),
    });

    const data = await parseJsonSafe(res).catch(() => null);

    if (!res.ok) {
      const err = new Error("Failed to run Z report");
      if (data && typeof data === "object") {
        err.details = data;
      }
      console.error(err);
      return data || null;
    }

    return data;
  } catch (err) {
    console.error(err);
    return null;
  }
}

// =============================
// Staff / employees
// =============================
export async function fetchStaff() {
  try {
    const res = await fetch(buildUrl("/api/manager/getStaff"), {
      method: "GET",
      headers: authHeaders(),
    });
    if (!res.ok) throw new Error("Failed to fetch staff");
    const data = await parseJsonSafe(res);
    return Array.isArray(data)
      ? data.map((e) => ({
          id: Number(e.id),
          name: e.name,
          email: e.email,
          is_manager: e.is_manager !== undefined ? !!e.is_manager : !!e.isManager,
          role: (e.is_manager !== undefined ? !!e.is_manager : !!e.isManager) ? "manager" : "cashier",
        }))
      : [];
  } catch (err) {
    console.error(err);
    return [];
  }
}

export async function createStaff(emp) {
  try {
    const res = await fetch(buildUrl("/api/manager/createStaff"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        name: emp?.name,
        email: emp?.email,
        is_manager: !!(emp?.is_manager ?? emp?.isManager ?? emp?.role === "manager"),
      }),
    });
    if (!res.ok) throw new Error("Failed to create staff");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function updateStaff(emp) {
  try {
    const res = await fetch(buildUrl("/api/manager/updateStaff"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({
        id: emp?.id,
        name: emp?.name,
        email: emp?.email,
        is_manager: !!(emp?.is_manager ?? emp?.isManager ?? emp?.role === "manager"),
      }),
    });
    if (!res.ok) throw new Error("Failed to update staff");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

export async function deleteStaff(id) {
  try {
    const res = await fetch(buildUrl("/api/manager/deleteStaff"), {
      method: "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify({ id }),
    });
    if (!res.ok) throw new Error("Failed to delete staff");
    return await parseJsonSafe(res);
  } catch (err) {
    console.error(err);
    return null;
  }
}

// Preferred employee CRUD names used in pages
export async function getEmployees() { return await fetchStaff(); }
export async function createEmployee(emp) { return await createStaff(emp); }
export async function updateEmployee(emp) { return await updateStaff(emp); }
export async function deleteEmployee(id) { return await deleteStaff(id); }

// Older aliases still referenced in a couple places
export async function getMenu() { return await fetchManagerMenuItems(); }
export async function getStaff() { return await fetchStaff(); }
