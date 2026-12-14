/**
 * One-off fix: replace Unsplash image URLs (blocked on this network) with
 * placehold.co placeholders on all product documents. Non-Unsplash URLs are
 * left untouched.
 * Run with: node replace-unsplash-images.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const SPEC_FIELDS = ['mobileSpecs', 'clothesSpecs', 'shoesSpecs', 'laptopSpecs'];
const isUnsplash = (url) => typeof url === 'string' && url.includes('unsplash');

const placeholder = (label, i, size) =>
  `https://placehold.co/${size}?text=${encodeURIComponent(label)}-${i + 1}`;

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  const coll = mongoose.connection.db.collection('products');

  const docs = await coll
    .find({
      $or: [
        { images: /unsplash/ },
        { 'variants.images': /unsplash/ },
        ...SPEC_FIELDS.map((f) => ({ [`${f}.thumbnails`]: /unsplash/ })),
      ],
    })
    .toArray();

  let updated = 0;
  const failed = [];
  for (const d of docs) {
    const set = {};
    const label = (d.productName || 'product').replace(/[^\w\- ]/g, '').slice(0, 30);

    if (Array.isArray(d.images) && d.images.some(isUnsplash)) {
      set.images = d.images.map((u, i) => (isUnsplash(u) ? placeholder(label, i, '600x600') : u));
    }

    for (const f of SPEC_FIELDS) {
      if (!Array.isArray(d[f])) continue;
      d[f].forEach((item, idx) => {
        if (Array.isArray(item.thumbnails) && item.thumbnails.some(isUnsplash)) {
          const sku = item.sku || label;
          set[`${f}.${idx}.thumbnails`] = item.thumbnails.map((u, i) =>
            isUnsplash(u) ? placeholder(sku, i, '400x400') : u
          );
        }
      });
    }

    // Legacy "Footwear" docs: variants carry unsplash images, and the
    // collection validator requires thumbnails on every variant item.
    if (Array.isArray(d.variants)) {
      d.variants.forEach((v, idx) => {
        const sku = v.sku || label;
        if (Array.isArray(v.images) && v.images.some(isUnsplash)) {
          set[`variants.${idx}.images`] = v.images.map((u, i) =>
            isUnsplash(u) ? placeholder(sku, i, '600x600') : u
          );
        }
        if (!Array.isArray(v.thumbnails) || !v.thumbnails.length || v.thumbnails.some(isUnsplash)) {
          set[`variants.${idx}.thumbnails`] = [0, 1, 2, 3].map((i) =>
            placeholder(sku, i, '400x400')
          );
        }
      });
    }

    if (!Object.keys(set).length) continue;
    try {
      await coll.updateOne({ _id: d._id }, { $set: set });
      updated++;
      console.log(`updated: ${d.productName}`);
    } catch (e) {
      failed.push(`${d.productName}: ${e.message}`);
    }
  }

  console.log(`\n${updated} products updated, ${failed.length} failed`);
  if (failed.length) failed.forEach((f) => console.log('FAILED ' + f));
  const remaining = await coll.countDocuments({
    $or: [
      { images: /unsplash/ },
        { 'variants.images': /unsplash/ },
      ...SPEC_FIELDS.map((f) => ({ [`${f}.thumbnails`]: /unsplash/ })),
    ],
  });
  console.log(`products still referencing unsplash: ${remaining}`);
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error('Failed:', err.message);
  process.exit(1);
});
