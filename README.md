# GreenCart Manager Login System

## 1. Project Overview & Purpose
The **GreenCart Manager Login System** is a role-based authentication system designed for GreenCart managers.  
It enables secure login, JWT-based session handling, and restricted access to management features like the dashboard.

The project includes:
- **Frontend** built with React + Tailwind CSS.
- **Backend** built with Express.js + MongoDB + JWT Authentication.
- **API routes** for login, profile fetching, and protected manager dashboard access.

---

## 2. Setup Steps
1. Clone the repository.
2. Set up **backend** and **frontend** in separate folders.
3. Install dependencies for both using `npm install`.
4. Configure environment variables.
5. Run backend and frontend in development mode.

---

## 3. Tech Stack Used
**Frontend:**
- React
- Tailwind CSS
- React Router DOM

**Backend:**
- Node.js
- Express.js
- MongoDB (Mongoose)
- bcryptjs (Password Hashing)
- jsonwebtoken (JWT Auth)

**Tools:**
- Postman (API testing)
- Swagger/OpenAPI (Optional documentation)

---

## 4. Setup Instructions

### Backend Setup
```bash
cd greencard-backend
npm install
npm run dev
```

### Frontend Setup
```bash
cd greencard-frontend
npm install
npm run dev
```

## 5. .env files


**Backend .env**
```bash
PORT=
MONGO_URI=
JWT_SECRET=
```

**frontend.env**
```bash
VITE_API_BASE_URL=
```

## 6. Deployment Instructions
Deploy Backend (Example: Render/Heroku)
Push backend code to GitHub.

Create a new project on Render/Heroku.

Add environment variables in the hosting dashboard.

Deploy directly from GitHub repo.

Deploy Frontend (Example: Vercel/Netlify)
Push frontend code to GitHub.

Connect repo to Vercel/Netlify.

Add  **VITE_API_URL**  environment variable.

Deploy and set build command: 
```
npm run build
```

## 7. API Documentation
**Postman Collection:**


Routes:

1. Manager Login


**POST /api/auth/login**

```
Request Body:
{
  "email": "manager@greencart.com",
  "password": "password"
}

Success Response:
{
  "token": "jwt_token_here"
}
```
2. Get Profile


**GET /api/auth/profile** 

(Requires JWT in Authorization Header: Bearer <token>)

```
Response:
{
  "_id": "64b1...",
  "email": "manager@greencart.com",
  "role": "manager"
}
```
Example Flow:
Login via /api/auth/login → Receive JWT.

Use JWT for /api/auth/profile to get manager data.

Access protected /api/dashboard route for manager dashboard data.

