// Cleaned managerService with safe URL building and content-type checks
const API_URL = import.meta.env.VITE_API_URL;

function buildUrl(path) {
    if (API_URL && String(API_URL).trim() !== "") {
        return `${API_URL.replace(/\/$/, "")}${path}`;
    }
    return path;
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
            headers: { "Content-Type": "application/json" },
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
        const res = await fetch(buildUrl("/api/manager/getInventory"));
        if (!res.ok) {
            const text = await res.text().catch(() => "<unable to read response body>");
            console.error("getInventory failed:", res.status, text);
            throw new Error("Failed to fetch inventory data");
        }
        return await parseJsonSafe(res);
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
            headers: { "Content-Type": "application/json" },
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

export async function getMenu() {
    // implement if/when needed
}

export async function getStaff() {
    // implement if/when needed
}

