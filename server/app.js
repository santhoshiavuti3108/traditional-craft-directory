const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const artisanRoutes = require('./routes/artisans');
const craftRoutes = require('./routes/crafts');
const taxonomyRoutes = require('./routes/taxonomy');
const inquiryRoutes = require('./routes/inquiries');
const adminRoutes = require('./routes/admin');
const statsRoutes = require('./routes/stats');

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' }
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      // Allow local Vite/preview ports seamlessly during development
      if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '2mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Traditional Craft Directory API',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/artisans', artisanRoutes);
app.use('/api/crafts', craftRoutes);
app.use('/api/taxonomy', taxonomyRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stats', statsRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.originalUrl} not found.` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ error: err.message });
  }
  return res.status(err.status || 500).json({
    error: err.message || 'Internal server error'
  });
});

module.exports = app;
