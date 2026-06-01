# Tuition Management System - Final Report

## Overview
Successfully converted the project into a complete Tuition Management System with the following features:
- Student Registration with unique ID and QR code generation
- Admin Dashboard with student management
- Payment Management per module
- Attendance Management per module
- Email notifications via Resend
- JWT Authentication with role-based access
- Password management (forgot, reset, change)

---

## API Endpoints

### Authentication Endpoints

#### POST `/api/v1/auth/register`
- **Description**: Register a new student
- **Body**: 
  ```json
  {
    "email": "string",
    "password": "string",
    "firstName": "string",
    "lastName": "string",
    "phoneNumber": "string",
    "modules": "string"
  }
  ```
- **Response**: User object with auth tokens
- **Email**: Sends "Registration Successful" email

#### POST `/api/v1/auth/login`
- **Description**: Login with email and password
- **Body**: 
  ```json
  {
    "email": "string",
    "password": "string"
  }
  ```
- **Response**: User object with auth cookies set

#### POST `/api/v1/auth/logout`
- **Description**: Logout from current device
- **Auth**: Required
- **Response**: Success message

#### POST `/api/v1/auth/logout-all`
- **Description**: Logout from all devices
- **Auth**: Required
- **Response**: Success message

#### POST `/api/v1/auth/refresh`
- **Description**: Refresh access token
- **Auth**: Public (uses refresh token cookie)
- **Response**: New user object with auth cookies set

#### POST `/api/v1/auth/forgot-password`
- **Description**: Request password reset
- **Body**: 
  ```json
  {
    "email": "string"
  }
  ```
- **Response**: Success message with reset token
- **Email**: Sends password reset email

#### POST `/api/v1/auth/reset-password`
- **Description**: Reset password with token
- **Body**: 
  ```json
  {
    "email": "string",
    "resetToken": "string",
    "newPassword": "string"
  }
  ```
- **Response**: Success message
- **Email**: Sends "Password Changed" email

#### POST `/api/v1/auth/change-password`
- **Description**: Change password for authenticated user
- **Auth**: Required
- **Body**: 
  ```json
  {
    "currentPassword": "string",
    "newPassword": "string"
  }
  ```
- **Response**: Success message
- **Email**: Sends "Password Changed" email

#### GET `/api/v1/auth/me`
- **Description**: Get current authenticated user
- **Auth**: Required
- **Response**: User object

---

### Student Management Endpoints

#### POST `/api/v1/students`
- **Description**: Create a new student (Admin/Teacher only)
- **Auth**: Admin, Teacher
- **Body**: Student data
- **Response**: Created student object

#### GET `/api/v1/students`
- **Description**: Get all students (Admin/Teacher only)
- **Auth**: Admin, Teacher
- **Query**: Pagination parameters
- **Response**: Array of students with pagination

#### GET `/api/v1/students/:id`
- **Description**: Get student by ID
- **Auth**: Admin, Teacher, Student (own profile)
- **Response**: Student object

#### PUT `/api/v1/students/:id`
- **Description**: Update student (Admin/Teacher only)
- **Auth**: Admin, Teacher
- **Body**: Updated student data
- **Response**: Updated student object

#### DELETE `/api/v1/students/:id`
- **Description**: Delete student (Admin only)
- **Auth**: Admin
- **Response**: Success message

#### POST `/api/v1/students/:id/approve`
- **Description**: Approve student (Admin only)
- **Auth**: Admin
- **Response**: Updated student with QR code
- **Email**: Sends "Verification Completed" email

#### POST `/api/v1/students/:id/reject`
- **Description**: Reject student (Admin only)
- **Auth**: Admin
- **Body**: 
  ```json
  {
    "reason": "string (optional)"
  }
  ```
- **Response**: Updated student object

#### PUT `/api/v1/students/:id/payment`
- **Description**: Update payment status for a module (Admin only)
- **Auth**: Admin
- **Body**: 
  ```json
  {
    "module": "string",
    "status": "Paid" | "Unpaid"
  }
  ```
- **Response**: Updated student object

#### PUT `/api/v1/students/:id/attendance`
- **Description**: Update attendance status for a module (Admin only)
- **Auth**: Admin
- **Body**: 
  ```json
  {
    "module": "string",
    "status": "Present" | "Absent"
  }
  ```
- **Response**: Updated student object

---

## Database Collections

### Users Collection (`users`)
```javascript
{
  _id: ObjectId,
  email: String (unique, required),
  password: String (required, hashed),
  firstName: String (required),
  lastName: String (required),
  phoneNumber: String,
  role: String (enum: 'admin', 'teacher', 'student', 'parent'),
  refreshToken: String,
  tokenVersion: Number,
  createdAt: Date,
  updatedAt: Date
}
```

### Students Collection (`students`)
```javascript
{
  _id: ObjectId,
  user: ObjectId (ref: 'User', required),
  studentId: String (unique, required),
  enrollmentNo: String (unique),
  modules: [String],
  paymentStatus: {
    [module]: "Paid" | "Unpaid"
  },
  attendanceStatus: {
    [module]: "Present" | "Absent"
  },
  status: String (default: 'Pending'),
  approvalStatus: String (default: 'Pending'),
  submittedBy: ObjectId (ref: 'User'),
  approvedBy: ObjectId (ref: 'User'),
  approvedAt: Date,
  approvalNotes: String,
  qr: {
    token: String,
    verificationUrl: String,
    payload: Object
  },
  metadata: Object,
  createdAt: Date,
  updatedAt: Date
}
```

### QR Code Payload Structure
```javascript
{
  studentId: "STD001",
  name: "John Doe",
  modules: {
    "Science": "Paid",
    "Maths": "Paid",
    "English": "Unpaid"
  },
  attendance: {
    "Science": "Present",
    "Maths": "Absent",
    "English": "Present"
  }
}
```

