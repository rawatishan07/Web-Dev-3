require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

const sampleProducts = [
  {
    name: 'Study Table',
    sku: 'FURN-TB-012',
    category: 'Furniture',
    price: 3999,
    quantity: 2,
    reorderLevel: 4,
    supplier: 'IKEA India'
  },
  {
    name: 'Office Chair',
    sku: 'FURN-CH-005',
    category: 'Furniture',
    price: 5499,
    quantity: 3,
    reorderLevel: 5,
    supplier: 'Godrej Interio'
  },
  {
    name: 'Table Lamp',
    sku: 'FURN-LP-019',
    category: 'Furniture',
    price: 1299,
    quantity: 14,
    reorderLevel: 8,
    supplier: 'Philips India'
  },
  {
    name: 'Gel Pen Pack of 15',
    sku: 'STNY-PN-713',
    category: 'Stationery',
    price: 120,
    quantity: 40,
    reorderLevel: 20,
    supplier: 'Cello Pens'
  },
  {
    name: 'Notebook Hardcover',
    sku: 'STNY-NB-008',
    category: 'Stationery',
    price: 250,
    quantity: 80,
    reorderLevel: 30,
    supplier: 'Classmate'
  },
  {
    name: 'Desk Organizer',
    sku: 'STNY-DO-009',
    category: 'Stationery',
    price: 450,
    quantity: 8,
    reorderLevel: 15,
    supplier: 'Solo Supplies'
  },
  {
    name: 'Wireless Mouse',
    sku: 'ELEC-MS-101',
    category: 'Electronics',
    price: 899,
    quantity: 25,
    reorderLevel: 10,
    supplier: 'Logitech India'
  },
  {
    name: 'Mechanical Keyboard',
    sku: 'ELEC-KB-202',
    category: 'Electronics',
    price: 2999,
    quantity: 15,
    reorderLevel: 5,
    supplier: 'Keychron'
  },
  {
    name: 'USB-C Hub',
    sku: 'ELEC-HB-303',
    category: 'Electronics',
    price: 1499,
    quantity: 6,
    reorderLevel: 10,
    supplier: 'Anker India'
  },
  {
    name: 'Gaming Monitor',
    sku: 'ELEC-MN-404',
    category: 'Electronics',
    price: 15990,
    quantity: 50,
    reorderLevel: 10,
    supplier: 'Dell India'
  },
  {
    name: 'Cotton T-Shirt',
    sku: 'APPL-TS-001',
    category: 'Apparel',
    price: 699,
    quantity: 50,
    reorderLevel: 15,
    supplier: 'Zara Apparels'
  },
  {
    name: 'Denim Jacket',
    sku: 'APPL-JK-002',
    category: 'Apparel',
    price: 2099,
    quantity: 28,
    reorderLevel: 10,
    supplier: 'Levi Strauss'
  }
];

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing products
    await Product.deleteMany({});
    console.log('Existing products cleared.');

    // Insert sample products
    const inserted = await Product.insertMany(sampleProducts);
    console.log(`Successfully seeded ${inserted.length} sample products!`);

    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error.message);
    process.exit(1);
  }
};

seedData();
