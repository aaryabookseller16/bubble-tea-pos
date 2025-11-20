/**
 * This file routes API calls into the correct handler function.
 * 
 * Author: Henry Hoover
 */

import { handleMenu } from './menu.js';
import { handleOrder } from './order.js';
import { handleManager } from './manager.js';

export function routeRequest(req, res) {
  const { url } = req;

  if (url.startsWith('/api/menu')) return handleMenu(req, res);
  if (url.startsWith('/api/order')) return handleOrder(req, res);
  if (url.startsWith('/api/manager')) return handleManager(req, res);

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not Found' }));
}
