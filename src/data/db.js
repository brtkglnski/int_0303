const { MongoClient } = require('mongodb');

if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is missing.');
}

if (!process.env.DB_NAME) {
    throw new Error('DB_NAME is missing.');
}

const client = new MongoClient(process.env.MONGODB_URI);

let db;

async function connectDB() {
    await client.connect();
    db = client.db(process.env.DB_NAME);
}

function getDB() {
    if (!db) {
        throw new Error('Database is not connected yet.');
    }

    return db;
}

module.exports = { connectDB, getDB };
