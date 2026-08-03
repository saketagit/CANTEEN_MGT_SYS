const express = require("express");
const router = express.Router();

const { getAllTokens, getTokenById, addToken, updateToken, deleteToken } = require("../controller/canteen");
const { getMenuItems } = require("../controller/menu");

// GET - Menu Items
router.get("/menu", getMenuItems);

// GET - All Tokens
router.get("/tokens", getAllTokens);
router.get("/token/:id", getTokenById);
// POST - Add Token
router.post("/token", addToken);
router.put("/token/:id", updateToken);
router.delete("/token/:id", deleteToken);

module.exports = router;