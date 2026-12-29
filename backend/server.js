require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./db");
const path = require("path");
const app = express();
app.use(cors({
    origin: "https://arshidsruthi2006-hash.github.io"
}));
app.use(express.static(path.join(__dirname, "../frontend")));
app.use(express.json());

// Test MySQL connection
app.get("/api/db-check", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT DATABASE() AS database_name"
        );

        res.json({
            success: true,
            message: "MySQL connected successfully!",
            database: rows[0].database_name
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Database connection failed."
        });
    }
});

// Save customer details from the login form
app.post("/api/login", async (req, res) => {
    try {
        const fullName = req.body.fullName?.trim();
        const phone = req.body.phone?.trim();

        if (!fullName || !phone) {
            return res.status(400).json({
                success: false,
                message: "Please enter your name and phone number."
            });
        }

        const [existing] = await db.query(
            "SELECT customer_id FROM customers WHERE phone = ?",
            [phone]
        );

        let customerId;

        if (existing.length > 0) {
            customerId = existing[0].customer_id;

            await db.query(
                "UPDATE customers SET full_name = ? WHERE customer_id = ?",
                [fullName, customerId]
            );
        } else {
            const [result] = await db.query(
                "INSERT INTO customers (full_name, phone) VALUES (?, ?)",
                [fullName, phone]
            );

            customerId = result.insertId;
        }

        res.json({
            success: true,
            customerId,
            fullName
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to save customer."
        });
    }
});

// Save an order from the Order button
app.post("/api/orders", async (req, res) => {
    try {
        const customerId = Number(req.body.customerId);
        const orderItem = req.body.orderItem?.trim();

        if (!Number.isInteger(customerId) || customerId <= 0 || !orderItem) {
            return res.status(400).json({
                success: false,
                message: "Customer ID and product name are required."
            });
        }

        const [result] = await db.query(
            "INSERT INTO orders (customer_id, order_item) VALUES (?, ?)",
            [customerId, orderItem]
        );

        res.json({
            success: true,
            orderId: result.insertId,
            message: "Order saved successfully!"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Unable to save order."
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
