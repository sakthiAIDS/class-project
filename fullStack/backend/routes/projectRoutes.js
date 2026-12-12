const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const { getProjects, createProject, updateProject, deleteProject } = require("../controller/projectController");

router.use(authmiddleware);

router.get("/", getProjects);
router.post("/", createProject);
router.put("/:id", updateProject);
router.delete("/:id", deleteProject);

module.exports = router;
