const mongoose = require("mongoose");
const Task = require("../models/task");

const getTasks = async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user.id }).sort({ dueDate: 1 });

        return res.status(200).json({
            success: true,
            message: "Tasks fetched successfully",
            data: tasks
        });
    } catch (error) {
        console.error("Task retrieval error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tasks"
        });
    }
};

const createTask = async (req, res) => {
    try {
        const { title, description, dueDate, priority } = req.body;

        const task = await Task.create({
            title,
            description,
            dueDate,
            priority,
            user: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Task created successfully",
            data: task
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Task creation error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to create task"
        });
    }
};

const updateTask = async (req, res) => {
    try {
        const { title, description, dueDate, priority } = req.body;
        const updates = {};

        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (dueDate !== undefined) updates.dueDate = dueDate;
        if (priority !== undefined) updates.priority = priority;

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one task field to update"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task updated successfully",
            data: task
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Task update error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update task"
        });
    }
};

const updateTaskStatus = async (req, res) => {
    try {
        const { status } = req.body;

        if (!["Pending", "Completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be Pending or Completed"
            });
        }

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, user: req.user.id },
            { $set: { status } },
            { new: true, runValidators: true }
        );

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: `Task marked as ${status.toLowerCase()}`,
            data: task
        });
    } catch (error) {
        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        console.error("Task status update error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to update task status"
        });
    }
};

const deleteTask = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        const task = await Task.findOneAndDelete({
            _id: req.params.id,
            user: req.user.id
        });

        if (!task) {
            return res.status(404).json({
                success: false,
                message: "Task not found"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Task deleted successfully"
        });
    } catch (error) {
        console.error("Task deletion error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete task"
        });
    }
};

module.exports = { getTasks, createTask, updateTask, updateTaskStatus, deleteTask };
