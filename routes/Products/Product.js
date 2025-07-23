const express = require("express");
const router = express.Router();
const Product = require("../../models/products"); // your Mongoose model

// POST /api/products
router.post("/", async (req, res) => {
  try {
    const {
      productName, description, category, brand, basePrice, FullDesc,discount, stock, images, tags,  isActive, metaTitle,
      metaDescription, lowstockalert, Retrundays, Shippingcharges, freeShipping, Returanable, specifications } = req.body;// category-specific spec from frontend

    const productData = {
      productName, description, category, brand, basePrice,FullDesc, discount, stock, images,
      tags: Array.isArray(tags) ? tags : [], 
      isActive: !!isActive, metaTitle, metaDescription, lowstockalert, Retrundays, Shippingcharges, freeShipping: !!freeShipping,
      Returanable: !!Returanable
    };

    // ✅ Attach correct spec schema based on category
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
    res.status(400).json({
      error: 'Product creation failed',
      details: err.message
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
