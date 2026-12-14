const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  // select: false keeps the hash out of every query that does not explicitly
  // ask for it, so it cannot leak through a route that returns a user.
  password: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'customer'], default: 'customer' }
}, { timestamps: true });

// Hashing lives on the model rather than in a route, so every path that saves
// a user gets it — including scripts.
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  try {
    this.password = await bcrypt.hash(this.password, 12);
    next();
  } catch (err) {
    next(err);
  }
});

userSchema.methods.comparePassword = function (plainText) {
  // Only works when the document was loaded with .select('+password').
  return bcrypt.compare(plainText, this.password);
};

const User = mongoose.model('User', userSchema);
module.exports = User;
