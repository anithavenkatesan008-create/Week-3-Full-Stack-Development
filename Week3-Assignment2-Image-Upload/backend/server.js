
const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.json());

// Create uploads folder
const uploadPath = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadPath)) {
    fs.mkdirSync(uploadPath);
}

// Make uploaded images accessible
app.use("/uploads", express.static(uploadPath));

// Multer storage configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

// Allow only image files
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"));
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter
});

// Image upload API
app.post("/api/upload", upload.single("image"), (req, res) => {
    if (!req.file) {
        return res.status(400).json({
            message: "Please select an image"
        });
    }

    res.status(200).json({
        message: "Image uploaded successfully!",
        imageUrl: `http://localhost:5001/uploads/${req.file.filename}`
    });
});

// Home route
app.get("/", (req, res) => {
    res.send("Assignment 2 Image Upload API is running!");
});

// Error handling
app.use((err, req, res, next) => {
    res.status(400).json({
        message: err.message
    });
});

// Start server on port 5001
app.listen(5001, () => {
    console.log("Image Upload Server running on port 5001");
});
