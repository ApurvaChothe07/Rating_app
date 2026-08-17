import express from 'express';
import { pool, mockData, getDbStatus } from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.use(verifyToken, requireRole('STORE_OWNER'));

// 1. Get Store Owner Dashboard (Average Rating & List of User Ratings for their store)
router.get('/dashboard', async (req, res) => {
  try {
    const ownerId = req.user.id;
    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      // Find store owned by this user
      const [stores] = await pool.query('SELECT id, name, address, email FROM stores WHERE owner_id = ?', [ownerId]);

      if (stores.length === 0) {
        return res.json({
          store: null,
          averageRating: 0,
          totalRatings: 0,
          ratingsList: []
        });
      }

      const store = stores[0];

      // Get rating stats
      const queryStats = `
        SELECT 
          COALESCE(ROUND(AVG(rating), 1), 0) as averageRating,
          COUNT(id) as totalRatings
        FROM ratings 
        WHERE store_id = ?
      `;
      const [[stats]] = await pool.query(queryStats, [store.id]);

      // Get detailed raters list
      const queryRaters = `
        SELECT 
          r.id as rating_id,
          r.rating,
          r.created_at as rating_date,
          u.name as user_name,
          u.email as user_email,
          u.address as user_address
        FROM ratings r
        JOIN users u ON r.user_id = u.id
        WHERE r.store_id = ?
        ORDER BY r.created_at DESC
      `;
      const [ratingsList] = await pool.query(queryRaters, [store.id]);

      return res.json({
        store,
        averageRating: stats.averageRating,
        totalRatings: stats.totalRatings,
        ratingsList
      });
    } else {
      const store = mockData.stores.find(s => s.owner_id === ownerId);
      if (!store) {
        return res.json({
          store: null,
          averageRating: 0,
          totalRatings: 0,
          ratingsList: []
        });
      }

      const storeRatings = mockData.ratings.filter(r => r.store_id === store.id);
      const sum = storeRatings.reduce((acc, r) => acc + r.rating, 0);
      const averageRating = storeRatings.length > 0 ? parseFloat((sum / storeRatings.length).toFixed(1)) : 0;

      const ratingsList = storeRatings.map(r => {
        const u = mockData.users.find(usr => usr.id === r.user_id);
        return {
          rating_id: r.id,
          rating: r.rating,
          rating_date: new Date().toISOString(),
          user_name: u ? u.name : 'Anonymous User',
          user_email: u ? u.email : 'N/A',
          user_address: u ? u.address : 'N/A'
        };
      });

      return res.json({
        store,
        averageRating,
        totalRatings: storeRatings.length,
        ratingsList
      });
    }
  } catch (err) {
    console.error('Store owner dashboard error:', err);
    return res.status(500).json({ error: 'Failed to fetch owner dashboard data.' });
  }
});

export default router;
