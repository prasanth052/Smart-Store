/**
 * Creates an administrator, or promotes an existing user to one.
 *
 * Credentials come from the environment so nothing lands in the repo or in
 * your shell history file:
 *
 *   ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase' node create-admin.js
 *
 * Signing up through the API always produces a customer, so this is the only
 * way an admin gets made.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = process.env.ADMIN_NAME || 'Administrator';

  if (!email || !password) {
    console.error('Set ADMIN_EMAIL and ADMIN_PASSWORD, for example:');
    console.error("  ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase' node create-admin.js");
    process.exit(1);
  }

  if (password.length < 12) {
    console.error('Choose a password of at least 12 characters.');
    process.exit(1);
  }

  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set.');
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);

  let user = await User.findOne({ email }).select('+password');
  if (user) {
    user.role = 'admin';
    user.password = password; // the model's pre-save hook hashes it
    await user.save();
    console.log(`Promoted ${email} to administrator and reset the password.`);
  } else {
    await User.create({ name, email, password, role: 'admin' });
    console.log(`Created administrator ${email}.`);
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
