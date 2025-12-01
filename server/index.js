import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB from "./config/database.js";

// Import routes
import authRoutes from "./routes/auth.js";
import appointmentRoutes from "./routes/appointments.js";
import adminRoutes from "./routes/admin.js";
import doctorRoutes from "./routes/doctors.js";
import medicalRecordsRoutes from "./routes/medical-records.js";
import userRoutes from "./routes/users.js";

// Load environment variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const createServer = () => {
  const app = express();

  // Connect to MongoDB
  connectDB();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // API Routes
  app.use("/api/auth", authRoutes);
  app.use("/api/appointments", appointmentRoutes);
  app.use("/api/admin", adminRoutes);
  app.use("/api/doctors", doctorRoutes);
  app.use("/api/medical-records", medicalRecordsRoutes);
  app.use("/api/users", userRoutes);

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({
      status: "OK",
      timestamp: new Date().toISOString(),
      service: "HealthSensePlus API",
    });
  });

  // Legacy ping endpoint (keeping for compatibility)
  app.get("/api/ping", (req, res) => {
    res.json({ message: "pong" });
  });

  // Demo endpoint
  app.get("/api/demo", (req, res) => {
    res.json({
      message: "HealthSensePlus API is running!",
      features: [
        "User Authentication",
        "Appointment Management",
        "Medical Records",
        "Admin Dashboard",
      ],
    });
  });

  // Serve static files in production
  if (process.env.NODE_ENV === "production") {
    const staticPath = path.join(__dirname, "../dist/spa");
    app.use(express.static(staticPath));

    // Handle React Router - send all non-API requests to index.html
    app.get("*", (req, res) => {
      res.sendFile(path.join(staticPath, "index.html"));
    });
  }

  // Global error handler
  app.use((err, req, res, next) => {
    console.error("Global error handler:", err);
    res.status(500).json({
      message: "Internal server error",
      error:
        process.env.NODE_ENV === "development"
          ? err.message
          : "Something went wrong",
    });
  });

  // 404 handler for API routes
  app.use("/api/*", (req, res) => {
    res.status(404).json({ message: "API endpoint not found" });
  });

  return app;
};

// Only start server if this file is run directly
if (process.env.NODE_ENV !== "test") {
  const app = createServer();
  const PORT = process.env.PORT || 8080;

  app.listen(PORT, () => {
    console.log(`HealthSensePlus server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
  });
}

export { createServer };
