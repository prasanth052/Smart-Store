/**
 * One-off fix: replace placeholder images with real Pexels photos
 * (images.pexels.com is reachable on this network, unlike Unsplash).
 * Each product gets a primary photo plus 3 alternates for thumbnails.
 * Run with: node assign-real-images.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const px = (id, w = 600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}`;

// productName -> [primary, alt1, alt2, alt3] pexels photo ids
const photoMap = {
  'Nike Hells': [1020372, 1075747, 14187813, 11962354],
  'Puma White Sneakers': [1027130, 12210270, 10352336, 1478441],
  'Nike White Sneakers': [10352336, 1027130, 11870328, 1020372],
  'Nike Air Max': [1075747, 1478441, 1020372, 14187813],
  'Adidas White Sneakers': [12210270, 1027130, 10352336, 11870328],
  'Sparx Hells': [12252411, 11962354, 14187813, 1075747],
  'Nike Sports Shoe': [14187813, 1020372, 1478441, 12252411],
  'Nike Air Max 270': [1478441, 1075747, 1020372, 11870328],
  'Adidas Ultraboost Light': [11870328, 12210270, 11962354, 10352336],
  'Asian Red Slipper': [10070653, 10095862, 10625159, 11962354],
  "Men's Slim Fit Shirt": [10529038, 11735074, 13915356, 14428671],
  'Men Slim Fit Casual Shirt': [11100267, 10529038, 13915356, 14428671],
  'Women Printed Kurta': [14205210, 11629757, 14928074, 16049198],
  'Dell Inspiron 15': [1034650, 1181449, 13736497, 129205],
  'Dell XPS 15': [10655906, 11129922, 1181449, 13736497],
  'MacBook Air M3': [13323678, 129205, 16247542, 1034650],
  'iPhone 15 Pro': [10797395, 11216260, 12741170, 12794501],
  // Samsung Galaxy S24 Ultra keeps its existing real photo (handled below)
};

const SPEC_FIELDS = ['mobileSpecs', 'clothesSpecs', 'shoesSpecs', 'laptopSpecs'];
const isPlaceholder = (u) => typeof u === 'string' && u.includes('placehold.co');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  const coll = mongoose.connection.db.collection('products');
  const docs = await coll.find({}).toArray();

  let updated = 0;
  const skipped = [];
  for (const d of docs) {
    const ids = photoMap[d.productName];
    const set = {};

    if (ids) {
      const urls = ids.map((id) => px(id));
      const thumbs = ids.map((id) => px(id, 400));
      if (!Array.isArray(d.images) || !d.images.length || d.images.some(isPlaceholder)) {
        set.images = [urls[0], urls[1]];
      }
      for (const f of SPEC_FIELDS) {
        (Array.isArray(d[f]) ? d[f] : []).forEach((item, i) => {
          set[`${f}.${i}.thumbnails`] = thumbs;
        });
      }
      (Array.isArray(d.variants) ? d.variants : []).forEach((v, i) => {
        set[`variants.${i}.images`] = [urls[0]];
        set[`variants.${i}.thumbnails`] = thumbs;
      });
    } else {
      // No mapping (e.g. Samsung): keep real main image, but swap any
      // placeholder thumbnails for copies of the real image.
      const main = Array.isArray(d.images) && d.images.find((u) => !isPlaceholder(u));
      if (!main) { skipped.push(d.productName); continue; }
      for (const f of SPEC_FIELDS) {
        (Array.isArray(d[f]) ? d[f] : []).forEach((item, i) => {
          if (Array.isArray(item.thumbnails) && item.thumbnails.some(isPlaceholder)) {
            set[`${f}.${i}.thumbnails`] = [main, main, main, main];
          }
        });
      }
    }

    if (!Object.keys(set).length) continue;
    try {
      await coll.updateOne({ _id: d._id }, { $set: set });
      updated++;
      console.log(`updated: ${d.productName}`);
    } catch (e) {
      console.log(`FAILED ${d.productName}: ${e.message}`);
    }
  }

  console.log(`\n${updated} products updated; skipped (no mapping, no real image): ${skipped.join(', ') || 'none'}`);
  const remaining = await coll.countDocuments({ images: /placehold/ });
  console.log(`products still using placeholder main image: ${remaining}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
