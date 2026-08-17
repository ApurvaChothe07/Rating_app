import express from 'express';
import { pool, mockData, getDbStatus } from '../db.js';
import { verifyToken } from '../middleware/auth.js';

const router = express.Router();

// 1. Get Stores for Normal Users with user's submitted rating
router.get('/', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      const query = `
        SELECT 
          s.id, s.name, s.address, s.email,
          COALESCE(ROUND(AVG(r.rating), 1), 0) as overall_rating,
          COUNT(r.id) as rating_count,
          (
            SELECT rating FROM ratings 
            WHERE store_id = s.id AND user_id = ? 
            LIMIT 1
          ) as user_submitted_rating
        FROM stores s
        LEFT JOIN ratings r ON s.id = r.store_id
        GROUP BY s.id
        ORDER BY s.name ASC
      `;
      const [stores] = await pool.query(query, [userId]);
      return res.json({ stores });
    } else {
      const stores = mockData.stores.map(s => {
        const storeRatings = mockData.ratings.filter(r => r.store_id === s.id);
        const sum = storeRatings.reduce((acc, r) => acc + r.rating, 0);
        const overall_rating = storeRatings.length > 0 ? parseFloat((sum / storeRatings.length).toFixed(1)) : 0;
        
        const myRatingObj = mockData.ratings.find(r => r.store_id === s.id && r.user_id === userId);
        const user_submitted_rating = myRatingObj ? myRatingObj.rating : null;

        return {
          id: s.id,
          name: s.name,
          address: s.address,
          email: s.email,
          overall_rating,
          rating_count: storeRatings.length,
          user_submitted_rating
        };
      });
      return res.json({ stores });
    }
  } catch (err) {
    console.error('Fetch stores error:', err);
    return res.status(500).json({ error: 'Failed to fetch store listings.' });
  }
});

// 2. Submit or Modify Store Rating (1 to 5)
router.post('/:storeId/rate', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;
    const storeId = parseInt(req.params.storeId);
    const { rating } = req.body;

    const ratingVal = parseInt(rating);
    if (isNaN(ratingVal) || ratingVal < 1 || ratingVal > 5) {
      return res.status(400).json({ error: 'Rating must be an integer between 1 and 5.' });
    }

    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      // Check store exists
      const [storeRows] = await pool.query('SELECT id FROM stores WHERE id = ?', [storeId]);
      if (storeRows.length === 0) {
        return res.status(404).json({ error: 'Store not found.' });
      }

      // Upsert rating using MySQL ON DUPLICATE KEY UPDATE
      await pool.query(
        `INSERT INTO ratings (user_id, store_id, rating) 
         VALUES (?, ?, ?) 
         ON DUPLICATE KEY UPDATE rating = VALUES(rating)`,
        [userId, storeId, ratingVal]
      );

      return res.json({ message: 'Rating submitted successfully!', rating: ratingVal });
    } else {
      const storeExists = mockData.stores.some(s => s.id === storeId);
      if (!storeExists) {
        return res.status(404).json({ error: 'Store not found.' });
      }

      const existingIndex = mockData.ratings.findIndex(r => r.user_id === userId && r.store_id === storeId);
      if (existingIndex !== -1) {
        mockData.ratings[existingIndex].rating = ratingVal;
      } else {
        mockData.ratings.push({
          id: mockData.ratings.length + 1,
          user_id: userId,
          store_id: storeId,
          rating: ratingVal
        });
      }

      return res.json({ message: 'Rating submitted successfully!', rating: ratingVal });
    }
  } catch (err) {
    console.error('Submit rating error:', err);
    return res.status(500).json({ error: 'Failed to submit rating.' });
  }
});

export default router;
