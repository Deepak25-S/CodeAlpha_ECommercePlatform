const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    orderId: { type: String, required: true, unique: true },
    customer: {
        firstName: { type: String, required: true },
        lastName: { type: String, required: true },
        email: { type: String, required: true },
        address: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true }
    },
    items: [{
        id: String,
        name: String,
        price: Number,
        quantity: Number
    }],
    paymentMethod: { type: String, enum: ['upi', 'card', 'cod'], required: true },
    subtotal: { type: Number, required: true },
    gst: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, enum: ['PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED'], default: 'CONFIRMED' }
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);