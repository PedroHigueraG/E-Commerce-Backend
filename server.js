require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { sequelize } = require('./config/dbConnection'); // Import the Sequelize instance
const routes = require('./routes');
const AppError = require('./utils/appError');
const errorHandler = require('./middlewares/errorHandler');

const PORT = process.env.PORT || 5000;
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

// --- Sync Sequelize models with the database ---
sequelize.sync({ alter: true }) // 'alter: true' safely updates tables to match models
  .then(() => {
    console.log('✅ Database synchronized successfully.');
    
    // Start the server only after the DB is synced
    app.listen(PORT, () => {
      console.log(`🚀 Server is running in ${process.env.NODE_ENV} mode on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Unable to connect to the database:', err);
  });