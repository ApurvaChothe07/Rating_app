import express from 'express';
import bcrypt from 'bcryptjs';
import { pool, mockData, getDbStatus } from '../db.js';
import { verifyToken, requireRole } from '../middleware/auth.js';
import { validateName, validateEmail, validateAddress, validatePassword } from '../middleware/validation.js';

const router = express.Router();

// Middleware to enforce ADMIN role on all admin routes
router.use(verifyToken, requireRole('ADMIN'));

// 1. Admin Dashboard Stats (Total users, stores, ratings)
router.get('/dashboard-stats', async (req, res) => {
  try {
    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      const [[{ totalUsers }]] = await pool.query('SELECT COUNT(*) as totalUsers FROM users');
      const [[{ totalStores }]] = await pool.query('SELECT COUNT(*) as totalStores FROM stores');
      const [[{ totalRatings }]] = await pool.query('SELECT COUNT(*) as totalRatings FROM ratings');

      return res.json({ totalUsers, totalStores, totalRatings });
    } else {
      return res.json({
        totalUsers: mockData.users.length,
        totalStores: mockData.stores.length,
        totalRatings: mockData.ratings.length
      });
    }
  } catch (err) {
    console.error('Admin stats error:', err);
    return res.status(500).json({ error: 'Failed to fetch admin stats.' });
  }
});

// 2. Add New User (Admin can create ADMIN, NORMAL_USER, or STORE_OWNER)
router.post('/users', async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    const nameErr = validateName(name);
    if (nameErr) return res.status(400).json({ error: nameErr });

    const emailErr = validateEmail(email);
    if (emailErr) return res.status(400).json({ error: emailErr });

    const addressErr = validateAddress(address);
    if (addressErr) return res.status(400).json({ error: addressErr });

    const passwordErr = validatePassword(password);
    if (passwordErr) return res.status(400).json({ error: passwordErr });

    const validRoles = ['ADMIN', 'NORMAL_USER', 'STORE_OWNER'];
    const userRole = validRoles.includes(role) ? role : 'NORMAL_USER';

    const isDbConnected = getDbStatus();
    const hashedPassword = await bcrypt.hash(password, 10);

    if (isDbConnected) {
      const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [email.trim()]);
      if (existing.length > 0) {
        return res.status(400).json({ error: 'User with this email already exists.' });
      }

      const [result] = await pool.query(
        'INSERT INTO users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)',
        [name.trim(), email.trim(), hashedPassword, address.trim(), userRole]
      );

      return res.status(201).json({
        message: 'User created successfully!',
        user: { id: result.insertId, name: name.trim(), email: email.trim(), address: address.trim(), role: userRole }
      });
    } else {
      const existing = mockData.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (existing) {
        return res.status(400).json({ error: 'User with this email already exists.' });
      }

      const newUser = {
        id: mockData.users.length + 1,
        name: name.trim(),
        email: email.trim(),
        password: hashedPassword,
        address: address.trim(),
        role: userRole
      };
      mockData.users.push(newUser);

      return res.status(201).json({
        message: 'User created successfully!',
        user: { id: newUser.id, name: newUser.name, email: newUser.email, address: newUser.address, role: newUser.role }
      });
    }
  } catch (err) {
    console.error('Admin create user error:', err);
    return res.status(500).json({ error: 'Failed to create user.' });
  }
});

