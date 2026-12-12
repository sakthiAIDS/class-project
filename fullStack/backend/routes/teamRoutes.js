const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const { getTeams, createTeam, updateTeam, deleteTeam } = require("../controller/teamController");

router.use(authmiddleware);

router.get("/", getTeams);
router.post("/", createTeam);
router.put("/:id", updateTeam);
router.delete("/:id", deleteTeam);

module.exports = router;
