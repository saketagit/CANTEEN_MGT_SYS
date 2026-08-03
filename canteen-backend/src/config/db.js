const { MongoClient } = require("mongodb");
require("dotenv").config();

const uri = process.env.MONGO_URI || "mongodb://localhost:27017";
const client = new MongoClient(uri);

let dbInstance = null;

async function connectDB() {
    if (dbInstance) {
        return dbInstance;
    }
    try {
        await client.connect();
        console.log("MongoDB Connected Successfully");
        dbInstance = client.db("canteenDB");
        return dbInstance;
    } catch (error) {
        console.error("Database Connection Error:", error);
        throw error;
    }
}

module.exports = connectDB;