// 3. Add New Store
router.post('/stores', async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Store name is required.' });
    }
    const emailErr = validateEmail(email);
    if (emailErr) return res.status(400).json({ error: emailErr });

    const addressErr = validateAddress(address);
    if (addressErr) return res.status(400).json({ error: addressErr });

    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      const [existing] = await pool.query('SELECT id FROM stores WHERE email = ?', [email.trim()]);
      if (existing.length > 0) {
        return res.status(400).json({ error: 'Store with this email already exists.' });
      }

      const [result] = await pool.query(
        'INSERT INTO stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)',
        [name.trim(), email.trim(), address.trim(), owner_id || null]
      );

      return res.status(201).json({
        message: 'Store created successfully!',
        store: { id: result.insertId, name: name.trim(), email: email.trim(), address: address.trim(), owner_id: owner_id || null }
      });
    } else {
      const existing = mockData.stores.find(s => s.email.toLowerCase() === email.trim().toLowerCase());
      if (existing) {
        return res.status(400).json({ error: 'Store with this email already exists.' });
      }

      const newStore = {
        id: mockData.stores.length + 1,
        name: name.trim(),
        email: email.trim(),
        address: address.trim(),
        owner_id: owner_id ? parseInt(owner_id) : null
      };
      mockData.stores.push(newStore);

      return res.status(201).json({
        message: 'Store created successfully!',
        store: newStore
      });
    }
  } catch (err) {
    console.error('Admin create store error:', err);
    return res.status(500).json({ error: 'Failed to create store.' });
  }
});

// 4. View Users List (with Name, Email, Address, Role, & Rating if Store Owner)
router.get('/users', async (req, res) => {
  try {
    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      const query = `
        SELECT 
          u.id, u.name, u.email, u.address, u.role, u.created_at,
          ROUND(AVG(r.rating), 1) as owner_rating
        FROM users u
        LEFT JOIN stores s ON s.owner_id = u.id
        LEFT JOIN ratings r ON r.store_id = s.id
        GROUP BY u.id
        ORDER BY u.id ASC
      `;
      const [users] = await pool.query(query);
      return res.json({ users });
    } else {
      const users = mockData.users.map(u => {
        let owner_rating = null;
        if (u.role === 'STORE_OWNER') {
          const ownerStores = mockData.stores.filter(s => s.owner_id === u.id);
          const storeIds = ownerStores.map(s => s.id);
          const ratings = mockData.ratings.filter(r => storeIds.includes(r.store_id));
          if (ratings.length > 0) {
            const sum = ratings.reduce((acc, r) => acc + r.rating, 0);
            owner_rating = parseFloat((sum / ratings.length).toFixed(1));
          }
        }
        return {
          id: u.id,
          name: u.name,
          email: u.email,
          address: u.address,
          role: u.role,
          owner_rating
        };
      });
      return res.json({ users });
    }
  } catch (err) {
    console.error('Admin list users error:', err);
    return res.status(500).json({ error: 'Failed to fetch users list.' });
  }
});

// 5. View Stores List (with Name, Email, Address, Rating)
router.get('/stores', async (req, res) => {
  try {
    const isDbConnected = getDbStatus();

    if (isDbConnected) {
      const query = `
        SELECT 
          s.id, s.name, s.email, s.address, s.owner_id,
          u.name as owner_name,
          COALESCE(ROUND(AVG(r.rating), 1), 0) as overall_rating,
          COUNT(r.id) as total_ratings
        FROM stores s
        LEFT JOIN users u ON s.owner_id = u.id
        LEFT JOIN ratings r ON s.id = r.store_id
        GROUP BY s.id
        ORDER BY s.id ASC
      `;
      const [stores] = await pool.query(query);
      return res.json({ stores });
    } else {
      const stores = mockData.stores.map(s => {
        const owner = mockData.users.find(u => u.id === s.owner_id);
        const storeRatings = mockData.ratings.filter(r => r.store_id === s.id);
        const sum = storeRatings.reduce((acc, r) => acc + r.rating, 0);
        const overall_rating = storeRatings.length > 0 ? parseFloat((sum / storeRatings.length).toFixed(1)) : 0;

        return {
          id: s.id,
          name: s.name,
          email: s.email,
          address: s.address,
          owner_id: s.owner_id,
          owner_name: owner ? owner.name : 'Unassigned',
          overall_rating,
          total_ratings: storeRatings.length
        };
      });
      return res.json({ stores });
    }
  } catch (err) {
    console.error('Admin list stores error:', err);
    return res.status(500).json({ error: 'Failed to fetch stores list.' });
  }
});

export default router;
