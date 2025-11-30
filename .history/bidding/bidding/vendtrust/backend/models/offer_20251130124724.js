const db = require("../config/db");

const Offer = {

  // Create a new investor offer
  create: async (data) => {
    const {
      bid_id,
      investor_id,
      offer_amount,
      interest_rate,
      duration_months
    } = data;

    const query = `
      INSERT INTO investors_offers
      (bid_id, investor_id, offer_amount, interest_rate, duration_months)
      VALUES (?, ?, ?, ?, ?)
    `;

    const values = [
      bid_id,
      investor_id,
      offer_amount,
      interest_rate,
      duration_months
    ];

    const [result] = await db.execute(query, values);
    return result;
  },


  // Get all offers for a specific bid
  getOffersByBid: async (bid_id) => {
    const query = `
      SELECT * FROM investors_offers 
      WHERE bid_id = ? 
      ORDER BY interest_rate ASC
    `;

    const [rows] = await db.execute(query, [bid_id]);
    return rows;
  },


//   // Get highest offer (lowest interest)
//   getBestOffer: async (bid_id) => {
//     const query = `
//       SELECT * FROM offers
//       WHERE bid_id = ?
//       ORDER BY interest_rate ASC, offer_amount DESC
//       LIMIT 1
//     `;
//     const [rows] = await db.execute(query, [bid_id]);
//     return rows[0];
//   },


  // For investor dashboard (all offers made by an investor)
  getInvestorOffers: async (investor_id) => {
    const query = `
      SELECT * FROM investors_offers 
      WHERE investor_id = ?
      ORDER BY created_at DESC
    `;
    const [rows] = await db.execute(query, [investor_id]);
    return rows;
  }

};

module.exports = Offer;
