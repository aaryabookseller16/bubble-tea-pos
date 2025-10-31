import { handleMenu } from './menu.js';

export function routeRequest(req, res) {
  const { url } = req;

  if (url.startsWith('/api/menu')) return handleMenu(req, res);

  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not Found' }));
}
