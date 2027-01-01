const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

dotenv.config();

const authRoutes = require('./routes/auth');
const invoiceRoutes = require('./routes/invoices');
const trashRoutes = require('./routes/trash');
const dashboardRoutes = require('./routes/dashboard');
const settingsRoutes = require('./routes/settings');

const app = express();
const PORT = process.env.PORT || 5000;

// Cached MongoDB connection for serverless
let cachedConnectionPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }
  if (!cachedConnectionPromise) {
    cachedConnectionPromise = mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    }).then(mongooseInstance => {
      console.log('MongoDB connected');
      return mongooseInstance;
    }).catch(err => {
      cachedConnectionPromise = null; // Clear cached promise on failure so next request retries
      console.error('MongoDB connection error:', err);
      throw err;
    });
  }
  await cachedConnectionPromise;
}

// Middleware to ensure DB connection for all /api requests
app.use('/api', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    res.status(503).json({ success: false, status: 'not connected' });
  }
});

// Middleware
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  ...(process.env.CLIENT_URL ? process.env.CLIENT_URL.split(',').map(url => url.trim()) : [])
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || process.env.NODE_ENV !== 'production') {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/trash', trashRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/settings', settingsRoutes);

// Health check - reports ready only when MongoDB is connected
app.get('/api/health', (req, res) => {
  if (mongoose.connection.readyState === 1) {
    res.json({ success: true, status: 'ready' });
  } else {
    res.status(503).json({ success: false, status: 'not connected' });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, error: 'Server error' });
});

if (require.main === module) {
  connectDB().catch(() => {});
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;