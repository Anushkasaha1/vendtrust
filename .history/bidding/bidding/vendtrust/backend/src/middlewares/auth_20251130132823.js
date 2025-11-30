//const jwt = require("jsonwebtoken");
const db = require("../../config/db");

module.exports = async function (req, res, next) {
  try {
    // ---------------------------------------------------------------
    // 1) Read token from Authorization header
    // ---------------------------------------------------------------
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    // ---------------------------------------------------------------
    // 2) IF NO TOKEN → use fallback user (MUST exist in table1)
    // ---------------------------------------------------------------
    if (!token) {
      console.warn("⚠️ No token provided. Using fallback user USR001.");

      req.user = { user_id: "USR001" }; // must exist in your table1
      return next();
    }

    // ---------------------------------------------------------------
    // 3) Verify token
    // ---------------------------------------------------------------
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.warn("⚠️ Invalid token. Using fallback user USR001.");
      req.user = { user_id: "USR001" };
      return next();
    }

    const user_id = decoded.user_id;

    // ---------------------------------------------------------------
    // 4) If token doesn't contain user_id → fallback
    // ---------------------------------------------------------------
    if (!user_id) {
      console.warn("⚠️ Token missing user_id. Using fallback USR001.");
      req.user = { user_id: "USR001" };
      return next();
    }

    // ---------------------------------------------------------------
    // 5) Verify this user_id actually exists in table1
    // ---------------------------------------------------------------
    try {
      const [rows] = await db.execute(
        "SELECT user_id FROM table1 WHERE user_id = ? LIMIT 1",
        [user_id]
      );

      if (rows.length === 0) {
        console.warn("⚠️ Token user_id not found in DB. Using fallback USR001.");
        req.user = { user_id: "USR001" };
      } else {
        req.user = { user_id };
      }
    } catch (err) {
      console.warn("⚠️ DB lookup failed. Using fallback USR001.");
      req.user = { user_id: "USR001" };
    }

    return next();

  } catch (err) {
    console.error("Unexpected auth error:", err);
    req.user = { user_id: "USR001" };
    return next();
  }
};
