// const express = require('express');
// const Product = require('../models/Product');
// const { verifyToken } = require('./auth');
// const router = express.Router();

// // Get all products
// router.get('/', async (req, res) => {
//   try {
//     const products = await Product.find();
//     res.json(products);
//   } catch (err) {
//     res.status(500).json(err);
//   }
// });

// // Add product (admin only, but simplified)
// router.post('/', verifyToken, async (req, res) => {
//   try {
//     const product = new Product(req.body);
//     await product.save();
//     res.status(201).json(product);
//   } catch (err) {
//     res.status(400).json(err);
//   }
// });

// module.exports = router;