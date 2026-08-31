const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');

// POST /api/orders - Process and store order
router.post(
    '/',
    [
        body('customer.firstName').trim().notEmpty().withMessage('First name is required'),
        body('customer.email').isEmail().withMessage('Valid email is required'),
        body('customer.address').notEmpty().withMessage('Address is required'),
        body('customer.pincode').isNumeric().isLength({ min: 6, max: 6 }).withMessage('Valid 6-digit PIN code required'),
        body('items').isArray({ min: 1 }).withMessage('Cart items cannot be empty'),
        body('paymentMethod').isIn(['upi', 'card', 'cod']).withMessage('Invalid payment method')
    ],
    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ success: false, errors: errors.array() });
        }

        try {
            const { customer, items, paymentMethod } = req.body;

            const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            const gst = subtotal * 0.18;
            const total = subtotal + gst;

            const newOrder = new Order({
                orderId: `ORD-IN-${Date.now()}`,
                customer,
                items,
                paymentMethod,
                subtotal,
                gst,
                total,
                status: 'CONFIRMED'
            });

            await newOrder.save();

            res.status(201).json({
                success: true,
                message: 'Order created successfully',
                order: newOrder
            });
        } catch (error) {
            res.status(500).json({ success: false, message: 'Order processing failed', error: error.message });
        }
    }
);

module.exports = router;