const express = require("express");
const router = express.Router();
const Bid = require("../models/Bid");

// GET SINGLE BID
router.get("/:bid_id", async (req, res) => {
  try {
    const bid = await Bid.findById(req.params.bid_id);
    if (!bid) return res.status(404).json({ error: "Bid not found" });

    res.json(bid);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

module.exports = router;
