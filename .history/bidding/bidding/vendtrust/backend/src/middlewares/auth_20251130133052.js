const jwt = require("jsonwebtoken");
const db = require("../../config/db");

module.exports = async function (req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    // -------------------------------------------------------
    // CASE 1: No token → allow request using fallback user
    // -------------------------------------------------------
    if (!token) {
      console.warn("⚠️ No token provided. Using fallback user USR001.");
      req.user = { user_id: "USR001" }; // must exist in table1
      return next();  // DO NOT BLOCK, allow the request
    }

    // -------------------------------------------------------
    // CASE 2: Verify token
    // -------------------------------------------------------
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      console.warn("⚠️ Invalid token. Using fallback user USR001.");
      req.user = { user_id: "USR001" };
      return next();
    }

    const user_id = decoded.user_id;

    if (!user_id) {
      console.warn("⚠️ Token missing user_id. Using fallback.");
      req.user = { user_id: "USR001" };
      return next();
    }

    // -------------------------------------------------------
    // CASE 3: Ensure token user exists in DB
    // -------------------------------------------------------
    try {
      const [rows] = await db.execute(
        "SELECT user_id FROM table1 WHERE user_id = ? LIMIT 1",
        [user_id]
      );

      if (rows.length === 0) {
        console.warn("⚠️ Token user not in DB → fallback USR001");
        req.user = { user_id: "USR001" };
      } else {
        req.user = { user_id };
      }
    } catch {
      console.warn("⚠️ DB error → fallback");
      req.user = { user_id: "USR001" };
    }

    next();

  } catch (err) {
    console.error("Auth error:", err);
    req.user = { user_id: "USR001" };
    next();
  }
};
