# 🌟 Store Rating Application (Full-Stack Coding Challenge)

A full-stack web application that allows users to register, browse, and rate stores with role-based access control (System Administrator, Normal User, Store Owner).

Built for performance, simplicity, and easy database setup via **MySQL Workbench**.

---

## 🛠️ Tech Stack
- **Backend**: Express.js (Node.js REST API with JWT Auth)
- **Database**: MySQL (compatible with **MySQL Workbench**)
- **Frontend**: React.js + Vite (Clean Vanilla CSS & Responsive UI)

---

## 🔑 User Roles & Demo Credentials

| Role | Email | Password | Features |
| :--- | :--- | :--- | :--- |
| **System Administrator** | `admin@ratingapp.com` | `Password123!` | Dashboard counters, Add Stores, Add Users, View & filter/sort all users and stores |
| **Normal User** | `johnathan.doe@ratingapp.com` | `Password123!` | Signup, Login, Password update, Search stores by name/address, Rate stores (1-5 stars), Edit ratings |
| **Store Owner** | `owner.alex@ratingapp.com` | `Password123!` | Dashboard showing average rating, List of users who rated their store, Password update |

---

## 🗄️ Database Setup (MySQL Workbench)

1. Open **MySQL Workbench** (or MySQL CLI).
2. Open the file [`database.sql`](./database.sql).
3. Execute the script to create the `store_rating_db` database, tables (`users`, `stores`, `ratings`), and seed data.
4. Update credentials in `backend/.env` if your MySQL root password differs:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=store_rating_db
   ```

---

## 🚀 How to Run the Application

### 1. Start Backend Server
```bash
cd backend
npm install
npm run dev
# Server will start on http://localhost:5000
```

### 2. Start Frontend Server
```bash
cd frontend
npm install
npm run dev
# Frontend will start on http://localhost:3000
```

---

## ✅ Form Validation Rules Enforced
- **Name**: Minimum 20 characters, Maximum 60 characters.
- **Address**: Maximum 400 characters.
- **Password**: 8-16 characters, must include at least one uppercase letter and one special character.
- **Email**: Standard email format validation.
