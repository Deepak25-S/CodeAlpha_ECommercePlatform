const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const Product = require('./models/product');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initial Inventory Seed Data (Prices in INR ₹)
const SEED_PRODUCTS = [
    { id: "p1", name: "Noise-Canceling Headphones", category: "electronics", price: 14999.00, rating: 4.8, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500" },
    { id: "p2", name: "Mechanical Gaming Keyboard", category: "electronics", price: 6499.00, rating: 4.6, image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500" },
    { id: "p3", name: "Minimalist Leather Watch", category: "accessories", price: 8999.00, rating: 4.7, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500" },
    { id: "p4", name: "Insulated Stainless Bottle", category: "home", price: 1499.00, rating: 4.4, image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500" },
    { id: "p5", name: "Organic Cotton Pullover Hoodie", category: "fashion", price: 2999.00, rating: 4.5, image: "https://images.unsplash.com/photo-1556905055-8f358a7a47b2?w=500" },
    { id: "p6", name: "Ergonomic Desk Lamp", category: "home", price: 2499.00, rating: 4.2, image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=500" },
    { id: "p7", name: "Wireless Bluetooth Earbuds", category: "electronics", price: 4999.00, rating: 4.3, image: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500" },
    { id: "p8", name: "Classic Denim Jacket", category: "fashion", price: 3999.00, rating: 4.6, image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500" }
];

// Seed DB function
async function seedDatabase() {
    const count = await Product.countDocuments();
    if (count === 0) {
        await Product.insertMany(SEED_PRODUCTS);
        console.log('✅ Inventory database seeded with initial products.');
    }
}

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
});

// Database Connection & Server Launch
mongoose.connect(process.env.MONGO_URI)
    .then(async () => {
        console.log('✅ Connected to MongoDB');
        await seedDatabase();
        app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
    })
    .catch(err => console.error('❌ MongoDB Connection Error:', err));