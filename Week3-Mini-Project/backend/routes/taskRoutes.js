
const express = require("express");
const Task = require("../models/Task");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL TASKS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.userId })
            .sort({ createdAt: -1 });

        res.json(tasks);
    } catch (error) {
        res.status(500).json({ message: "Failed to fetch tasks" });
    }
});

// ADD NEW TASK
router.post("/", authMiddleware, async (req, res) => {
    try {
        const { title, description, priority, dueDate } = req.body;

        if (!title || !title.trim()) {
            return res.status(400).json({
                message: "Task title is required"
            });
        }

        const task = new Task({
            title,
            description,
            priority,
            dueDate: dueDate || null,
            user: req.userId
        });

        await task.save();

        res.status(201).json({
            message: "Task added successfully!",
            task
        });
    } catch (error) {
        res.status(500).json({ message: "Failed to add task" });
    }
});

// UPDATE TASK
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
        res.status(500).json({ message: "Failed to update task" });
    }
});

// DELETE TASK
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
        res.status(500).json({ message: "Failed to delete task" });
    }
});

module.exports = router;
