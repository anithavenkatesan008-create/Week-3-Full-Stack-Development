
const express = require("express");
const router = express.Router();

const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");

// Add a new task
router.post("/", authMiddleware, async (req, res) => {
    try {
        const task = new Task({
            ...req.body,
            user: req.userId
        });

        await task.save();

        res.status(201).json({
            message: "Task added successfully!",
            task
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get logged-in user's tasks
router.get("/", authMiddleware, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.userId });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update logged-in user's task
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.userId },
            req.body,
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task updated successfully!",
            task
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Delete logged-in user's task
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.userId
        });

        if (!task) {
            return res.status(404).json({
                message: "Task not found"
            });
        }

        res.json({
            message: "Task deleted successfully!"
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
