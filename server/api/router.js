/****
 * This file routes API calls into the correct handler function.
 * 
 * Author: Henry Hoover
 */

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

  // auth can be accessed via either /auth or /api/auth
  if (pathname.startsWith('/auth') || pathname.startsWith('/api/auth')) {
    return handleAuth(req, res);
  }
  if (pathname.startsWith('/api/customer')) return handleCustomer(req, res);
  if (pathname.startsWith('/api/menu')) return handleMenu(req, res);
  if (pathname.startsWith('/api/order')) return handleOrder(req, res);

  // Manager endpoints (analytics, inventory, menu editing, staff CRUD, audit, etc.)
  // Everything under /api/manager/* is handled by handleManager.
  console.log('Routing manager request to:', pathname);
  if (pathname === '/api/manager' || pathname.startsWith('/api/manager')) {
    return handleManager(req, res);
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }));
}
