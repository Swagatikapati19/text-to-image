const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const connectDB = require('./config/db');
const imageRoutes = require('./routes/imageRoutes');

const app = express();

// Connect to MongoDB (skip during tests — tests manage their own connection)
if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

app.use(cors());
app.use(express.json({ limit: '20mb' }));

// Routes
app.use('/api', imageRoutes);

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok' }));

// Centralised error handler
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
}

module.exports = app;
