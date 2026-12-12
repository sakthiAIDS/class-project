const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const { getTasks, createTask, updateTask, updateTaskStatus, deleteTask } = require("../controller/taskController");

router.use(authmiddleware);

router.get("/", getTasks);
router.post("/", createTask);
router.put("/:id", updateTask);
router.patch("/:id/status", updateTaskStatus);
router.delete("/:id", deleteTask);

module.exports = router;
