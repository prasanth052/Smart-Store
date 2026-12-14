const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const userRoutes = require('./routes/User/userRoutes');
const productRoutes = require('./routes/Products/Product')
const cors = require('cors');
dotenv.config();
const app = express();

// Hosting platforms (Render, Railway, Fly) terminate TLS in front of the app;
// without this req.protocol is always "http" behind their proxy.
app.set('trust proxy', 1);

// Comma-separated list of allowed origins, e.g.
// CORS_ORIGIN=https://smart-store.vercel.app,https://smart-store.netlify.app
// Unset means "allow any origin", which is the old behaviour.
const allowedOrigins = (process.env.CORS_ORIGIN || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(cors(allowedOrigins.length ? { origin: allowedOrigins } : {}));
app.use(express.json()); // Required to parse JSON bodies

if (!process.env.MONGO_URI) {
    console.error('❌ MONGO_URI is not set — add it to .env locally or to the host\'s environment variables');
    process.exit(1);
}

// Without this every token would verify against an empty secret, so refuse to
// start rather than run with authentication that cannot be trusted.
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    console.error('❌ JWT_SECRET is missing or shorter than 32 characters - set a long random value');
    process.exit(1);
}

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err));

// Health check — hosting platforms ping this to tell a live instance from a
// crashed one, and it is the quickest way to confirm a deploy is up.
app.get('/health', (req, res) => {
    const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
    res.json({
        status: 'ok',
        database: states[mongoose.connection.readyState] || 'unknown',
        uptime: process.uptime()
    });
});

app.get('/', (req, res) => res.json({ message: 'Smart Store API' }));

app.use('/api/users', userRoutes); // Route setup User

app.use('/api/products', productRoutes); // Route setup Product

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
