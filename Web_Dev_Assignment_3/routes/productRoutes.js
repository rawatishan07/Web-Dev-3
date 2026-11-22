const express = require('express');
const router = express.Router();
const {
  createProduct,
  getProducts,
  getLowStockProducts,
  getCategorySummary,
  getProductById,
  updateProduct,
  updateStock,
  deleteProduct
} = require('../controllers/productController');

// Static / specialized routes (must be declared BEFORE :id)
router.get('/low-stock', getLowStockProducts);
router.get('/summary', getCategorySummary);

// Collection routes
router.route('/')
  .post(createProduct)
  .get(getProducts);

// Individual product routes
router.route('/:id')
  .get(getProductById)
  .put(updateProduct)
  .delete(deleteProduct);

// Stock adjustment route
router.patch('/:id/stock', updateStock);

module.exports = router;
