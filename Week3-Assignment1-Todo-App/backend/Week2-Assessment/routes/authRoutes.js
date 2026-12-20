
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Check JWT secret
console.log(
    "AUTH ROUTES JWT SECRET:",
    Boolean(process.env.JWT_SECRET)
);

// REGISTER ROUTE
router.post("/register", async (req, res) => {
    console.log("REGISTER ROUTE HIT");

    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "User already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            name,
            email: normalizedEmail,
            password: hashedPassword
        });

        await user.save();

        return res.status(201).json({
            message: "User registered successfully!",
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("REGISTER ERROR:", error);

        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
});


// LOGIN ROUTE
router.post("/login", async (req, res) => {
    console.log("LOGIN ROUTE HIT");

    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Please provide email and password"
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        // Read JWT secret
        const secret = process.env.JWT_SECRET;

        console.log(
            "LOGIN JWT SECRET AVAILABLE:",
            Boolean(secret)
        );

        if (!secret) {
            return res.status(500).json({
                message: "JWT_SECRET is missing"
            });
        }

        // Create JWT token
        const token = jwt.sign(
            {
                userId: user._id.toString()
            },
            secret,
            {
                expiresIn: "1h"
            }
        );

        console.log("JWT TOKEN GENERATED SUCCESSFULLY");

        return res.status(200).json({
            message: "Login successful!",
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        console.error("LOGIN ERROR:", error);

        return res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
});

module.exports = router;
