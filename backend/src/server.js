const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');

async function start() {
  try {
    // connect to DB first
    await connectDB();

    const server = http.createServer(app);
    server.listen(port, () => console.log(`Server listening on port ${port}`));

    // graceful shutdown
    const shutdown = async (signal) => {
      console.log(`Received ${signal}, shutting down...`);
      server.close(() => {
        console.log('HTTP server closed');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();
