const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const AppError = require('./utils/appError');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

// --- Middleware ---
app.use(cors());
app.use(express.json());
app.use('/api', routes);

// --- Basic Health Check Route ---
app.get('/', (req, res) => {
  res.send('E-commerce API is running!');
});

// --- 404 Handler for unmatched routes ---
app.use((req, res, next) => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
});

// --- Global Error Handler (must be registered last) ---
app.use(errorHandler);

module.exports = app;
