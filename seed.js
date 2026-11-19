/**
 * Seed script — populates the users and products collections with sample data.
 * Run with: node seed.js
 * It only INSERTS records; it never deletes existing data.
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');
const Product = require('./models/products');

dotenv.config();

const thumbs = (name) => [
  `https://placehold.co/400x400?text=${name}-1`,
  `https://placehold.co/400x400?text=${name}-2`,
  `https://placehold.co/400x400?text=${name}-3`,
  `https://placehold.co/400x400?text=${name}-4`,
];

const users = [
  { name: 'Admin User', email: 'admin@smartstore.com', password: 'Admin@123' },
  { name: 'Prasanth K', email: 'prasanth@smartstore.com', password: 'Prasanth@123' },
  { name: 'Demo Customer', email: 'demo@smartstore.com', password: 'Demo@123' },
];

const products = [
  // ---------- MOBILE ----------
  {
    productName: 'Samsung Galaxy S24 Ultra',
    category: 'mobile', brand: 'Samsung', subcategory: 'flagship',
    tags: ['smartphone', '5g', 'android', 'flagship'],
    FullDesc: 'Samsung Galaxy S24 Ultra with Snapdragon 8 Gen 3, 200MP camera and S-Pen support.',
    metaTitle: 'Samsung Galaxy S24 Ultra - Smart Store',
    metaDescription: 'Buy Samsung Galaxy S24 Ultra online at the best price.',
    basePrice: 129999, discount: 10, stock: 50, lowstockalert: 10,
    Retrundays: 7, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=S24-Ultra'],
    mobileSpecs: [{
      sku: 'MOB-S24U-BLK-256', processor: 'Snapdragon 8 Gen 3', color: 'Titanium Black',
      ram: '12GB', storage: '256GB', displaySize: '6.8 inch QHD+ AMOLED', refreshRate: '120Hz',
      megapixels: '200MP', lenses: 'Quad (200+50+12+10)', computationalPhotography: 'Yes',
      tofSensor: 'Yes', batteryCapacity: '5000mAh', fastCharging: '45W', batteryType: 'Li-Ion',
      support5g: 'Yes', wifi: 'Wi-Fi 7', bluetooth: '5.3', gps: 'Yes', irBlaster: 'No',
      os: 'Android 14 (One UI 6.1)', biometric: 'Ultrasonic Fingerprint + Face',
      aiFeatures: 'Galaxy AI', buildQuality: 'Titanium frame, Gorilla Armor',
      waterResistance: 'IP68', thumbnails: thumbs('S24U'),
    }],
  },
  {
    productName: 'iPhone 15 Pro',
    category: 'mobile', brand: 'Apple', subcategory: 'flagship',
    tags: ['smartphone', '5g', 'ios'],
    FullDesc: 'Apple iPhone 15 Pro with A17 Pro chip, titanium design and USB-C.',
    metaTitle: 'iPhone 15 Pro - Smart Store',
    metaDescription: 'Buy iPhone 15 Pro online at the best price.',
    basePrice: 134900, discount: 5, stock: 35, lowstockalert: 8,
    Retrundays: 7, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=iPhone-15-Pro'],
    mobileSpecs: [{
      sku: 'MOB-IP15P-NAT-128', processor: 'A17 Pro', color: 'Natural Titanium',
      ram: '8GB', storage: '128GB', displaySize: '6.1 inch Super Retina XDR', refreshRate: '120Hz',
      megapixels: '48MP', lenses: 'Triple (48+12+12)', computationalPhotography: 'Yes',
      tofSensor: 'LiDAR', batteryCapacity: '3274mAh', fastCharging: '20W', batteryType: 'Li-Ion',
      support5g: 'Yes', wifi: 'Wi-Fi 6E', bluetooth: '5.3', gps: 'Yes', irBlaster: 'No',
      os: 'iOS 17', biometric: 'Face ID', aiFeatures: 'Apple Intelligence ready',
      buildQuality: 'Titanium frame', waterResistance: 'IP68', thumbnails: thumbs('IP15P'),
    }],
  },
  // ---------- LAPTOP ----------
  {
    productName: 'Dell XPS 15',
    category: 'laptop', brand: 'Dell', subcategory: 'ultrabook',
    tags: ['laptop', 'windows', 'creator'],
    FullDesc: 'Dell XPS 15 with Intel Core i7 13th Gen, RTX 4050 and OLED display.',
    metaTitle: 'Dell XPS 15 - Smart Store',
    metaDescription: 'Buy Dell XPS 15 online at the best price.',
    basePrice: 164990, discount: 12, stock: 20, lowstockalert: 5,
    Retrundays: 10, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=XPS-15'],
    laptopSpecs: [{
      sku: 'LAP-XPS15-I7-16', processor: 'Intel Core i7-13700H', ram: '16GB DDR5',
      Memory: '512GB NVMe SSD', screensize: '15.6 inch', graphics: 'NVIDIA RTX 4050 6GB',
      battery: '86Wh', bluetooth: '5.3', os: 'Windows 11 Home',
      dimension: '344 x 230 x 18 mm', weight: '1.86 kg', resolution: '3456x2160 OLED',
      slot: '2x Thunderbolt 4, 1x USB-C', thumbnails: thumbs('XPS15'),
    }],
  },
  {
    productName: 'MacBook Air M3',
    category: 'laptop', brand: 'Apple', subcategory: 'ultrabook',
    tags: ['laptop', 'macos', 'm3'],
    FullDesc: 'Apple MacBook Air 13-inch with M3 chip, all-day battery life.',
    metaTitle: 'MacBook Air M3 - Smart Store',
    metaDescription: 'Buy MacBook Air M3 online at the best price.',
    basePrice: 114900, discount: 8, stock: 25, lowstockalert: 5,
    Retrundays: 10, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=MacBook-Air-M3'],
    laptopSpecs: [{
      sku: 'LAP-MBA-M3-8-256', processor: 'Apple M3 (8-core CPU)', ram: '8GB Unified',
      Memory: '256GB SSD', screensize: '13.6 inch', graphics: 'Apple M3 10-core GPU',
      battery: '52.6Wh (18 hrs)', bluetooth: '5.3', os: 'macOS Sonoma',
      dimension: '304 x 215 x 11.3 mm', weight: '1.24 kg', resolution: '2560x1664 Liquid Retina',
      slot: '2x Thunderbolt, MagSafe 3', thumbnails: thumbs('MBA-M3'),
    }],
  },
  // ---------- CLOTHES ----------
  {
    productName: 'Men Slim Fit Casual Shirt',
    category: 'clothes', brand: 'Allen Solly', subcategory: 'shirts',
    tags: ['men', 'shirt', 'casual'],
    FullDesc: 'Premium cotton slim-fit casual shirt for men, full sleeve.',
    metaTitle: 'Men Slim Fit Casual Shirt - Smart Store',
    metaDescription: 'Buy men casual shirts online at the best price.',
    basePrice: 1499, discount: 20, stock: 120, lowstockalert: 15,
    Retrundays: 15, Shippingcharges: '49', freeShipping: false, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=Casual-Shirt'],
    clothesSpecs: [{
      sku: 'CLO-SHIRT-BLU-M', fabric: 'Cotton', size: 'M', material: '100% Cotton',
      color: 'Blue', fitType: 'Slim Fit', sleeveType: 'Full Sleeve', neckType: 'Spread Collar',
      thumbnails: thumbs('Shirt-Blue'),
    }],
  },
  {
    productName: 'Women Printed Kurta',
    category: 'clothes', brand: 'Biba', subcategory: 'kurtas',
    tags: ['women', 'kurta', 'ethnic'],
    FullDesc: 'Rayon printed straight kurta for women, 3/4 sleeve.',
    metaTitle: 'Women Printed Kurta - Smart Store',
    metaDescription: 'Buy women kurtas online at the best price.',
    basePrice: 1199, discount: 25, stock: 80, lowstockalert: 10,
    Retrundays: 15, Shippingcharges: '49', freeShipping: false, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=Printed-Kurta'],
    clothesSpecs: [{
      sku: 'CLO-KURTA-RED-L', fabric: 'Rayon', size: 'L', material: 'Rayon',
      color: 'Red', fitType: 'Straight', sleeveType: '3/4 Sleeve', neckType: 'Round Neck',
      thumbnails: thumbs('Kurta-Red'),
    }],
  },
  // ---------- SHOES ----------
  {
    productName: 'Nike Air Max 270',
    category: 'shoes', brand: 'Nike', subcategory: 'sneakers',
    tags: ['shoes', 'sneakers', 'running'],
    FullDesc: 'Nike Air Max 270 with large Air unit for all-day comfort.',
    metaTitle: 'Nike Air Max 270 - Smart Store',
    metaDescription: 'Buy Nike Air Max 270 online at the best price.',
    basePrice: 12995, discount: 15, stock: 60, lowstockalert: 10,
    Retrundays: 14, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=Air-Max-270'],
    shoesSpecs: [{
      sku: 'SHO-AM270-BLK-9', shoeSize: '9', material: 'Mesh + Synthetic',
      color: 'Black/White', soleType: 'Air Max Rubber', thumbnails: thumbs('AM270'),
    }],
  },
  {
    productName: 'Adidas Ultraboost Light',
    category: 'shoes', brand: 'Adidas', subcategory: 'running',
    tags: ['shoes', 'running', 'boost'],
    FullDesc: 'Adidas Ultraboost Light running shoes with BOOST midsole.',
    metaTitle: 'Adidas Ultraboost Light - Smart Store',
    metaDescription: 'Buy Adidas Ultraboost online at the best price.',
    basePrice: 16999, discount: 18, stock: 45, lowstockalert: 8,
    Retrundays: 14, Shippingcharges: '0', freeShipping: true, Returanable: true,
    stockStatus: 'in-stock',
    images: ['https://placehold.co/600x600?text=Ultraboost'],
    shoesSpecs: [{
      sku: 'SHO-UBL-WHT-10', shoeSize: '10', material: 'Primeknit',
      color: 'Cloud White', soleType: 'BOOST + Continental Rubber', thumbnails: thumbs('UBL'),
    }],
  },
];

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');

  // Users — skip any email that already exists
  for (const u of users) {
    const exists = await User.findOne({ email: u.email });
    if (exists) {
      console.log(`user skipped (exists): ${u.email}`);
    } else {
      await User.create(u);
      console.log(`user created: ${u.email}`);
    }
  }

  // Products — skip any productName that already exists
  for (const p of products) {
    const exists = await Product.findOne({ productName: p.productName });
    if (exists) {
      console.log(`product skipped (exists): ${p.productName}`);
    } else {
      await Product.create(p);
      console.log(`product created: ${p.productName} [${p.category}]`);
    }
  }

  const userCount = await User.countDocuments();
  const productCount = await Product.countDocuments();
  console.log(`\nDone. users: ${userCount}, products: ${productCount}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});
