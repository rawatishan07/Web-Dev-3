require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const productRoutes = require('./routes/productRoutes');
const errorHandler = require('./middleware/errorHandler');

// Connect to MongoDB
connectDB();

const app = express();

// Body Parser Middleware
app.use(express.json());

// Root endpoint
app.get('/', (req, res) => {
  res.send({
    message: 'Welcome to Inventory & Data Management System API',
    endpoints: {
      getProducts: 'GET /api/products',
      createProduct: 'POST /api/products',
      getSingleProduct: 'GET /api/products/:id',
      updateProduct: 'PUT /api/products/:id',
      adjustStock: 'PATCH /api/products/:id/stock',
      deleteProduct: 'DELETE /api/products/:id',
      lowStockReport: 'GET /api/products/low-stock',
      categorySummary: 'GET /api/products/summary'
    }
  });
});

// API Routes
app.use('/api/products', productRoutes);

// Centralized Error Handling Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
