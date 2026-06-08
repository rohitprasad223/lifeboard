const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// ✅ FIX: Use correct path to db.js (if db.js is in root, not inside config/)
// If your db.js is in root folder, change to: require('./db');
// If it's inside config folder, keep as is but ensure folder exists.
const db = require('./config/db');  // ← ensure this path matches your structure

const app = express();

// ✅ FIX: Add fallback origin if CLIENT_URL is not defined in .env
const allowedOrigin = process.env.CLIENT_URL || 'http://localhost:3000';
app.use(cors({ origin: allowedOrigin, credentials: true }));
// Add this right after `app.use(cors(...))`
app.use((req, res, next) => {
  console.log(`📥 ${req.method} ${req.url}`);
  console.log(`   Headers:`, req.headers);
  console.log(`   Body:`, req.body);
  next();
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create uploads folder if it doesn't exist
const fs = require('fs');
if (!fs.existsSync(path.join(__dirname, 'uploads'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads'));
}
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ✅ Routes (ensure all route files exist at these paths)
app.use('/api/auth',      require('./routes/auth'));
app.use('/api/expenses',  require('./routes/expenses'));
app.use('/api/habits',    require('./routes/habits'));
app.use('/api/tasks',     require('./routes/tasks'));
app.use('/api/goals',     require('./routes/goals'));
app.use('/api/moods',     require('./routes/moods'));
app.use('/api/learning',  require('./routes/learning'));
app.use('/api/dashboard', require('./routes/dashboard'));

// Health check (no auth needed)
app.get('/api/health', (_, res) => res.json({ status: 'OK', message: 'Server running!' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('❌ Server error:', err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`✅ CORS allowed origin: ${allowedOrigin}`);
});