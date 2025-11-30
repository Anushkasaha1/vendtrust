const jwt = require("jsonwebtoken");
const db = require("../config/db");

module.exports = async function (req, res, next) {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    // ============================================
    // CASE 1: No token provided
    // ============================================
    if (!token) {
      console.warn("⚠️  No Authorization header - using fallback user_id");

      // Fallback **must match table1.user_id**
      req.user = { user_id: "USR001" }; 

      return next();
    }

    // ============================================
    // CASE 2: Verify JWT
    // ============================================
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.warn("⚠️  Invalid token. Using fallback user_id.");
      req.user = { user_id: "USR001" };
      return next();
    }

    // ============================================
    // CASE 3: Extract user_id from token
    // ============================================
    const user_id = decoded.user_id;

    if (!user_id) {
      console.warn("⚠️  Token has no user_id. Using fallback user_id.");
      req.user = { user_id: "USR001" };
      return next();
    }

    // ============================================
    // CASE 4: Ensure user exists in database
    // ============================================
    try {
      const [rows] = await db.execute(
        "SELECT user_id FROM table1 WHERE user_id = ? LIMIT 1",
        [user_id]
      );

      if (rows.length === 0) {
        console.warn("⚠️ User_id from token not found in ta_")
      }
    } catch (dbError) {
