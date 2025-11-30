// DB config
const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "anu4321@",
    database: process.env.DB_NAME || "vendtrust",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test connection on startup
db.getConnection()
    .then(connection => {
        console.log("✅ Database connected successfully");
        connection.release();
    })
    .catch(err => {
        console.error("❌ Database connection error:", err.message);
        console.error("Please check:");
        console.error("1. MySQL server is running");
        console.error("2. Database credentials are correct");
        console.error("3. Database 'vendtrust' exists");
        console.error("4. User has proper permissions");
    });

module.exports = db;
