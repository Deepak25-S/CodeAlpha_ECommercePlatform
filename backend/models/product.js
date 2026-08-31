const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    id: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    price: { type: Number, required: true },
    rating: { type: Number, default: 0 },
    image: { type: String, required: true },
    description: { type: String, default: 'Includes 1-year official manufacturer warranty and 7-day replacement.' },
    stock: { type: Number, default: 50 }
}, { timestamps: true });

module.exports = mongoose.model('Product', productSchema);