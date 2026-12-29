const env = require('./config/env');
const { connectDB, disconnectDB } = require('./config/db');
const { ensureSeeded } = require('./utils/seed');
const app = require('./app');

let server;

async function start() {
  await connectDB();
  await ensureSeeded();

  server = app.listen(env.port, () => {
    console.log(`[Server] iDigiCampus API running on http://localhost:${env.port} (${env.nodeEnv})`);
  });
}

async function shutdown(signal) {
  console.log(`[Server] Received ${signal}. Closing gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

start().catch((err) => {
  console.error('[Server] Fatal startup error:', err);
  process.exit(1);
});
