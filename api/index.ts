import type { IncomingMessage, ServerResponse } from 'http';

let cachedApp: ((req: IncomingMessage, res: ServerResponse) => void) | null = null;

export default async function handler(req: IncomingMessage, res: ServerResponse) {
  if (!cachedApp) {
    const { createApp } = await import('../apps/api/dist/app.js');
    cachedApp = createApp();
  }
  return cachedApp(req, res);
}
