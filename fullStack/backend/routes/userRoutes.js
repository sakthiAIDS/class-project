const express = require("express")
const router = express.Router();

const {registerUser, loginuser,getusers} = require("../controller/userController")

router.post("/register",registerUser);
router.post("/login",loginuser);
router.get("/getusers",getusers);

module.exports = router;