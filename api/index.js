export default async function handler(request, response) {
  const { app, initializeDatabase } = await import('../Backend/server.js');
  await initializeDatabase();
  return app(request, response);
}
