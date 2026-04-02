require('dotenv').config();

const express  = require('express');
const cors     = require('cors');
const { connectDB, closeDB } = require('./database/mongoConnection');

const scanRoutes         = require('./routes/scanRoutes');
const logRoutes          = require('./routes/logRoutes');
const predictionRoutes   = require('./routes/predictionRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const metricsRoutes      = require('./routes/metricsRoutes');

const app  = express();
const PORT = process.env.PORT || 4000;

const corsOptions = {
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:3000',
  ],
  methods:              ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders:       ['Content-Type', 'Authorization'],
  credentials:          true,
  optionsSuccessStatus: 200,
};

app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  const ts = new Date().toISOString().slice(11, 23);
  console.log(`[${ts}]  ${req.method.padEnd(6)} ${req.originalUrl}`);
  next();
});

// Routes
app.use('/api/scan',          scanRoutes);
app.use('/api/logs',          logRoutes);
app.use('/api/predictions',   predictionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/metrics',       metricsRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status:    'online',
    project:   'WIN TROUBLE',
    version:   '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// Root
app.get('/', (_req, res) => {
  res.json({
    project: 'WIN TROUBLE API',
    endpoints: {
      scan:          'GET  /api/scan',
      logs:          'GET  /api/logs',
      predictions:   'GET  /api/predictions',
      notifications: 'GET  /api/notifications',
      metrics:       'GET  /api/metrics',
      snapshot:      'GET  /api/metrics/snapshot',
      health:        'GET  /api/health',
    },
  });
});

// 404
app.use((req, res) => {
  res.status(404).json({ success: false, error: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

// Start
async function bootstrap() {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`\n  🚀  WIN TROUBLE API  →  http://localhost:${PORT}`);
      console.log(`  📊  Real metrics     →  http://localhost:${PORT}/api/metrics`);
      console.log(`  ⚡  Snapshot         →  http://localhost:${PORT}/api/metrics/snapshot`);
      console.log(`  ❤️   Health check     →  http://localhost:${PORT}/api/health\n`);
    });

    const shutdown = async () => {
      server.close(async () => {
        await closeDB();
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT',  shutdown);
    process.on('unhandledRejection', (r) => console.error('Unhandled rejection:', r));

  } catch (err) {
    console.error('Failed to start:', err.message);
    process.exit(1);
  }
}

bootstrap();