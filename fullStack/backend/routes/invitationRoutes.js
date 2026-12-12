const express = require("express");
const router = express.Router();
const authmiddleware = require("../middleware/authmiddleware");
const {
    getReceivedInvitations,
    sendInvitation,
    respondToInvitation
} = require("../controller/invitationController");

router.use(authmiddleware);

router.get("/received", getReceivedInvitations);
router.post("/", sendInvitation);
router.put("/:id", respondToInvitation);

module.exports = router;
