/**
 * This file provides services primarily related to the menu.
 * It fetches information from endpoints defined in /server.
 * 
 * Author: Henry Hoover
 */

const API_URL = import.meta.env.VITE_API_URL;

//returns all menu items on the menu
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

//returns all toppings on the menu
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