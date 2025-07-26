const express = require("express");
const router = express.Router();
const Product = require("../../models/products"); // your Mongoose model
const extractDescriptions = require('../../Function/extractError');



router.post("/", async (req, res) => {
  try {
    const {
      productName, description, category, brand, basePrice, FullDesc, discount, stock,
      images, tags, isActive, metaTitle, metaDescription, lowstockalert, Retrundays,
      Shippingcharges, freeShipping, Returanable, specifications
    } = req.body;

    // ✅ Manual pre-validation for images
    if (!Array.isArray(images) || images.length < 1) {
      return res.status(400).json({
        error: 'Validation failed',
        details: ['images must be an array of exactly 1 items']
      });
    }

    const productData = {
      productName, description, category, brand, basePrice, FullDesc, discount, stock, images,
      tags: Array.isArray(tags) ? tags : [],
      isActive: !!isActive, metaTitle, metaDescription, lowstockalert, Retrundays,
      Shippingcharges, freeShipping: !!freeShipping, Returanable: !!Returanable
    };

    switch (category?.toLowerCase()) {
      case 'mobile':
        productData.mobileSpecs = specifications;
        break;
      case 'clothes':
        productData.clothesSpecs = specifications;
        break;
      case 'shoes':
        productData.shoesSpecs = specifications;
        break;
      case 'laptop':
        productData.laptopSpecs = specifications;
        break;
      default:
        return res.status(400).json({ error: 'Unsupported or missing category' });
    }

    const newProduct = new Product(productData);
    await newProduct.save();

    res.status(201).json({ message: 'Product created successfully', product: newProduct });
} catch (err) {
  console.error(err);

  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'Mongoose validation failed',
      details: Object.values(err.errors).map(e => e.message)
    });
  }

  if (err.message?.includes('Document failed validation')) {
    const schemaErrors = extractDescriptions(err.errInfo?.details?.schemaRulesNotSatisfied);
    return res.status(400).json({
      error: 'MongoDB schema validation failed',
      details: schemaErrors.length ? schemaErrors : ['Document failed validation']
    });
  }

  return res.status(500).json({
    error: 'Unknown error',
    message: err.message
  });
}


});


router.get("/", async (req, res) => {
  try {
    const users = await Product.find();
    res.json(users);
  } catch (error) {
    res.json({ message: error.message });
  }
});

router.get("/productfilterbyCatg", async (req, res) => {
  try {
    const { category } = req.query
    if (!category) {
      return res.status(400).json({ message: "Category is required" });
    }
    const users = await Product.find({ category: category });
    res.json(users);
  } catch (error) {
    res.json({ message: error.message });
  }
});

router.post("/updateproduct", async (req, res) => {
  try {
    const { id, ...updateData } = req.body;
    if (!id) {
      return res.status(400).json({ error: "Product ID is required." });
    }
    const updateProduct = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
    if (!updateProduct) {
      return res.status(404).json({ error: "Product not found." });
    }
    res.json({
      message: "Product updated successfully",
      product: updateProduct,
    });
  } catch (error) { }
});
module.exports = router;
