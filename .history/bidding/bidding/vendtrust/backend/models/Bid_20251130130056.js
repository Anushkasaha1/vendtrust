const db = require("../config/db");

const Bid = {

  // Create a new Bid
  create: async (data) => {
    const { user_id, amount, purpose } = req.body//data;
     console.log(user_id)
    // Use borrower_bids table (matches your database schema)
    const query = `
      INSERT INTO borrower_bids (user_id, amount, purpose)
      VALUES (?, ?, ?)
    `;

    const values = [user_id, amount, purpose];

    const [result] = await db.execute(query, values);
    return result;
  },


  // Get a bid by ID
  findById: async (bid_id) => {
    const query = `
      SELECT * FROM borrower_bids
      WHERE bid_id = ?
    `;

    const [rows] = await db.execute(query, [bid_id]);
    return rows[0];
  },


  // Get all open bids
  getOpenBids: async () => {
    const query = `
      SELECT * FROM borrower_bids
      WHERE status = 'open'
      ORDER BY created_at DESC
    `;

    const [rows] = await db.execute(query);
    return rows;
  },


  // Update bid status
  updateStatus: async (bid_id, status) => {
    const query = `
      UPDATE borrower_bids
      SET status = ?, updated_at = CURRENT_TIMESTAMP
      WHERE bid_id = ?
    `;

    const [result] = await db.execute(query, [status, bid_id]);
    return result;
  }

};

module.exports = Bid;
