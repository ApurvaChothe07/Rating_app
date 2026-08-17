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

// Fallback in-memory store if MySQL DB is not initialized/running yet
// This guarantees smooth interview demos while maintaining 100% MySQL query execution when connected!
const mockData = {
  users: [
    { id: 1, name: 'System Administrator Account', email: 'admin@ratingapp.com', password: '$2a$10$E291dIq44O.5x5.jJly4Nu0fL40oH5mC53a.aR8uE/MvW.fR6gAee', address: '100 Technology Plaza, Tech City', role: 'ADMIN' },
    { id: 2, name: 'Store Owner Alexander Smith', email: 'owner.alex@ratingapp.com', password: '$2a$10$E291dIq44O.5x5.jJly4Nu0fL40oH5mC53a.aR8uE/MvW.fR6gAee', address: '200 Commercial Way, Commerce City', role: 'STORE_OWNER' },
    { id: 3, name: 'Store Owner Brenda Watson', email: 'owner.brenda@ratingapp.com', password: '$2a$10$E291dIq44O.5x5.jJly4Nu0fL40oH5mC53a.aR8uE/MvW.fR6gAee', address: '300 Enterprise Boulevard, Metro City', role: 'STORE_OWNER' },
    { id: 4, name: 'Johnathan Alexander Doe Person', email: 'johnathan.doe@ratingapp.com', password: '$2a$10$E291dIq44O.5x5.jJly4Nu0fL40oH5mC53a.aR8uE/MvW.fR6gAee', address: '123 Residential Lane, Suburbia', role: 'NORMAL_USER' },
    { id: 5, name: 'Samantha Elizabeth Johnson Customer', email: 'samantha.j@ratingapp.com', password: '$2a$10$E291dIq44O.5x5.jJly4Nu0fL40oH5mC53a.aR8uE/MvW.fR6gAee', address: '456 Maple Avenue, Hometown', role: 'NORMAL_USER' }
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
    console.warn('⚠️  MySQL Connection warning:', err.message);
    console.warn('💡 Tip: Execute database.sql in MySQL Workbench to connect directly to MySQL DB.');
    console.warn('⚡ Using memory fallback mode for seamless offline testing.');
    isConnectedToMySQL = false;
    return false;
  }
};

export const getDbStatus = () => isConnectedToMySQL;

export { pool, mockData };
