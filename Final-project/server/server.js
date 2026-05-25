const express = require('express');
const {rateLimit} = require('express-rate-limit');
const dotenv = require('dotenv');
const path = require('path');
dotenv.config();
const app = express();
const port = process.env.PORT;
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.listen(port, function() {
    console.log(`Server is running on port ${port}`);
});
const cors = require('cors');
const { connectToMongoDatabase } = require('./config/dbConfig');
app.use(cors({origin: process.env.BASE_URL_CLIENT}));
app.use(rateLimit({limit: 1000, windowMs: 15*60*1000})); // 1000 requests per 15 minutes
app.get('/', (req, res) => {
    res.send('Hello World!');
});
connectToMongoDatabase();
app.use ('/api/v1/auth', require('./routes/auth.route.js'));
app.use ('/api/v1/post', require('./routes/post.route.js'));
app.use ('/api/v1/friend', require('./routes/friend.route.js'));