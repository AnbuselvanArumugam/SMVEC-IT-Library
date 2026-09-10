# 📚 SMVEC IT Department Digital Library Management System

![SMVEC IT Library](https://img.shields.io/badge/SMVEC-IT%20Department-35429A?style=for-the-badge)
![MERN Stack](https://img.shields.io/badge/MERN-Full%20Stack-DBA328?style=for-the-badge)
[![Official Portal](https://img.shields.io/badge/Official%20Portal-Live%20Demo-success?style=for-the-badge)](https://smvec-it-library-theta.vercel.app/)

A comprehensive, production-grade Library Management System designed and built for the **Department of Information Technology** at **Sri Manakula Vinayagar Engineering College (SMVEC)** (Autonomous Institution).

---

## 🌐 Official Portal

- **Live URL**: [https://smvec-it-library-theta.vercel.app/](https://smvec-it-library-theta.vercel.app/)

### 🔑 Default Access Accounts
- **Administrator**: `admin@smvec.ac.in` / `admin123`
- **IT Department Librarian**: `librarian@smvec.ac.in` / `librarian123`
- **Student Account**: `student@smvec.ac.in` / `student123`

---

## ✨ Key Features & Capabilities

### 👨‍🎓 Student Portal
- **Catalog Exploration**: Real-time search and multi-criteria filtering across 1,023 department textbooks (by Subject Category, Rack Location, Publisher, and Local/Foreign Edition).
- **Issue Requests**: Submit lending requests directly to the IT Librarian desk (policy limit: maximum 4 volumes).
- **Return Requests**: Submit return requests with automated overdue fine calculation.
- **Personal Dashboard**: Track active loans, due dates, issue dates, and pending verification requests.

### 📚 Librarian Workspace
- **Issue Requests Queue**: Review and approve pending student book issue requests with automatic inventory stock updates.
- **Return Verification Desk**: Verify returned physical textbooks, review overdue fines, and increment available shelf stock.
- **Master Loans Register**: Real-time table of all active student book loans across the department.

### 🛡️ System Administration
- **Analytics Dashboard**: Visual charts for subject category distribution, inventory health, and active student membership metrics.
- **Master Inventory Management**: Add, update, and manage textbook records, ISBNs, and physical copy counts.
- **User Management**: Manage registered students and provision authorized department librarians.
- **Secure Key Verification**: Institutional authorization key protection for staff registration without client-side credential exposure.

---

## 🛠️ Technology Architecture

### Frontend
- **Framework**: React.js with Vite
- **Routing**: React Router DOM (v7)
- **Styling**: Bootstrap 5 + Custom SMVEC Navy & Gold Design System
- **Icons**: Lucide React
- **Data Visualization**: Chart.js & React-Chartjs-2
- **Notifications**: React Toastify
- **HTTP Client**: Axios

### Backend
- **Runtime**: Node.js
- **Server Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM (with automated in-memory fallback for local development)
- **Authentication**: JSON Web Tokens (JWT) + SHA-256 password hashing
- **File Uploads**: Multer + Cloudinary SDK
- **Email Notifications**: Nodemailer for OTP password recovery

---

## 🚀 Getting Started Locally

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- MongoDB (optional - automatically starts in-memory if local instance is not detected)

---

### 1. Clone the Repository
```bash
git clone https://github.com/anbu2006/SMVEC-IT-Library.git
cd SMVEC-IT-Library
```

---

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend/` directory (see [`.env.example`](file:///C:/Users/anbus/OneDrive/Desktop/SMVEC-IT-Library/backend/.env.example)):
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lms
JWT_SECRET=smvec_secret_key_2026
ADMIN_KEY=smvad2026
LIBRARIAN_KEY=smvlib2026
FRONTEND_URL=http://localhost:5173
```

Start the backend server:
```bash
npm start
```
*The server will run on `http://localhost:5000/` and automatically seed the department accounts and textbook catalog.*

---

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create a `.env` file in the `frontend/` directory (see [`frontend/.env.example`](file:///C:/Users/anbus/OneDrive/Desktop/SMVEC-IT-Library/frontend/.env.example)):
```env
VITE_BACKEND_URL=http://localhost:5000/
```

Start the development server:
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

---

## 📖 License

This project is developed for the **Department of Information Technology**, Sri Manakula Vinayagar Engineering College.
