const mongoose = require('mongoose')

const variantSchema = new mongoose.Schema({
    Gender: { type: String,default:'Unisex' },
    color: { type: String },
    size: { type: String },
    price: { type: Number, required: true },
    stock: { type: Number, default: 0 },
    sku: { type: String },
    images: [String], // Array of image URLs for each variant
}, { _id: false });

const reviewSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    name: String,
    rating: { type: Number, required: true },
    comment: String,
    createdAt: { type: Date, default: Date.now }
}, { _id: false });

const productSchema = new mongoose.Schema({
    productName: { type: String, required: true, trim: true },
    description: { type: String },
    category: { type: String, required: true },
    brand: { type: String },
    basePrice: { type: Number, required: true },
    discount: { type: Number, default: 0 }, // In percentage
    finalPrice: { type: Number }, // Auto-calculated using pre-save hook
    variants: [variantSchema], // Size/color variants
    stock: { type: Number, default: 0 },
    stockStatus: { type: String },
    images: [String], // General product images
    tags: [String], // SEO/search tags
    isFeatured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    rating: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    reviews: [reviewSchema],
    metaTitle: { type: String },
    metaDescription: { type: String },

}, {
    timestamps: true
});

productSchema.pre('save', function (next) {
    if (this.discount > 0) {
        this.finalPrice = Math.round(this.basePrice - (this.basePrice * this.discount / 100))
    } else {
        this.finalPrice = this.basePrice;
    }
    this.updatedAt = new Date();
    next();
});


const Product = mongoose.model('Product', productSchema);
module.exports = Product;