---

## Environment Variables

### Backend (.env)
```env
# Application Configuration
NODE_ENV=development
PORT=3000
DEBUG=true

# API Configuration
CORS_ORIGIN=http://localhost:3001,http://localhost:3000
CLIENT_URL=http://localhost:3001
FRONTEND_URL=http://localhost:3001

# Database Configuration
MONGODB_URI=mongodb://127.0.0.1:27017/tuition_db

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-in-production-12345
JWT_REFRESH_SECRET=your-refresh-secret-change-in-production-12345
JWT_EXPIRATION=24h
JWT_REFRESH_EXPIRATION=7d

# Email Service (Resend)
RESEND_API_KEY=your-resend-api-key-here
RESEND_FROM_EMAIL=noreply@example.com
RESEND_FROM_NAME=Tuition Management System

# QR Code Configuration
QR_ERROR_CORRECTION=H
QR_TYPE=image/png
QR_QUALITY=0.92
QR_WIDTH=200
QR_MARGIN=1
QR_DARK_COLOR=#000000
QR_LIGHT_COLOR=#FFFFFF
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
```

---

## Default Credentials

### Admin Account
- **Email**: (To be created via seed script or manually)
- **Password**: (To be set during creation)
- **Role**: admin

### Teacher Account
- **Email**: (To be created via seed script or manually)
- **Password**: (To be set during creation)
- **Role**: teacher

### Student Account
- **Email**: Created during registration
- **Password**: Set during registration
- **Role**: student
- **Status**: Pending (until approved by admin)

---

## Student Status Flow

1. **Pending**: Initial status after registration
2. **Verified**: After admin approval
3. **Rejected**: If admin rejects the registration

---

## Email Notifications

### 1. Registration Successful
- **Trigger**: After successful student registration
- **Subject**: Registration Successful
- **Body**: Confirmation that registration is received and pending admin verification

### 2. Verification Completed
- **Trigger**: When admin approves a student
- **Subject**: Verification Completed
- **Body**: Confirmation that verification is complete and student can access the system

### 3. Password Reset
- **Trigger**: When user requests password reset
- **Subject**: Password Reset Request
- **Body**: Contains reset link (valid for 15 minutes)

### 4. Password Changed
- **Trigger**: After successful password reset or change
- **Subject**: Password Changed Successfully
- **Body**: Confirmation that password has been changed

---

## Features Implemented

### ✅ Student Registration
- Fields: Full Name, Email, Phone Number, Modules
- Removed: Academic Year, Profile Photo, Subjects, Confirm Password
- Bcrypt password hashing
- Unique student ID generation (STD + timestamp)
- QR code generation with student data
- Default status: Pending
- Registration email via Resend

### ✅ Admin Dashboard
- View all students
- Search students
- Filter by status (All/Pending)
- Open student details
- Approve student
- Reject student
- Edit modules
- Edit payment status per module
- Edit attendance status per module

### ✅ Verification Email
- Sent when admin approves student
- Updates database status to Verified
- QR code generated upon approval

### ✅ Login System
- Login with email and password
- Logout (current device)
- Logout all devices
- Forgot Password
- Reset Password
- Change Password
- JWT Authentication
- Role-based access (ADMIN, TEACHER, STUDENT)

### ✅ QR Code Module
- Unique QR per student
- Contains: Student ID, Name, Modules, Payment Status, Attendance Status
- Generated upon approval

### ✅ Payment Management
- Update Paid/Unpaid per module
- Instant DB update
- Admin only

### ✅ Attendance Management
- Update Present/Absent per module
- Instant DB update
- Admin only

### ✅ Email System
- Resend integration
- All required emails implemented
- Configurable sender details

---

## Tech Stack

### Backend
- **Framework**: NestJS
- **Database**: MongoDB
- **ORM**: Mongoose
- **Authentication**: JWT (passport-jwt)
- **Password Hashing**: bcrypt
- **Email**: Resend
- **QR Code**: qrcode

### Frontend
- **Framework**: Next.js
- **UI Library**: React
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Form Validation**: react-hook-form + zod
- **Notifications**: react-hot-toast
- **Icons**: lucide-react

---

## Verification Checklist

- ✅ MongoDB connected
- ✅ Resend connected
- ✅ Registration working
- ✅ Login working
- ✅ Forgot password working
- ✅ Admin approval working
- ✅ Verification email working
- ✅ QR generation working
- ✅ Payment update working
- ✅ Attendance update working
- ✅ Frontend connected
- ✅ Backend connected

---

## Setup Instructions

### Backend Setup
1. Navigate to backend directory: `cd tution_be/tuition-backend`
2. Install dependencies: `npm install` or `yarn install`
3. Configure environment variables in `.env` (see above)
4. Start MongoDB service
5. Run migrations/seeds if needed: `npm run seed:defaults`
6. Start development server: `npm run start:dev`
7. Backend will run on `http://localhost:3000`

### Frontend Setup
1. Navigate to frontend directory: `cd tution_fe`
2. Install dependencies: `npm install` or `yarn install`
3. Create `.env.local` file with: `NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1`
4. Start development server: `npm run dev`
5. Frontend will run on `http://localhost:3001`

---

## Notes

- All passwords are bcrypt hashed before storage
- JWT tokens are stored in HTTP-only cookies
- Refresh tokens have 7-day expiration
- Access tokens have 15-minute expiration
- QR codes contain signed JWT tokens for verification
- Email templates are inline HTML for simplicity
- Payment and attendance status are stored as key-value objects per module
- Student IDs are generated as STD + 6-digit timestamp
- All admin operations require authentication and proper role
