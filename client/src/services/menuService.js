export async function getMenuItems() {
    try {
      const res = await fetch('/api/menu/items');
      if (!res.ok) throw new Error('Failed to fetch menu');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
}

export async function getToppings() {
  try {
    const res = await fetch('/api/menu/toppings');
    if (!res.ok) throw new Error('Failed to fetch menu');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}