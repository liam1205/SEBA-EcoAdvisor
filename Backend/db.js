const mongoose = require('mongoose');

const uri = `mongodb+srv://${process.env.MONGO_DB_USER}:${process.env.MONGO_DB_PASSWORD}@eco-advisor.zjvd8ns.mongodb.net/?retryWrites=true&w=majority&appName=eco-advisor`;
const clientOptions = {
    serverApi: { version: '1', strict: true, deprecationErrors: true },
};

const connectDB = async () => {
    try {
        await mongoose.connect(uri, clientOptions);
        console.log('✅ MongoDB verbunden');
    } catch (err) {
        console.error('❌ MongoDB-Verbindung fehlgeschlagen:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;
