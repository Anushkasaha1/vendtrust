const express = require("express");
const router = express.Router();
const auth = require("../middlewares/auth");

const { createBid, getAllBids, getBidById } = require("../controllers/biddingController");

router.post("/create", auth, createBid);
router.post("/", auth, createBid); // Alternative endpoint
router.get("/all", getAllBids);
router.get("/open", getAllBids); // Alternative endpoint
router.get("/:bid_id", getBidById);

module.exports = router;