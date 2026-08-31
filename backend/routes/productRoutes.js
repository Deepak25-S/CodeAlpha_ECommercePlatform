const express = require('express');
const router = express.Router();
const Product = require('./models/Product');

// GET /api/products - Fetch all products with optional filters
router.get('/', async (req, res) => {
    try {
        const { category, maxPrice } = req.query;
        let query = {};

        if (category && category !== 'all') {
            query.category = category;
        }
        if (maxPrice) {
            query.price = { $lte: Number(maxPrice) };
        }

        const products = await Product.find(query);
        res.json({ success: true, count: products.length, data: products });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error retrieving products', error: error.message });
    }
});

// GET /api/products/:id - Fetch single product details
router.get('/:id', async (req, res) => {
    try {
        const product = await Product.findOne({ id: req.params.id });
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        res.json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching product', error: error.message });
    }
});

module.exports = router;