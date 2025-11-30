// Auth middleware - handles Authorization header and ensures user exists in DB
const db = require("../../config/db");

module.exports = async (req, res, next) => {
  try {
    // Get authorization header
    const authHeader = req.headers.authorization;
    
    // Log for debugging
    if (authHeader) {
      console.log("✅ Authorization header received:", authHeader.substring(0, 30) + "...");
      console.log("   Full token length:", authHeader.length);
    } else {
      console.log("⚠️  No Authorization header - using default user");
    }

    // Try to get or create a valid user_id from database
    let user_id = "demo-user-123";
    let trust_score = 720;

    try {
      // Check if demo-user-123 exists in table1
      const [users] = await db.execute(
        "SELECT user_id, trust_score FROM table1 WHERE user_id = ?",
        [user_id]
      );

      if (users.length === 0) {
        // User doesn't exist, try to get any existing user or create demo user
        const [existingUsers] = await db.execute(
          "SELECT user_id, trust_score FROM table1 LIMIT 1"
        );

        if (existingUsers.length > 0) {
          // Use existing user
          user_id = existingUsers[0].user_id;
          trust_score = existingUsers[0].trust_score || 720;
          console.log(`✅ Using existing user from database: ${user_id}`);
        } else {
          // No users exist, try to create demo user
          try {
            // First, check what columns table1 actually has
            const [columns] = await db.execute(
              "SHOW COLUMNS FROM table1"
            );
            console.log("📋 table1 columns:", columns.map(c => c.Field).join(", "));
            
            // Try to insert with minimal required fields
            // Adjust based on actual table structure
            const columnNames = columns.map(c => c.Field);
            let insertQuery = "INSERT INTO table1 (";
            let values = [];
            let placeholders = [];
            
            // Add user_id (required)
            insertQuery += "user_id";
            values.push(user_id);
            placeholders.push("?");
            
            // Add other fields if they exist
            if (columnNames.includes("name")) {
              insertQuery += ", name";
              values.push("Demo User");
              placeholders.push("?");
            }
            if (columnNames.includes("trust_score")) {
              insertQuery += ", trust_score";
              values.push(trust_score);
              placeholders.push("?");
            }
            if (columnNames.includes("created_at")) {
              insertQuery += ", created_at";
              values.push(new Date());
              placeholders.push("?");
            }
            
            insertQuery += ") VALUES (" + placeholders.join(", ") + ")";
            
            await db.execute(insertQuery, values);
            console.log(`✅ Created demo user in database: ${user_id}`);
          } catch (createErr) {
            console.error(`❌ Could not create demo user: ${createErr.message}`);
            console.error(`   Error code: ${createErr.code}`);
            console.error(`   SQL State: ${createErr.sqlState}`);
            // Try to get ANY user from the database as fallback
            try {
              const [anyUser] = await db.execute("SELECT user_id FROM table1 LIMIT 1");
              if (anyUser.length > 0) {
                user_id = anyUser[0].user_id;
                console.log(`🔄 Using fallback user: ${user_id}`);
              } else {
                console.error(`❌ No users exist in table1 and cannot create one. Foreign key error will occur.`);
              }
            } catch (fallbackErr) {
              console.error(`❌ Fallback query also failed: ${fallbackErr.message}`);
            }
          }
        }
      } else {
        // User exists, use their trust_score
        trust_score = users[0].trust_score || 720;
        console.log(`✅ Found user in database: ${user_id} (trust_score: ${trust_score})`);
      }
    } catch (dbErr) {
      console.warn(`⚠️  Database check failed: ${dbErr.message}. Using default user_id.`);
      // Continue with default user_id - the foreign key error will be handled in the controller
    }

    // Set user object
    if (authHeader) {
      // Extract token (format: "Bearer <token>" or just "<token>")
      const token = authHeader.startsWith('Bearer ') 
        ? authHeader.substring(7) 
        : authHeader;
      
      req.user = {
        user_id: user_id,
        trust_score: trust_score,
        token: token.substring(0, 20) + "..." // Store partial token for logging
      };
    } else {
      req.user = {
        user_id: user_id,
        trust_score: trust_score
      };
    }
    
    next();
  } catch (err) {
    console.error("Auth middleware error:", err);
    next(err);
  }
};