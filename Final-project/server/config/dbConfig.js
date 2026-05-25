const mongoose = require('mongoose');
async function connectToMongoDatabase() {
    try {
        await mongoose.connect(process.env.CONNECTION_STRING);
        console.log('Connected to MongoDB');
    } catch (error) {
        console.error(error);
    }
}
module.exports = { connectToMongoDatabase };