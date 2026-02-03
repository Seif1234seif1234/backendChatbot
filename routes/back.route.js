const express = require("express");
const router = express.Router();

const { test, chatbot, getUserData, checkUser, addUser, getUser, getKey } = require("../controllers/back.controllers");

router.get("/test", test)
router.post("/bot", chatbot)
router.get("/getUserData", getUserData)
router.get("/checkUser", checkUser)
router.post("/addUser", addUser)
router.post("/getUser", getUser)
router.get("/getKey", getKey)

module.exports = router;