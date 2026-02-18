const express = require('express');
const cors = require('cors');
const app = express();

// Patch Router so async route handlers (returned promises) are forwarded to Express error handler.
// This ensures async controller errors are passed to our centralized error middleware without
// modifying every controller. Safe no-op if already patched.
(function enableAsyncErrorHandling() {
  const proto = express.Router && express.Router.prototype;
  if (!proto || proto.__async_error_wrapped) return;

  const methodsToWrap = ['get', 'post', 'put', 'patch', 'delete', 'all', 'use'];
  for (const method of methodsToWrap) {
    const original = proto[method];
    proto[method] = function (...args) {
      const wrapped = args.map(fn => {
        if (typeof fn !== 'function') return fn;
        // leave error-handling middleware (4 args) untouched
        if (fn.length === 4) return fn;
        return function (req, res, next) {
          Promise.resolve(fn(req, res, next)).catch(next);
        };
      });
      return original.apply(this, wrapped);
    };
  }
  proto.__async_error_wrapped = true;
})();

// CORS origin comes from CLIENT_URL env var (defaults to allow all during development)
const CLIENT_URL = process.env.CLIENT_URL || '*';
app.use(cors({ origin: CLIENT_URL, credentials: true }));

app.use(express.json());

// health check
app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }));

// mount routes (controllers can be async — the Router patch above forwards errors)
const authRoutes = require('./routes/auth.routes');
const menuRoutes = require('./routes/menu.routes');
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unknown routes — returns JSON
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not Found', details: { path: req.originalUrl } });
});

// centralized error handler
app.use(require('./middleware/error.middleware'));

module.exports = app;
