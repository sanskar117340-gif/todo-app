const express = require("express");
const mongoose = require("mongoose");
const Task = require("../model/task");
const auth = require("../middleware/auth");

const router = express.Router();
const editableFields = ["title", "description", "isCompleted", "dueDate"];
router.use(auth);

const isObjectPayload = (body) =>
    body !== null && typeof body === "object" && !Array.isArray(body);

router.post("/", async (req, res, next) => {
    try {
        if (!isObjectPayload(req.body)) {
            return res.status(400).json({ message: "A JSON object is required" });
        }

        const task = await Task.create({
            owner: req.user.id,
            title: req.body.title,
            description: req.body.description,
            isCompleted: req.body.isCompleted,
            dueDate: req.body.dueDate
        });

        return res.status(201).json(task);
    } catch (error) {
        next(error);
    }
});

router.get("/", async (req, res, next) => {
    try {
        const filter = {};

        if (req.query.completed !== undefined) {
            if (req.query.completed !== "true" && req.query.completed !== "false") {
                return res.status(400).json({
                    message: "The completed query parameter must be true or false"
                });
            }

            filter.isCompleted = req.query.completed === "true";
        }

        const tasks = await Task.find({ ...filter, owner: req.user.id }).sort({ createdAt: -1 });
        return res.status(200).json(tasks);
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid task ID" });
        }

        const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        return res.status(200).json(task);
    } catch (error) {
        next(error);
    }
});

const updateTask = async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid task ID" });
        }

        if (!isObjectPayload(req.body)) {
            return res.status(400).json({ message: "A JSON object is required" });
        }

        const updates = {};
        for (const field of editableFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: `At least one editable field is required: ${editableFields.join(", ")}`
            });
        }

        const task = await Task.findOneAndUpdate(
            { _id: req.params.id, owner: req.user.id },
            updates,
            {
            new: true,
            runValidators: true
            }
        );
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        return res.status(200).json(task);
    } catch (error) {
        next(error);
    }
};

router.put("/:id", updateTask);
router.patch("/:id", updateTask);

router.delete("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ message: "Invalid task ID" });
        }

        const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user.id });
        if (!task) {
            return res.status(404).json({ message: "Task not found" });
        }

        return res.status(200).json({ message: "Task deleted successfully" });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
