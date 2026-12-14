const express = require("express");
const router = express.Router();
const Product = require("../../models/products"); // your Mongoose model
const extractDescriptions = require('../../Function/extractError');
const ProductSpecSchema = require('../../models/ProductSpecSchema'); // your Mongoose schema
const { requireAuth, requireAdmin } = require('../../middleware/auth');


// Reads stay public so the storefront works for signed-out shoppers;
// every write needs an admin token.
router.post("/", requireAuth, requireAdmin, async (req, res) => {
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
    // A failed DB query is a server error — never answer it with HTTP 200.
    res.status(500).json({ message: error.message });
  }
});


const schemaMap = {
  mobile: ProductSpecSchema.mobile,
  clothes: ProductSpecSchema.clothes,
  shoes: ProductSpecSchema.shoes,
  laptop: ProductSpecSchema.laptop
};

router.get("/productfilterbyCatg", (req, res) => {
  const { category } = req.query;

  if (!category || !schemaMap[category.toLowerCase()]) {
    return res.status(400).json({ message: "Invalid or missing category" });
  }

  // Get the Mongoose schema object
  const selectedSchema = schemaMap[category.toLowerCase()];


  // Get the schema keys
  const fieldNames = Object.keys(selectedSchema.paths).filter(
    key => key !== '_id' && key !== '__v'
  );

  res.json(fieldNames);
});

router.get("/ProductAddSchema", (req, res) => {
  try {
    const productSchema = Product.schema;

    const fieldNames = Object.keys(productSchema.paths)
      .filter(
        key =>
          key !== "_id" &&
          key !== "__v" &&
          key !== "mobileSpecs" &&
          key !== "clothesSpecs" &&
          key !== "shoesSpecs" &&
          key !== "laptopSpecs" &&
          key !== "createdAt" &&
          key !== "stockStatus" &&
          key !== "updatedAt"
      )
      .map(key => {
        const path = productSchema.paths[key];
        return {
          label: key,
          type: path.instance,
          required: path.isRequired || false,
          default: path.defaultValue,
          field: path.options.field || "input",
          enum: path.options.enum || null
        };
      });

    res.json(fieldNames); // send array directly
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to get product schema" });
  }
});


router.post("/updateproduct", requireAuth, requireAdmin, async (req, res) => {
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
  } catch (error) {
    // This catch used to be empty, so a thrown error sent no response at all
    // and the caller hung until it gave up. A malformed id was enough to
    // trigger it.
    if (error.name === 'CastError') {
      return res.status(400).json({ error: `Invalid product id: ${req.body.id}` });
    }

    if (error.name === 'ValidationError') {
      return res.status(400).json({
        error: 'Mongoose validation failed',
        details: Object.values(error.errors).map(e => e.message)
      });
    }

    return res.status(500).json({
      error: 'Could not update the product',
      message: error.message
    });
  }
});

router.delete("/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const deleted = await Product.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: "Product not found." });
    }
    res.json({
      message: "Product deleted successfully",
      product: deleted
    });
  } catch (error) {
    if (error.name === 'CastError') {
      return res.status(400).json({ error: `Invalid product id: ${req.params.id}` });
    }

    return res.status(500).json({
      error: 'Could not delete the product',
      message: error.message
    });
  }
});

module.exports = router;
