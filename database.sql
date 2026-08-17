-- MySQL Database Schema and Seed Script for Store Rating Application
-- Run this script in MySQL Workbench to set up the database and initial seed data.

CREATE DATABASE IF NOT EXISTS store_rating_db;
USE store_rating_db;

-- Drop existing tables in reverse dependency order
DROP TABLE IF EXISTS ratings;
DROP TABLE IF EXISTS stores;
DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(60) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    address VARCHAR(400) NOT NULL,
    role ENUM('ADMIN', 'NORMAL_USER', 'STORE_OWNER') NOT NULL DEFAULT 'NORMAL_USER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Stores Table
CREATE TABLE stores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    address VARCHAR(400) NOT NULL,
    owner_id INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- 3. Ratings Table
CREATE TABLE ratings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    store_id INT NOT NULL,
    rating INT NOT NULL CHECK (rating >= 1 AND rating <= 5),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY unique_user_store (user_id, store_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE
);

-- Seed Initial Data
-- Note: Passwords below are hashed versions of "Password123!" using bcryptjs
INSERT INTO users (id, name, email, password, address, role) VALUES
(1, 'System Administrator Account', 'admin@ratingapp.com', '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC', '100 Technology Plaza, Tech City', 'ADMIN'),
(2, 'Store Owner Alexander Smith', 'owner.alex@ratingapp.com', '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC', '200 Commercial Way, Commerce City', 'STORE_OWNER'),
(3, 'Store Owner Brenda Watson', 'owner.brenda@ratingapp.com', '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC', '300 Enterprise Boulevard, Metro City', 'STORE_OWNER'),
(4, 'Johnathan Alexander Doe Person', 'johnathan.doe@ratingapp.com', '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC', '123 Residential Lane, Suburbia', 'NORMAL_USER'),
(5, 'Samantha Elizabeth Johnson Customer', 'samantha.j@ratingapp.com', '$2a$10$Z9r8Pkgz/5DUQH76nQ0P2ec6f8AdLB6P8UAf7dKRdVmb5BBmycWXC', '456 Maple Avenue, Hometown', 'NORMAL_USER');

INSERT INTO stores (id, name, email, address, owner_id) VALUES
(1, 'Tech Emporium Store', 'contact@techemporium.com', '200 Commercial Way, Commerce City', 2),
(2, 'Fresh Gourmet Supermarket', 'hello@freshgourmet.com', '300 Enterprise Boulevard, Metro City', 3),
(3, 'Urban Coffee Roasters', 'info@urbancoffee.com', '50 Market Street, Downtown', NULL);

INSERT INTO ratings (user_id, store_id, rating) VALUES
(4, 1, 5),
(4, 2, 4),
(5, 1, 4),
(5, 2, 3);
