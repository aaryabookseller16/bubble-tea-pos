const API_URL = import.meta.env.VITE_API_URL;

export async function getMenuItems() {
    try {
      const res = await fetch(`${API_URL}/api/menu/items`);
      if (!res.ok) throw new Error('Failed to fetch menu');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
}

export async function getToppings() {
  try {
    const res = await fetch(`${API_URL}/api/menu/toppings`);
    if (!res.ok) throw new Error('Failed to fetch menu');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}