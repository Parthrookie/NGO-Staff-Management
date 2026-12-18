import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import prisma from "./config/database.js";
import { env } from "./config/env.js";
import errorMiddleware from "./middleware/errorMiddleware.js";
import authRoutes from "./routes/authRoutes.js";
import csrfRoutes from "./routes/csrfRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import csrfMiddleware from "./middleware/csrfMiddleware.js";
import shiftRoutes from "./routes/shiftRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import overtimeRoutes from "./routes/overtimeRoutes.js";
import staffRoutes from "./routes/staffRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";


const app = express();
const PORT = env.port;

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

// Request parsing
app.use(express.json());
app.use(cookieParser());

app.use((req, res, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return csrfMiddleware(req, res, next);
  }

  next();
});

// CSRF routes
app.use("/api", csrfRoutes);

// Authentication routes
app.use("/api/auth", authRoutes);

app.use("/api/users", userRoutes);

app.use("/api/shifts", shiftRoutes);

app.use("/api/attendance", attendanceRoutes);

app.use("/api/overtime", overtimeRoutes);

app.use("/api/staff", staffRoutes);

app.use("/api/dashboard", dashboardRoutes);

// Health check route
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "NGO Staff Management API is running",
  });
});

app.get("/api/db-check", async (_req, res) => {
  try {
    await prisma.$connect();

    res.status(200).json({
      success: true,
      message: "Database connected successfully",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.use(errorMiddleware);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Environment: ${env.nodeEnv}`);
});