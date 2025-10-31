export async function getMenuItems() {
    try {
      const res = await fetch('/api/menu');
      if (!res.ok) throw new Error('Failed to fetch menu');
      return await res.json();
    } catch (err) {
      console.error(err);
      return [];
    }
}
  