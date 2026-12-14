const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bodyParser = require('body-parser'); 
const userRoutes = require('./routes/User/userRoutes');
const productRoutes = require('./routes/Products/Product')
const cors = require('cors');
dotenv.config();
const app = express();
app.use(cors());
app.use(express.json()); // Required to parse JSON bodies
app.use(bodyParser.json());  // Required for POST/PUT requests

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch((err) => console.error('❌ MongoDB Connection Error:', err));

app.use('/api/users', userRoutes); // Route setup User

app.use('/api/products', productRoutes); // Route setup Product

const PORT = process.env.PORT || 5050;
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
});
