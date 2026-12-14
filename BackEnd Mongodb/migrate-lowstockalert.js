/**
 * One-off migration: rename the misspelled field `lowstackalert` to
 * `lowstockalert` on all existing product documents.
 * Tries a bulk rename with bypassDocumentValidation first (the collection
 * has a strict validator that some legacy docs no longer satisfy); falls
 * back to per-document renames and reports any that fail.
 * Run with: node migrate-lowstockalert.js
 */
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

async function migrate() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('MongoDB connected');
  const coll = mongoose.connection.db.collection('products');

  try {
    const r = await coll.updateMany(
      { lowstackalert: { $exists: true } },
      { $rename: { lowstackalert: 'lowstockalert' } },
      { bypassDocumentValidation: true }
    );
    console.log(`bypass rename ok: ${r.modifiedCount}/${r.matchedCount}`);
  } catch (e) {
    console.log(`bypass rename failed (${e.message}); trying per-document`);
    const docs = await coll
      .find({ lowstackalert: { $exists: true } }, { projection: { productName: 1 } })
      .toArray();
    let ok = 0;
    const failed = [];
    for (const d of docs) {
      try {
        await coll.updateOne({ _id: d._id }, { $rename: { lowstackalert: 'lowstockalert' } });
        ok++;
      } catch (err) {
        failed.push(d.productName || String(d._id));
      }
    }
    console.log(`renamed: ${ok}, failed: ${failed.length}`);
    if (failed.length) console.log('failing docs: ' + failed.join(' | '));
  }

  const stillOld = await coll.countDocuments({ lowstackalert: { $exists: true } });
  const nowNew = await coll.countDocuments({ lowstockalert: { $exists: true } });
  console.log(`remaining old-field docs: ${stillOld}, new-field docs: ${nowNew}`);
  await mongoose.disconnect();
}

migrate().catch((err) => {
  console.error('Migration failed:', err.message);
  process.exit(1);
});
