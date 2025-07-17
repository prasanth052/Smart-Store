const express = require('express');
const router = express.Router();
const Product = require('../../models/products'); // your Mongoose model

// POST /api/products
router.post('/', async (req, res) => {
    try {
        const product = new Product(req.body);
        await product.save();
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ error: 'Product creation failed', details: err.message });
    }
});

router.get('/', async (req, res) => {
    try {
        const users = await Product.find();
        res.json(users);
    } catch (error) {
        res.json({ message: error.message });
    }
})

module.exports = router;
