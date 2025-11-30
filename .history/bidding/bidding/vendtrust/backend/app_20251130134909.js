// const express = require("express");
// const app = express();
// const cors = require("cors");
// const path = require("path");

// // Middleware
// app.use(cors());
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Serve frontend folder
// app.use(express.static(path.join(__dirname, "../frontend")));
// //app.use("/api/bids", require("./routes/bidding.routes"));

// // Root route
// app.get("/", (req, res) => {
//   res.send("Server Started Successfully");
// });

// // Server
// app.listen(8080, () => {
//   console.log("Server running on port 3000");
// });
const express = require("express");
const app = express();
const cors = require("cors");

const bidRoutes = require("./src/routes/bidding.routes");
app.use("/api/bids", bidRoutes);


// CORS configuration - allow Authorization header
app.use(cors({
  origin: 'http://localhost:3000', // Frontend URL
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  exposedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// FIXED ROUTES
const bidRoutes = require("./src/routes/bidding.routes");
app.use("/api/bids", bidRoutes);
const offerRoutes = require("./src/routes/offer_route");
const finalRoutes = require("./src/routes/final_route");
app.use("/api/offers", offerRoutes);
app.use("/api/final", finalRoutes);

// OPTIONAL (only if needed)
// app.get("/api/me", (req, res) => {
//   res.json({ message: "User profile route" });
// });
app.get("/api/me", (req, res) => {
  res.json({ 
    user_id: "u-123", 
    name: "Demo User", 
    role: "investor",
    trust_score: 720,
    available: 50000
  });
});
app.get("/api/dashboard", (req, res) => {
  res.json({
    last_updated: new Date().toISOString(),
    activity: Array.from({length:14}).map((_,i)=>({day: i, value: Math.floor(Math.random()*10)})),
    repayments: [],
    recent: [],
    total_invested: 100000,
    active_loans: []
  });
});
app.get("/api/bids/open", async (req, res) => {
  try {
    const bids = await require("./models/Bid").getOpenBids();
    res.json(bids);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.get("/api/bids/:bidId/participants", (req, res) => {
  res.json([]);
});
app.get("/api/loans", (req, res) => {
  res.json([
    { id: 'L1', borrower_name: 'Jyoti Tea Stall', amount: 20000, current_funded_amount: 5000, rewardable: true },
    { id: 'L2', borrower_name: 'Ram Provision', amount: 15000, current_funded_amount: 10000, rewardable: false }
  ]);
});
app.get("/api/loans/:loanId/bid-info", (req, res) => {
  res.json({
    user_trust: 68,
    user_available: 50000,
    max_bid: 2000,
    min_bid: 100
  });
});

// Leaderboard endpoints
app.get("/api/leaderboard/top-trust", (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  res.json([
    { id: 'u100', name: 'A. Banerjee', trust: 95, total: 500000 },
    { id: 'u101', name: 'S. Mehta', trust: 92, total: 420000 },
    { id: 'u102', name: 'P. Sharma', trust: 90, total: 300000 },
    { id: 'u103', name: 'R. Patel', trust: 88, total: 280000 },
    { id: 'u104', name: 'K. Singh', trust: 87, total: 250000 },
  ].slice(0, limit));
});

app.get("/api/leaderboard/low-trust", (req, res) => {
  const limit = parseInt(req.query.limit) || 50;
  res.json([
    { id: 'u200', name: 'X. Das', trust: 25, total: 5000 },
    { id: 'u201', name: 'Y. Kumar', trust: 30, total: 8000 },
    { id: 'u202', name: 'Z. Verma', trust: 35, total: 10000 },
  ].slice(0, limit));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Backend running on port ${PORT}`);
 // console.log(user_id);
});
