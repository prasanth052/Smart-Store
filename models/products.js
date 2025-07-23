const mongoose = require('mongoose');
const Schema = require('./ProductSpecSchema');

const productSchema = new mongoose.Schema({
  // Basic Details
  productName: { type: String, required: true },
  category: { type: String, required: true },
  brand: String,
  subcategory: { type: String, default: '' },
  tags: { type: [String], default: [] }, // ✅ FIXED: Tags as array of strings
  FullDesc: { type: String, default: '' },
  metaTitle: { type: String, default: '' },
  metaDescription: { type: String, default: '' },

  // Pricing & Stock
  basePrice: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  stock: { type: Number, default: 0 },
  lowstackalert: { type: Number, default: 10 },
  Retrundays: { type: Number, default: 0 },
  Shippingcharges: { type: String, default: '' }, // ✅ Only once
  freeShipping: { type: Boolean, default: false },
  Returanable: { type: Boolean, default: false },

  stockStatus: String,

  // Images
  images: [String],

  // Category-specific Specs
  mobileSpecs: [{ type: Schema.mobile }],
  clothesSpecs: [{ type: Schema.clothes }],
  shoesSpecs: [{ type: Schema.shoes }],
  laptopSpecs: [{ type: Schema.laptop }],
}, {
  timestamps: true
});

const Product = mongoose.model('Product', productSchema);
module.exports = Product;
