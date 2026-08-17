import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

// Create connection pool for MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'store_rating_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

let isConnectedToMySQL = false;

// Valid bcrypt hash for "Password123!"
const DEMO_PASSWORD_HASH = '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC';

// Fallback in-memory store if MySQL DB is not initialized/running yet
const mockData = {
  users: [
    { id: 1, name: 'System Administrator Account', email: 'admin@ratingapp.com', password: DEMO_PASSWORD_HASH, address: '100 Technology Plaza, Tech City', role: 'ADMIN' },
    { id: 2, name: 'Store Owner Alexander Smith', email: 'owner.alex@ratingapp.com', password: DEMO_PASSWORD_HASH, address: '200 Commercial Way, Commerce City', role: 'STORE_OWNER' },
    { id: 3, name: 'Store Owner Brenda Watson', email: 'owner.brenda@ratingapp.com', password: DEMO_PASSWORD_HASH, address: '300 Enterprise Boulevard, Metro City', role: 'STORE_OWNER' },
    { id: 4, name: 'Johnathan Alexander Doe Person', email: 'johnathan.doe@ratingapp.com', password: DEMO_PASSWORD_HASH, address: '123 Residential Lane, Suburbia', role: 'NORMAL_USER' },
    { id: 5, name: 'Samantha Elizabeth Johnson Customer', email: 'samantha.j@ratingapp.com', password: DEMO_PASSWORD_HASH, address: '456 Maple Avenue, Hometown', role: 'NORMAL_USER' }
  ],
  stores: [
    { id: 1, name: 'Tech Emporium Store', email: 'contact@techemporium.com', address: '200 Commercial Way, Commerce City', owner_id: 2 },
    { id: 2, name: 'Fresh Gourmet Supermarket', email: 'hello@freshgourmet.com', address: '300 Enterprise Boulevard, Metro City', owner_id: 3 },
    { id: 3, name: 'Urban Coffee Roasters', email: 'info@urbancoffee.com', address: '50 Market Street, Downtown', owner_id: null }
  ],
  ratings: [
    { id: 1, user_id: 4, store_id: 1, rating: 5 },
    { id: 2, user_id: 4, store_id: 2, rating: 4 },
    { id: 3, user_id: 5, store_id: 1, rating: 4 },
    { id: 4, user_id: 5, store_id: 2, rating: 3 }
  ]
};

// Check DB connection on startup
export const testDbConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('✅ Successfully connected to MySQL database!');
    connection.release();
    isConnectedToMySQL = true;
    return true;
  } catch (err) {
    console.warn('⚠️  MySQL Connection notice:', err.message);
    console.warn('⚡ Using seed data fallback for seamless testing.');
    isConnectedToMySQL = false;
    return false;
  }
};

export const getDbStatus = () => isConnectedToMySQL;

export { pool, mockData };
