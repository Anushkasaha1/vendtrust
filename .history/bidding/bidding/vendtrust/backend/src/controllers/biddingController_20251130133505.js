const Bid = require("../../models/Bid");

exports.createBid = async (req, res) => {
  try {
    const { amount, purpose } = req.body;

    // Debug logging
    console.log("createBid called - req.user:", req.user);
    console.log("createBid called - req.body:", req.body);

    if (!amount || !purpose) {
      return res.status(400).json({ message: "Amount & Purpose required" });
    }

    // Check if user is authenticated - use optional chaining
    if (!req.user || !req.user.user_id) {
      console.error("No user found in request");
      return res.status(401).json({ message: "Authentication required" });
    }

    // Use optional chaining to safely access all properties
    const user_id = req.user?.user_id;
    const trust = req.user?.trust_score ?? 0;

    if (!user_id) {
      return res.status(400).json({ message: "User ID is required" });
    }

    // if (trust < 700) {
    //   return res.status(403).json({ message: "Trust score too low to create bid" });
    // }

    let result;
    try {
      result = await Bid.create({
       // user_id,
        amount,
        purpose,
      });
    } catch (dbError) {
      console.error("Database error:", dbError.message);
      // Handle specific database errors
      if (dbError.message.includes("Access denied") || dbError.message.includes("ECONNREFUSED")) {
        return res.status(503).json({ 
          error: "Database connection failed. Please check MySQL is running and credentials are correct.",
          details: dbError.message,
          mock_id: `mock-${Date.now()}`
        });
      }
      if (dbError.message.includes("Unknown column")) {
        return res.status(500).json({ 
          error: "Database schema error. The bids table is missing required columns.",
          details: dbError.message,
          fix: "Please run the database migration: mysql -u root -p < database/migrate.sql"
        });
      }
      if (dbError.message.includes("foreign key constraint") || dbError.code === 'ER_NO_REFERENCED_ROW_2') {
        return res.status(400).json({ 
          error: "Foreign key constraint failed. The user_id does not exist in the users table.",
          details: dbError.message,
          fix: "Please ensure the user exists in the table1 (users) table before creating a bid.",
          user_id: user_id
        });
      }
      throw dbError;
    }

    res.status(201).json({
      id: result.insertId,
      message: "Bid created successfully",
      bid_id: result.insertId
    });

  } catch (err) {
    console.error("Error creating bid:", err);
    console.error("Error stack:", err.stack);
    res.status(500).json({ error: err.message });
  }
};


exports.getAllBids = async (req, res) => {
  try {
    const bids = await Bid.getOpenBids();
    res.json(bids);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.getBidById = async (req, res) => {
  try {
    const { bid_id } = req.params;
    const bid = await Bid.findById(bid_id);
    if (!bid) {
      return res.status(404).json({ message: "Bid not found" });
    }
    res.json(bid);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
