const http = require('http');
const app = require('./app');
const connectDB = require('./config/db');
const { port } = require('./config/env');

async function start() {
  try {
    // connect to DB first
    await connectDB();
    // RabbitMQ is optional — connect in background so server starts even if unavailable
    const rabbitMQService = require('./utils/rabbitmq');
    rabbitMQService.connect().catch(err => console.warn('RabbitMQ unavailable (non-fatal):', err.message));

    const server = http.createServer(app);
    server.listen(port, '0.0.0.0', () => console.log(`Server listening on 0.0.0.0:${port}`));

    // graceful shutdown
    const shutdown = async (signal) => {
      console.log(`Received ${signal}, shutting down...`);
      server.close(async () => {
        console.log('HTTP server closed');
        try {
          const mongoose = require('mongoose');
          await mongoose.connection.close();
          console.log('Database connection closed');
        } catch (dbErr) {
          console.error('Error during database logout:', dbErr);
        }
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
