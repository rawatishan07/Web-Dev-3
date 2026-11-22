# Assignment 3: Inventory and Data Management System

A clean, modular RESTful backend built with **Node.js**, **Express.js**, **MongoDB**, and **Mongoose** for managing a store or warehouse inventory catalogue.

---

## 📁 Project Structure

```
Web_Dev_Assignment_3/
├── config/
│   └── db.js                 # MongoDB connection using Mongoose
├── controllers/
│   └── productController.js  # Controller logic for all 8 API endpoints
├── middleware/
│   └── errorHandler.js       # Centralized error handling middleware
├── models/
│   └── Product.js            # Mongoose schema with validations & virtuals
├── routes/
│   └── productRoutes.js      # Express router endpoints
├── .env                      # Environment variables (port, DB URI)
├── .env.example              # Sample environment template
├── .gitignore                # Git ignore for node_modules and .env
├── package.json              # Project dependencies and npm scripts
├── seed.js                   # Database seeder with sample inventory data
├── server.js                 # Express server entry point
└── README.md                 # Project documentation and API guide
```

---

## 🚀 Getting Started

### 1. Prerequisites
- **Node.js** (v16+)
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas URI

### 2. Installation
Install project dependencies:
```bash
npm install
```

### 3. Environment Variables
Create or verify your `.env` file:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/inventory_db
```

### 4. Seed Database (Optional but Recommended)
Populate the database with 12 sample products across categories (Furniture, Stationery, Electronics, Apparel):
```bash
npm run seed
```

### 5. Start the Server
```bash
npm start
```
The server will start on `http://localhost:5000`.

---

## 🛠️ Technology Stack & Compliance
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB
- **ODM:** Mongoose (field-level validation, aggregation, virtuals)
- **Config:** dotenv
- *Strict adherence:* Zero third-party CMS, admin panels, or external boilerplate.

---

## 📋 API Endpoints Summary

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/products` | Create a new product with field validations |
| `GET` | `/api/products` | Get all products with filtering, sorting & pagination |
| `GET` | `/api/products/low-stock` | Low-stock alert report (`quantity <= reorderLevel`) |
| `GET` | `/api/products/summary` | Category-wise inventory summary (Aggregation pipeline) |
| `GET` | `/api/products/:id` | Get details of a single product |
| `PUT` | `/api/products/:id` | Update product details |
| `PATCH`| `/api/products/:id/stock` | Safely increment or decrement stock level |
| `DELETE`| `/api/products/:id` | Delete a product from inventory |

---

## 🧪 Detailed API Testing Guide

### 1. Create Product
- **Method:** `POST`
- **URL:** `http://localhost:5000/api/products`
- **Body (JSON):**
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens"
}
```
- **Response (201 Created):**
```json
{
  "_id": "6a547727f6123427d6e61d7c",
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 120,
  "quantity": 40,
  "reorderLevel": 20,
  "supplier": "Cello Pens",
  "createdAt": "2026-07-13T05:27:03.054Z",
  "updatedAt": "2026-07-13T05:27:03.054Z",
  "stockValue": 4800,
  "id": "6a547727f6123427d6e61d7c"
}
```

---

### 2. Get All Products (Filtering, Sorting & Pagination)
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/products?page=1&limit=10&sortBy=price&order=asc`
- **Supported Query Parameters:**
  - `page`: Page number (default: `1`)
  - `limit`: Items per page (default: `10`)
  - `search`: Case-insensitive search on product name or SKU
  - `category`: Filter by category (e.g. `category=Electronics`)
  - `minPrice` / `maxPrice`: Filter by price range
  - `sortBy`: Field to sort by (e.g. `price`, `quantity`, `createdAt`)
  - `order`: `asc` or `desc` (default: `desc`)
- **Response (200 OK):**
```json
{
  "total": 12,
  "page": 1,
  "totalPages": 2,
  "count": 10,
  "products": [ ... ]
}
```

---

### 3. Low-Stock Alert Report
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/products/low-stock`
- **Description:** Returns items whose current `quantity` is less than or equal to their `reorderLevel`.
- **Response (200 OK):**
```json
{
  "count": 4,
  "lowStockItems": [
    {
      "_id": "6a54767af6123427d6e61d76",
      "name": "Study Table",
      "sku": "FURN-TB-012",
      "category": "Furniture",
      "price": 3999,
      "quantity": 2,
      "reorderLevel": 4,
      "supplier": "IKEA India",
      "stockValue": 7998,
      "id": "6a54767af6123427d6e61d76"
    }
  ]
}
```

---

### 4. Category-Wise Summary (MongoDB Aggregation Pipeline)
- **Method:** `GET`
- **URL:** `http://localhost:5000/api/products/summary`
- **Description:** Aggregates catalogue data grouped by category, computing total items, total quantity, total inventory stock value, and average price per category.
- **Response (200 OK):**
```json
{
  "categories": 4,
  "summary": [
    {
      "_id": "Electronics",
      "totalItems": 4,
      "totalQuantity": 96,
      "totalStockValue": 875954,
      "avgPrice": 5346.75
    },
    {
      "_id": "Furniture",
      "totalItems": 3,
      "totalQuantity": 19,
      "totalStockValue": 44679,
      "avgPrice": 3599
    }
  ]
}
```

---

### 5. Safe Stock Adjustment (Restock / Sale)
- **Method:** `PATCH`
- **URL:** `http://localhost:5000/api/products/:id/stock`
- **Body (JSON):**
```json
{
  "change": 10
}
```
*(Use a negative value like `{"change": -5}` to record a sale; the server guards against negative inventory)*
- **Response (200 OK):**
```json
{
  "message": "Stock updated",
  "product": {
    "_id": "6a54767af6123427d6e61d76",
    "name": "Study Table",
    "sku": "FURN-TB-012",
    "category": "Furniture",
    "price": 3999,
    "quantity": 12,
    "reorderLevel": 4,
    "supplier": "IKEA India",
    "stockValue": 47988,
    "id": "6a54767af6123427d6e61d76"
  }
}
```

---

### 6. Update Product Details
- **Method:** `PUT`
- **URL:** `http://localhost:5000/api/products/:id`
- **Body (JSON):**
```json
{
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 140,
  "quantity": 60
}
```
- **Response (200 OK):**
```json
{
  "_id": "6a547727f6123427d6e61d7c",
  "name": "Gel Pen Pack of 15",
  "sku": "STNY-PN-713",
  "category": "Stationery",
  "price": 140,
  "quantity": 60,
  "reorderLevel": 20,
  "supplier": "Cello Pens",
  "stockValue": 8400,
  "id": "6a547727f6123427d6e61d7c"
}
```

---

### 7. Delete Product
- **Method:** `DELETE`
- **URL:** `http://localhost:5000/api/products/:id`
- **Response (200 OK):**
```json
{
  "message": "Product deleted",
  "id": "6a547727f6123427d6e61d7c"
}
```

---

## 🛡️ Centralized Error Handling
Errors are captured and formatted uniformly:
- **Validation Errors:** Returns HTTP `400` with descriptive validation messages.
- **Duplicate Key (SKU) Errors:** Returns HTTP `400` alerting about duplicate fields.
- **Invalid ID Format (CastError):** Returns HTTP `400` (`Invalid ID format`).
- **Insufficient Stock:** Returns HTTP `400` if reduction exceeds available stock.
- **Not Found:** Returns HTTP `404` (`Product not found`).
