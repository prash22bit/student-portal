# Student Portal (MERN Stack)

A modern, responsive, and feature-rich **Student Portal** web application built using the MERN stack (MongoDB, Express, React, Node.js) with a premium glassmorphic dark/light UI design. 

This repository is split into two main components:
*   [backend](file:///Users/prashhh/Desktop/STUDENT%20PORTAL/backend) — Express REST API with Mongoose schema models and JWT authentication.
*   [frontend](file:///Users/prashhh/Desktop/STUDENT%20PORTAL/frontend) — Single-page React application built with Vite and vanilla CSS.

---

## 🚀 Features

### For Students
*   **Authentication**: Secure registration and login using JWT.
*   **Profile Dashboard**: View full profile details (Roll Number, Department, Email, Age, Phone, Address).
*   **Manage Profile**: Modify personal information or delete their account permanently.

### For Admins
*   **Admin Panel**: Specialized dashboard with real-time statistics (total students, total departments, and signups today).
*   **Student Directory**: Comprehensive list of all registered students with live search (by name, email, roll number, or department) and category filtering.
*   **Student CRUD**: Add new student accounts directly, update details, or permanently delete student accounts.

---

## 🛠️ Tech Stack

*   **Frontend**: React (v18), Vite, Vanilla CSS (with responsive dark/light modes).
*   **Backend**: Node.js, Express, MongoDB (Mongoose), JWT, BcryptJS (for password hashing).
*   **Tooling**: Nodemon (development reloading), ESLint / Oxlint.

---

## 📁 Repository Structure

```
STUDENT PORTAL/
├── backend/                  # Express REST API
│   ├── config/
│   │   └── db.js            # MongoDB Mongoose connection
│   ├── middleware/
│   │   ├── auth.js          # Student JWT validation middleware
│   │   └── adminAuth.js     # Admin JWT validation middleware
│   ├── models/
│   │   ├── Student.js       # Student MongoDB schema definition
│   │   └── Admin.js         # Admin MongoDB schema definition
│   ├── routes/
│   │   ├── studentRoutes.js # Student registration, login, and profile routes
│   │   └── adminRoutes.js   # Admin portal routes & statistics
│   ├── scripts/
│   │   └── seedAdmin.js     # Seeding command to create the admin account
│   ├── server.js            # Core Express app setup
│   └── package.json
│
├── frontend/                 # React SPA (Vite)
│   ├── public/              # Icons and assets
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── Auth.jsx            # Multi-mode Login/Register form
│   │   │   ├── StudentForm.jsx     # Add/edit student details modal
│   │   │   ├── StudentDetails.jsx  # Student details viewing card modal
│   │   │   ├── StudentList.jsx     # Lists view
│   │   │   ├── AdminDashboard.jsx  # Protected admin panel & analytics
│   │   │   └── Toast.jsx           # Notification alert display system
│   │   ├── App.jsx                 # Client-side routing and theme toggles
│   │   ├── App.css                 # Premium style themes & variables
│   │   ├── index.css               # Core design reset rules
│   │   └── main.jsx                # SPA entry point
│   └── package.json
│
└── README.md                 # Project documentation
```

---

## ⚙️ Setup & Installation

### Prerequisites
*   [Node.js](https://nodejs.org/) installed (v18+ recommended)
*   [MongoDB](https://www.mongodb.com/try/download/community) running locally (typically `mongodb://localhost:27017/student_portal`) or a remote MongoDB Atlas URI.

---

### 1. Backend Setup

1.  Navigate into the `backend/` directory:
    ```bash
    cd backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Create a `.env` file in the root of the `backend/` directory:
    ```env
    PORT=5001
    MONGODB_URI=mongodb://localhost:27017/student_portal
    JWT_SECRET=your_jwt_super_secret_key_change_me
    ADMIN_EMAIL=admin@portal.com
    ADMIN_PASSWORD=AdminPassword123
    ```
4.  Seed the default Admin credentials into MongoDB:
    ```bash
    npm run seed (or node scripts/seedAdmin.js)
    ```
5.  Start the backend development server:
    ```bash
    npm run dev
    ```
    *The API will run on http://localhost:5001*

---

### 2. Frontend Setup

1.  Navigate into the `frontend/` directory:
    ```bash
    cd ../frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the Vite dev server:
    ```bash
    npm run dev
    ```
    *The frontend will run on http://localhost:5173*

---

## 📡 API Endpoints Reference

### Public / Student API
| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/api/students/register` | `POST` | Register a new student | None |
| `/api/students/login` | `POST` | Log in as a student | None |
| `/api/students/me` | `GET` | Get current logged-in profile | Student JWT |
| `/api/students/me` | `PUT` | Update current student profile | Student JWT |
| `/api/students/me` | `DELETE`| Delete current student account | Student JWT |

### Admin API
| Endpoint | Method | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| `/api/admin/login` | `POST` | Log in as administrator | None |
| `/api/admin/students` | `GET` | List all students with search & filter | Admin JWT |
| `/api/admin/students` | `POST` | Register a new student account | Admin JWT |
| `/api/admin/students/:id` | `PUT` | Edit details of any student | Admin JWT |
| `/api/admin/students/:id` | `DELETE`| Remove any student account | Admin JWT |
| `/api/admin/stats` | `GET` | Retrieve portal-wide overview metrics | Admin JWT |

---

## 🧪 Verification & Development

To test the application locally:
1. Ensure your MongoDB service is active.
2. In one terminal, verify the server starts and logs database connectivity:
   ```bash
   cd backend && npm run dev
   ```
3. In another terminal, spin up the React application:
   ```bash
   cd frontend && npm run dev
   ```
4. Open http://localhost:5173 in your browser and switch themes using the Sun/Moon icon in the navigation bar.
