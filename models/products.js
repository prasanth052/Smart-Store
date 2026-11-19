const mongoose = require('mongoose');
const Schema = require('./ProductSpecSchema');
const { text } = require('express');

const productSchema = new mongoose.Schema({
  // Basic Details
  productName: { type: String, required: true,field:"input" },
  category: { type: String, required: true, enum: ['mobile', 'clothes', 'shoes', 'laptop'] },
  brand: String,
  subcategory: { type: String, default: '',field:"select" },
  tags: { type: [String], default: [],field:"input"  }, // ✅ FIXED: Tags as array of strings
  FullDesc: { type: String, default: '',field:"desc"  },
  metaTitle: { type: String, default: '',field:"input" },
  metaDescription: { type: String, default: '',field:"textarea" },

  // Pricing & Stock
  basePrice: { type: Number, required: true,field:"input" },
  discount: { type: Number, default: 0,field:"input" },
  stock: { type: Number,field:"input" ,required: true, min: 0 },
  lowstockalert: { type: Number, default: 10,field:"input" ,required: true, },
  Retrundays: { type: Number, default: 0,field:"input" ,required: true, },
  Shippingcharges: { type: String, default: '' ,field:"input" ,required: true,}, // ✅ Only once
  freeShipping: { type: Boolean, default: false ,field:"input" ,required: true,},
  Returanable: { type: Boolean, default: false,field:"input" ,required: true, },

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
