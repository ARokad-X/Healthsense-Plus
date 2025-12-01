import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import MedicalRecord from "../models/MedicalRecord.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "healthsenseplus_secret_key_2024";

// Middleware to verify JWT token
const authenticateToken = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Auth error:", error);
    res.status(401).json({ message: "Invalid token" });
  }
};

// Get user profile
router.get("/profile", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    // Update last login
    await user.updateLastLogin();

    res.json({ user });
  } catch (error) {
    console.error("Error fetching profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update user profile
router.patch("/profile", authenticateToken, async (req, res) => {
  try {
    const allowedUpdates = [
      "firstName",
      "lastName",
      "phone",
      "dateOfBirth",
      "gender",
      "address",
      "emergencyContact",
      "bio",
      "languages",
      "timezone",
      "preferences",
      "bloodType",
      "height",
      "weight",
      "allergies",
      "chronicConditions",
      "insuranceInfo",
      "consultationFee",
      "availableHours",
      "yearsOfExperience",
      "education",
      "certifications",
    ];

    const updates = {};
    Object.keys(req.body).forEach((key) => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true, runValidators: true },
    );

    res.json({
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    console.error("Error updating profile:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Add health metric
router.post("/health-metrics", authenticateToken, async (req, res) => {
  try {
    const { type, value, unit } = req.body;

    if (req.user.role !== "patient") {
      return res
        .status(403)
        .json({ message: "Only patients can add health metrics" });
    }

    const user = await User.findById(req.user._id);
    await user.addHealthMetric(type, value, unit, req.user._id);

    res.json({
      message: "Health metric added successfully",
      metric: user.healthMetrics[user.healthMetrics.length - 1],
    });
  } catch (error) {
    console.error("Error adding health metric:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get health metrics
router.get("/health-metrics", authenticateToken, async (req, res) => {
  try {
    const { type, limit = 50 } = req.query;

    const user = await User.findById(req.user._id);
    let metrics = user.healthMetrics;

    if (type) {
      metrics = metrics.filter((m) => m.type === type);
    }

    // Sort by date (newest first) and limit
    metrics = metrics
      .sort((a, b) => b.recordedAt - a.recordedAt)
      .slice(0, parseInt(limit));

    res.json({ metrics });
  } catch (error) {
    console.error("Error fetching health metrics:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user dashboard data
router.get("/dashboard", authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const userRole = req.user.role;

    let dashboardData = {
      user: req.user,
      stats: {},
      recentActivity: [],
    };

    if (userRole === "patient") {
      // Patient dashboard data
      const appointmentsCount = await Appointment.countDocuments({
        patient: userId,
      });
      const upcomingAppointments = await Appointment.countDocuments({
        patient: userId,
        date: { $gte: new Date() },
        status: { $in: ["confirmed", "pending"] },
      });
      const completedAppointments = await Appointment.countDocuments({
        patient: userId,
        status: "completed",
      });
      const medicalRecords = await MedicalRecord.countDocuments({
        patient: userId,
      });

      // Recent appointments
      const recentAppointments = await Appointment.find({ patient: userId })
        .populate("doctor", "firstName lastName specialization")
        .sort({ date: -1 })
        .limit(5);

      // Health metrics trends
      const user = await User.findById(userId);
      const recentMetrics = user.healthMetrics
        .sort((a, b) => b.recordedAt - a.recordedAt)
        .slice(0, 10);

      dashboardData.stats = {
        totalAppointments: appointmentsCount,
        upcomingAppointments,
        completedAppointments,
        medicalRecords,
        lastCheckup: recentAppointments[0]?.date || null,
      };

      dashboardData.recentActivity = recentAppointments;
      dashboardData.healthMetrics = recentMetrics;
    } else if (userRole === "doctor") {
      // Doctor dashboard data
      const appointmentsCount = await Appointment.countDocuments({
        doctor: userId,
      });
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const todayAppointments = await Appointment.countDocuments({
        doctor: userId,
        date: { $gte: todayStart, $lte: todayEnd },
      });

      const pendingAppointments = await Appointment.countDocuments({
        doctor: userId,
        status: "pending",
      });

      const completedAppointments = await Appointment.countDocuments({
        doctor: userId,
        status: "completed",
      });

      // Recent appointments
      const recentAppointments = await Appointment.find({ doctor: userId })
        .populate("patient", "firstName lastName")
        .sort({ date: -1 })
        .limit(10);

      // Unique patients count
      const uniquePatients = await Appointment.distinct("patient", {
        doctor: userId,
      });

      dashboardData.stats = {
        totalAppointments: appointmentsCount,
        todayAppointments,
        pendingAppointments,
        completedAppointments,
        totalPatients: uniquePatients.length,
      };

      dashboardData.recentActivity = recentAppointments;
    } else if (userRole === "admin") {
      // Admin dashboard data
      const totalUsers = await User.countDocuments();
      const totalDoctors = await User.countDocuments({
        role: "doctor",
        isApproved: true,
      });
      const totalPatients = await User.countDocuments({ role: "patient" });
      const pendingDoctors = await User.countDocuments({
        role: "doctor",
        isApproved: false,
      });
      const totalAppointments = await Appointment.countDocuments();

      // Recent registrations
      const recentUsers = await User.find()
        .select("firstName lastName email role createdAt isApproved")
        .sort({ createdAt: -1 })
        .limit(10);

      // Monthly stats
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const newUsersThisMonth = await User.countDocuments({
        createdAt: { $gte: thirtyDaysAgo },
      });

      const appointmentsThisMonth = await Appointment.countDocuments({
        createdAt: { $gte: thirtyDaysAgo },
      });

      dashboardData.stats = {
        totalUsers,
        totalDoctors,
        totalPatients,
        pendingDoctors,
        totalAppointments,
        newUsersThisMonth,
        appointmentsThisMonth,
      };

      dashboardData.recentActivity = recentUsers;
    }

    res.json(dashboardData);
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get user analytics (for charts and graphs)
router.get("/analytics", authenticateToken, async (req, res) => {
  try {
    const { timeRange = "3months" } = req.query;
    const userId = req.user._id;
    const userRole = req.user.role;

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();

    switch (timeRange) {
      case "1month":
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case "6months":
        startDate.setMonth(startDate.getMonth() - 6);
        break;
      case "1year":
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default: // 3months
        startDate.setMonth(startDate.getMonth() - 3);
    }

    let analyticsData = {};

    if (userRole === "patient") {
      // Health metrics trends
      const user = await User.findById(userId);
      const healthMetrics = user.healthMetrics.filter(
        (m) => m.recordedAt >= startDate && m.recordedAt <= endDate,
      );

      // Group by type and date
      const metricsByType = {};
      healthMetrics.forEach((metric) => {
        if (!metricsByType[metric.type]) {
          metricsByType[metric.type] = [];
        }
        metricsByType[metric.type].push({
          date: metric.recordedAt,
          value: metric.value,
          unit: metric.unit,
        });
      });

      // Appointment trends
      const appointments = await Appointment.aggregate([
        {
          $match: {
            patient: userId,
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
      ]);

      // Calculate summary statistics
      const totalAppointments = await Appointment.countDocuments({
        patient: userId,
      });
      const completedAppointments = await Appointment.countDocuments({
        patient: userId,
        status: "completed",
      });

      // Calculate average heart rate
      const heartRateMetrics = healthMetrics.filter(
        (m) => m.type === "heartRate",
      );
      const averageHeartRate =
        heartRateMetrics.length > 0
          ? heartRateMetrics.reduce((sum, m) => sum + m.value, 0) /
            heartRateMetrics.length
          : 0;

      // Calculate weight change
      const weightMetrics = healthMetrics
        .filter((m) => m.type === "weight")
        .sort((a, b) => a.recordedAt - b.recordedAt);
      const weightChange =
        weightMetrics.length >= 2
          ? weightMetrics[weightMetrics.length - 1].value -
            weightMetrics[0].value
          : 0;

      // Get last checkup
      const lastCheckup = await Appointment.findOne({
        patient: userId,
        status: "completed",
      }).sort({ date: -1 });

      analyticsData = {
        healthMetrics: metricsByType,
        appointmentTrends: appointments,
        summary: {
          totalAppointments,
          completedAppointments,
          averageHeartRate: Math.round(averageHeartRate),
          weightChange: Math.round(weightChange * 10) / 10,
          lastCheckup: lastCheckup?.date || null,
        },
      };
    } else if (userRole === "doctor") {
      // Appointment analytics
      const appointmentStats = await Appointment.aggregate([
        {
          $match: {
            doctor: userId,
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              status: "$status",
            },
            count: { $sum: 1 },
          },
        },
      ]);

      // Patient distribution
      const patientStats = await Appointment.aggregate([
        {
          $match: {
            doctor: userId,
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: "$patient",
            appointmentCount: { $sum: 1 },
          },
        },
        {
          $group: {
            _id: "$appointmentCount",
            patientCount: { $sum: 1 },
          },
        },
      ]);

      analyticsData = {
        appointmentStats,
        patientStats,
      };
    } else if (userRole === "admin") {
      // System-wide analytics
      const userGrowth = await User.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
              role: "$role",
            },
            count: { $sum: 1 },
          },
        },
      ]);

      const appointmentGrowth = await Appointment.aggregate([
        {
          $match: {
            createdAt: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
      ]);

      analyticsData = {
        userGrowth,
        appointmentGrowth,
      };
    }

    res.json(analyticsData);
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
