// Route API calls to the appropriate domain handler.

import { handleCustomer } from './customer.js';
import { handleMenu } from './menu.js';
import { handleOrder } from './order.js';
import { handleManager } from './manager.js';
import { handleAuth } from './auth.js';

export function routeRequest(req, res) {
  const { url } = req;

  // Robust pathname parsing (handles undefined url and querystrings)
  let pathname = '/';
  try {
    pathname = new URL(url, 'http://localhost').pathname;
  } catch {
    pathname = (url || '/').split('?')[0];
  }

  // Handle CORS preflight quickly
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Requested-With',
    });
    return res.end();
  }

  // Auth can be accessed via either /auth or /api/auth
  if (pathname.startsWith('/auth') || pathname.startsWith('/api/auth')) {
    return handleAuth(req, res);
  }

  // Customer-facing endpoints
  if (pathname.startsWith('/api/customer')) {
    return handleCustomer(req, res);
  }

  // Public menu endpoints
  if (pathname.startsWith('/api/menu')) {
    return handleMenu(req, res);
  }

  // Order / checkout / feedback endpoints
  if (pathname.startsWith('/api/order')) {
    return handleOrder(req, res);
  }

  // Manager endpoints (analytics, inventory, menu editing, staff CRUD,
  // audit, inventory movement, feedback reports, etc.)
  // Everything under /api/manager* is handled here.
  if (pathname === '/api/manager' || pathname.startsWith('/api/manager/')) {
    console.log('Routing manager request to:', pathname);
    return handleManager(req, res);
  }

  // Fallback 404 for unknown API paths
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
}