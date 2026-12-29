const mysql = require("mysql2/promise");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: process.env.DB_PASSWORD,
    database: "college_db",
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10
});

module.exports = db;
