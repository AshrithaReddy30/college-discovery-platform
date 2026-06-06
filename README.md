# College Discovery Platform 🎓

A modern MERN (MongoDB, Express, React, Node.js) stack web application designed to help students discover, search, compare, and review colleges.

---

## 🚀 Features

- **College Directory**: Browse colleges with advanced filtering options (by state, city, courses, fees, etc.).
- **Smart Search**: Real-time search for colleges and courses.
- **Detailed Profiles**: View comprehensive college info including course fees, placement statistics, and reviews.
- **Comparison Engine**: Compare colleges side-by-side to make informed decisions.
- **User Dashboard**: Save favorite colleges, manage reviews, and view recommendations.
- **Review System**: User ratings and detailed reviews with moderation features.

---

## 🛠️ Technology Stack

### Frontend
- **Framework**: React 19 + Vite (for lightning-fast development)
- **Styling**: Tailwind CSS (for modern, responsive UI)
- **State Management**: Zustand
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Routing**: React Router DOM

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose ODM)
- **Validation**: Joi
- **Security**: Helmet, bcryptjs (password hashing), JWT (JSON Web Tokens)
- **Logger**: Morgan

---

## 💻 Local Setup & Installation

Follow these steps to run the project on your local machine:

### 1. Prerequisites
Ensure you have the following installed:
- [Node.js](https://nodejs.org/) (v16.x or higher recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or a MongoDB Atlas URI)

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install the backend dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the `backend/` directory and populate it (refer to `.env.example`):
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/college-discovery
   JWT_SECRET=your_super_secret_jwt_key
   JWT_EXPIRE=30d
   CORS_ORIGIN=http://localhost:5173
   ```
4. **Seed the database** (optional but recommended to populate sample college data):
   ```bash
   npm run seed
   ```
5. Start the backend server in development mode:
   ```bash
   npm run dev
   ```
   The backend server will run on `http://localhost:5000`.

---

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install the frontend dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173`.

---

## 📂 Project Structure

```text
college-discovery-platform/
├── backend/
│   ├── src/
│   │   ├── config/       # Database configuration
│   │   ├── controllers/  # Route handler controllers
│   │   ├── middlewares/  # Express middlewares (auth, validation, errors)
│   │   ├── models/       # Mongoose schemas
│   │   ├── routes/       # API endpoints definitions
│   │   ├── services/     # Business logic helpers
│   │   └── utils/        # Seed data and utilities
│   ├── server.js         # Entry point
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/   # Reusable UI components
│   │   ├── pages/        # Main application pages
│   │   ├── services/     # API request handlers
│   │   ├── store/        # Zustand global state stores
│   │   ├── App.jsx       # App shell & routing
│   │   └── main.jsx      # Entry point
│   └── package.json
```

---

## 📜 Scripts

### Backend
- `npm run dev`: Runs the backend in watch mode using `nodemon`.
- `npm start`: Starts the backend server.
- `npm run seed`: Clears the database and seeds it with mock college data.

### Frontend
- `npm run dev`: Runs the Vite frontend development server.
- `npm run build`: Bundles the React application for production.
- `npm run lint`: Runs ESLint checks.
