# HealthSensePlus

![React](https://img.shields.io/badge/React-18.3.1-blue)
![Express](https://img.shields.io/badge/Express-4.18.2-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-orange)
![Vite](https://img.shields.io/badge/Vite-6.2.2-purple)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3.4.11-cyan)

A comprehensive full-stack web application for healthcare management, enabling seamless interactions between patients, doctors, and administrators. HealthSensePlus provides role-based dashboards, secure appointment scheduling, medical record management, health analytics, and administrative tools—all built with a modern React frontend and Express backend.

## Features

- **Role-Based Access Control**: Dedicated dashboards for Patients, Doctors, and Admins with tailored functionalities.
- **Appointment Management**: Book, view, and manage appointments with timezone support and doctor availability.
- **Medical Records**: Secure storage and retrieval of patient medical records, accessible by authorized users.
- **Health Analytics**: Visualize health data with interactive charts using Recharts.
- **User Authentication**: JWT-based login/registration with bcrypt password hashing.
- **Admin Tools**: Manage users, doctors, view system reports, and oversee platform operations.
- **Responsive UI**: Built with TailwindCSS and Radix UI components for a modern, accessible interface.
- **Real-Time Interactions**: Integrated toasts and notifications via Sonner.
- **File Uploads**: Support for medical document uploads using Multer.
- **Seeding & Testing**: Pre-built scripts for demo data seeding and automated test flows.

## Tech Stack

### Frontend

- **React 18**: Component-based UI with hooks and context for state management.
- **Vite**: Fast build tool and dev server with hot reload.
- **TailwindCSS**: Utility-first CSS framework for styling.
- **Radix UI**: Accessible, unstyled UI primitives (dialogs, dropdowns, etc.).
- **React Router**: Client-side routing for single-page application.
- **Recharts**: Chart library for health analytics visualizations.
- **Lucide Icons**: Icon set for consistent UI elements.
- **Sonner**: Toast notifications for user feedback.

### Backend

- **Express.js**: Lightweight web framework for API development.
- **Mongoose**: ODM for MongoDB, handling data models and queries.
- **JWT & bcryptjs**: Secure authentication and password hashing.
- **Multer**: Middleware for handling file uploads.
- **CORS**: Cross-origin resource sharing for API access.

### Database

- **MongoDB**: NoSQL database for flexible data storage.

### Development & Testing

- **Vitest**: Fast unit and integration testing framework.
- **Prettier**: Code formatting tool.
- **SWC**: High-performance TypeScript/JavaScript compiler.
- **tsx**: TypeScript execution for development.

## Quick Start

### Prerequisites

- Node.js (v18 or later)
- npm (comes with Node.js)
- MongoDB instance (local or cloud, e.g., MongoDB Atlas)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd healthsenseplus
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Set up environment variables: Create a `.env` file in the root directory with:

   ```
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/healthsenseplus  # or your MongoDB URI
   JWT_SECRET=your-secret-key-here
   ```

4. Seed demo data (optional):

   ```bash
   npm run seed:full  # For comprehensive demo data
   # or
   npm run seed  # For basic seed
   ```

5. Set up an admin user:

   ```bash
   npm run setup:admin
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

## Build & Production

1. Build the application:

   ```bash
   npm run build  # Builds both client and server
   ```

2. Start the production server:
   ```bash
   npm run start
   ```

For separate builds:

- `npm run build:client` — Build only the React SPA.
- `npm run build:server` — Build only the Express server.

## Project Structure

```
healthsenseplus/
├── client/                          # React SPA
│   ├── components/                  # Reusable UI components
│   │   ├── ui/                      # Radix UI primitives (button, card, etc.)
│   │   ├── DoctorApprovalMessage.jsx
│   │   ├── ProtectedRoute.jsx
│   │   └── TimezoneInfo.jsx
│   ├── contexts/                    # React contexts (e.g., AuthContext)
│   ├── hooks/                       # Custom hooks (e.g., use-mobile, use-toast)
│   ├── lib/                         # Utilities (timezone, utils)
│   ├── pages/                       # Route components
│   │   ├── AdminDashboard.jsx
│   │   ├── AdminManageUsers.jsx
│   │   ├── AdminSystemReports.jsx
│   │   ├── AdminViewReports.jsx
│   │   ├── BookAppointment.jsx
│   │   ├── DoctorDashboard.jsx
│   │   ├── DoctorDetailsModal.jsx
│   │   ├── DoctorPatientManagement.jsx
│   │   ├── DoctorSchedule.jsx
│   │   ├── HealthAnalytics.jsx
│   │   ├── Index.jsx                 # Landing page
│   │   ├── Login.jsx
│   │   ├── MedicalRecords.jsx
│   │   ├── NotFound.jsx
│   │   ├── PatientDashboard.jsx
│   │   ├── PlaceholderPage.jsx
│   │   ├── Register.jsx
│   ├── App.jsx                      # Main app component with routing
│   ├── global.css                   # Tailwind styles
│   └── vite-env.d.ts
├── server/                          # Express API
│   ├── config/                      # Configuration files
│   │   └── database.js              # MongoDB connection
│   ├── models/                      # Mongoose schemas
│   │   ├── Appointment.js
│   │   ├── MedicalRecord.js
│   │   └── User.js
│   ├── routes/                      # API route handlers
│   │   ├── admin.js                 # Admin-specific endpoints
│   │   ├── appointments.js
│   │   ├── auth.js                  # Login/register
│   │   ├── doctors.js
│   │   ├── medical-records.js
│   │   └── users.js
│   ├── utils/                       # Server utilities
│   │   └── timezone.js
│   ├── index.js                     # Server entry point
│   ├── seed.js                      # Basic demo data
│   ├── seed-comprehensive.js        # Full demo data
│   └── setup-admin.js               # Admin user creation
├── public/                          # Static assets (favicon, robots.txt, etc.)
├── test-admin-flow.js               # Custom test script for admin flows
├── test-dashboard-flow.js           # Custom test script for dashboard flows
├── package.json                     # Dependencies and scripts
├── vite.config.js                   # Vite configuration
├── tailwind.config.js               # TailwindCSS config
├── tsconfig.json                    # TypeScript config
└── README.md                        # This file
```

## API Overview

The backend API is served under `/api/`. All endpoints require authentication via JWT (except login/register). Key routes include:

### Authentication

- `POST /api/auth/login` — User login (returns JWT token).
- `POST /api/auth/register` — User registration.

### Users

- `GET /api/users` — List users (admin only).
- `GET /api/users/:id` — Get user details.
- `PUT /api/users/:id` — Update user (self or admin).

### Appointments

- `GET /api/appointments` — List appointments (filtered by role).
- `POST /api/appointments` — Book a new appointment.
- `PUT /api/appointments/:id` — Update appointment status.
- `DELETE /api/appointments/:id` — Cancel appointment.

### Medical Records

- `GET /api/medical-records` — List records (patient/doctor access).
- `POST /api/medical-records` — Add new record.
- `PUT /api/medical-records/:id` — Update record.
- `DELETE /api/medical-records/:id` — Delete record.

### Doctors

- `GET /api/doctors` — List doctors.
- `GET /api/doctors/:id` — Doctor details and schedule.

### Admin

- `GET /api/admin/users` — Manage users.
- `GET /api/admin/reports` — System reports.
- `POST /api/admin/approve-doctor` — Approve doctor accounts.

Refer to individual route files in `server/routes/` for detailed request/response schemas.

## Seeding & Admin Setup

- **Basic Seed**: `npm run seed` — Populates minimal demo data (users, appointments).
- **Comprehensive Seed**: `npm run seed:full` — Adds extensive demo data for testing.
- **Admin Setup**: `npm run setup:admin` — Creates an initial admin user (credentials logged to console).

## Testing

Run tests with Vitest:

```bash
npm test
```

Custom test scripts:

- `npm run test:dashboard` — Runs `test-dashboard-flow.js` for dashboard interaction tests.
- `npm run test:admin` — Runs `test-admin-flow.js` for admin workflow tests.

## Deployment

- **Full-Stack Deployment**: Build with `npm run build` and deploy `dist/` to a Node.js environment (e.g., Heroku, Railway).
- **Separate Deployments**:
  - Client: Deploy `dist/spa/` to static hosts like Netlify or Vercel (see `netlify.toml`).
  - Server: Deploy `dist/server/` as a Node service.
- Ensure MongoDB is accessible and environment variables are set in production.

## Environment Variables

Create a `.env` file with:

- `PORT`: Server port (default: 3000).
- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: Secret key for JWT signing.

## Contributing

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Install dependencies: `npm install`.
4. Make changes and add tests.
5. Format code: `npm run format.fix`.
6. Run tests: `npm test`.
7. Commit and push: `git push origin feature/your-feature`.
8. Open a pull request with a clear description.

## License

This project is licensed under the MIT License. See `LICENSE` for details.

## Support

For issues or questions, open an issue on GitHub or contact the maintainers.
