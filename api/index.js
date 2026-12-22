import { app, initializeDatabase } from '../Backend/server.js';

export default async function handler(request, response) {
  await initializeDatabase();
  return app(request, response);
}
