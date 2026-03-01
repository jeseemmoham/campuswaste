# 🌿 Smart City Waste Intelligence System

A full-stack MERN application for reporting urban waste issues and managing them efficiently.

## 📁 Project Structure

```
smart waste reporting/
├── server/                  # Backend (Node + Express)
│   ├── config/
│   │   ├── db.js            # MongoDB connection
│   │   └── cloudinary.js    # Cloudinary config
│   ├── controllers/
│   │   ├── authController.js
│   │   └── complaintController.js
│   ├── middleware/
│   │   ├── auth.js          # JWT + role guard
│   │   ├── errorHandler.js
│   │   └── upload.js        # Multer image upload
│   ├── models/
│   │   ├── User.js
│   │   └── Complaint.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── userRoutes.js
│   ├── server.js
│   ├── .env.example
│   └── package.json
├── client/                  # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   └── Spinner.jsx
│   │   ├── context/
│   │   │   └── AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── StudentDashboard.jsx
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ReportWaste.jsx
│   │   │   ├── ComplaintHistory.jsx
│   │   │   └── Leaderboard.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   └── package.json
└── README.md
```

## 🚀 Setup Instructions

### Prerequisites

- **Node.js** v18+
- **MongoDB Atlas** account (or local MongoDB)
- **Cloudinary** account (free tier works)

### 1. Clone & Install

```bash
# Backend
cd server
npm install

# Frontend
cd ../client
npm install
```

### 2. Configure Environment Variables

Copy the template and fill in your values:

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/smartwaste?retryWrites=true&w=majority
JWT_SECRET=any_strong_random_string_here
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. MongoDB Atlas Setup

1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas) and create a free cluster
2. Create a database user with username & password
3. Whitelist your IP (or use `0.0.0.0/0` for development)
4. Click **Connect** → **Connect your application** → Copy the connection string
5. Paste it into `MONGO_URI` in your `.env` file

### 4. Cloudinary Setup

1. Go to [cloudinary.com](https://cloudinary.com) and sign up (free)
2. From the Dashboard, copy:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Paste them into your `.env` file

### 5. Run the Application

```bash
# Terminal 1 — Backend
cd server
npm run dev
# Server runs on http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev
# App runs on http://localhost:5173
```

## 🔑 API Endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register |
| POST | `/api/auth/login` | Public | Login |
| POST | `/api/complaints` | Student | Create complaint |
| GET | `/api/complaints` | Admin | View all complaints |
| GET | `/api/complaints/my` | Student | View own complaints |
| GET | `/api/complaints/analytics` | Admin | Analytics data |
| PUT | `/api/complaints/:id/status` | Admin | Update status |
| DELETE | `/api/complaints/:id` | Admin | Delete complaint |
| GET | `/api/users/leaderboard` | Auth | Top reporters |

## ✨ Features

- 🔐 JWT authentication with role-based access (Student / Admin)
- 📸 Image upload with Cloudinary + preview before submit
- 📊 Analytics dashboard with Chart.js (bar + pie charts)
- 🏆 Points & leaderboard system
- 🔔 Toast notifications
- 📱 Fully responsive mobile-first design
- 🎨 Modern eco-friendly green theme
