import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";
import MedicalRecord from "../models/MedicalRecord.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "healthsenseplus_secret_key_2024";

// Middleware to verify admin token
const authenticateAdmin = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user || user.role !== "admin") {
      return res.status(403).json({ message: "Admin access required" });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error("Admin auth error:", error);
    res.status(401).json({ message: "Invalid token" });
  }
};

// Get admin dashboard data
router.get("/dashboard", authenticateAdmin, async (req, res) => {
  try {
    // Get user statistics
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

    // Get pending doctors for approval
    const pendingDoctorsList = await User.find({
      role: "doctor",
      isApproved: false,
    })
      .select("-password")
      .limit(10);

    const stats = {
      totalUsers,
      totalDoctors,
      totalPatients,
      pendingDoctors,
      totalAppointments,
    };

    res.json({
      stats,
      pendingDoctors: pendingDoctorsList,
    });
  } catch (error) {
    console.error("Error fetching admin dashboard:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Approve doctor
router.patch("/doctors/:id/approve", authenticateAdmin, async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    doctor.isApproved = true;
    await doctor.save();

    res.json({
      message: "Doctor approved successfully",
      doctor: doctor.toJSON(),
    });
  } catch (error) {
    console.error("Error approving doctor:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Reject doctor
router.patch("/doctors/:id/reject", authenticateAdmin, async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id);

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // For now, we'll just delete the rejected doctor
    // In production, you might want to keep a record and send notification
    await User.findByIdAndDelete(req.params.id);

    res.json({
      message: "Doctor registration rejected and removed",
    });
  } catch (error) {
    console.error("Error rejecting doctor:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all users
router.get("/users", authenticateAdmin, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const role = req.query.role;
    const skip = (page - 1) * limit;

    let query = {};
    if (role && ["patient", "doctor", "admin"].includes(role)) {
      query.role = role;
    }

    const users = await User.find(query)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update user status
router.patch("/users/:id/status", authenticateAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.status = status;
    await user.save();

    res.json({
      message: `User ${status} successfully`,
      user: user.toJSON(),
    });
  } catch (error) {
    console.error("Error updating user status:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get doctor details for approval
router.get("/doctors/:id/details", authenticateAdmin, async (req, res) => {
  try {
    const doctor = await User.findById(req.params.id)
      .select("-password")
      .lean();

    if (!doctor || doctor.role !== "doctor") {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({
      doctor,
    });
  } catch (error) {
    console.error("Error fetching doctor details:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Generate reports
router.post("/reports/generate", authenticateAdmin, async (req, res) => {
  try {
    const { type, dateRange } = req.body;

    // In a real app, this would queue a background job
    // For now, we'll simulate report generation
    const reportId = new Date().getTime().toString();

    // Simulate processing time
    setTimeout(async () => {
      // In production, this would save to database
      console.log(
        `Report ${reportId} generated for type: ${type}, range: ${dateRange}`,
      );
    }, 2000);

    res.json({
      message: "Report generation started",
      reportId,
      type,
      dateRange,
      status: "processing",
    });
  } catch (error) {
    console.error("Error generating report:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get reports list
router.get("/reports", authenticateAdmin, async (req, res) => {
  try {
    // In a real app, this would fetch from database
    // For now, we'll return mock data
    const reports = [
      {
        _id: "1",
        type: "user_activity",
        name: "User Activity Report",
        status: "completed",
        dateRange: "last_30_days",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
        description: "User login and activity statistics",
      },
      {
        _id: "2",
        type: "appointments",
        name: "Appointments Report",
        status: "completed",
        dateRange: "last_7_days",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
        description: "Appointment booking and completion rates",
      },
      {
        _id: "3",
        type: "system_health",
        name: "System Health Report",
        status: "processing",
        dateRange: "last_30_days",
        createdAt: new Date(), // now
        description: "Server performance and error monitoring",
      },
    ];

    res.json({
      reports,
    });
  } catch (error) {
    console.error("Error fetching reports:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get reports for viewing
router.get("/reports/view", authenticateAdmin, async (req, res) => {
  try {
    // In a real app, this would fetch from database
    const reports = [
      {
        _id: "1",
        type: "user_activity",
        name: "User Activity Report - March 2024",
        status: "completed",
        dateRange: "last_30_days",
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        description: "Comprehensive user activity analysis",
      },
      {
        _id: "2",
        type: "appointments",
        name: "Weekly Appointments Summary",
        status: "completed",
        dateRange: "last_7_days",
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        description: "Appointment trends and doctor utilization",
      },
      {
        _id: "3",
        type: "doctor_performance",
        name: "Doctor Performance Analysis",
        status: "completed",
        dateRange: "last_90_days",
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        description: "Doctor productivity and patient satisfaction metrics",
      },
    ];

    res.json({
      reports,
    });
  } catch (error) {
    console.error("Error fetching reports for viewing:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get report data for visualization
router.get("/reports/:id/data", authenticateAdmin, async (req, res) => {
  try {
    const reportId = req.params.id;

    // Mock report data based on report ID
    let reportData = {};

    if (reportId === "1") {
      // User Activity Report
      reportData = {
        summary: {
          total_users: 1250,
          active_users: 892,
          new_registrations: 45,
          login_sessions: 3420,
        },
        charts: [
          {
            title: "Daily Active Users",
            type: "line",
            chartData: [
              { name: "Mar 1", value: 120 },
              { name: "Mar 2", value: 135 },
              { name: "Mar 3", value: 140 },
              { name: "Mar 4", value: 128 },
              { name: "Mar 5", value: 155 },
              { name: "Mar 6", value: 162 },
              { name: "Mar 7", value: 148 },
            ],
          },
          {
            title: "User Distribution by Role",
            type: "pie",
            chartData: [
              { name: "Patients", value: 890 },
              { name: "Doctors", value: 45 },
              { name: "Admins", value: 3 },
            ],
          },
        ],
        tableData: [
          {
            date: "2024-03-01",
            logins: 234,
            registrations: 5,
            active_users: 189,
          },
          {
            date: "2024-03-02",
            logins: 256,
            registrations: 8,
            active_users: 201,
          },
          {
            date: "2024-03-03",
            logins: 289,
            registrations: 12,
            active_users: 223,
          },
        ],
      };
    } else if (reportId === "2") {
      // Appointments Report
      reportData = {
        summary: {
          total_appointments: 456,
          completed_appointments: 389,
          cancelled_appointments: 45,
          pending_appointments: 22,
        },
        charts: [
          {
            title: "Appointment Status Distribution",
            type: "bar",
            chartData: [
              { name: "Completed", value: 389 },
              { name: "Cancelled", value: 45 },
              { name: "Pending", value: 22 },
            ],
          },
        ],
        tableData: [
          {
            date: "2024-03-01",
            total: 45,
            completed: 38,
            cancelled: 5,
            pending: 2,
          },
          {
            date: "2024-03-02",
            total: 52,
            completed: 44,
            cancelled: 6,
            pending: 2,
          },
          {
            date: "2024-03-03",
            total: 48,
            completed: 41,
            cancelled: 4,
            pending: 3,
          },
        ],
      };
    } else {
      // Default empty report
      reportData = {
        summary: {},
        charts: [],
        tableData: [],
      };
    }

    res.json(reportData);
  } catch (error) {
    console.error("Error fetching report data:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Download report
router.get("/reports/:id/download", authenticateAdmin, async (req, res) => {
  try {
    // In a real app, this would generate and return actual file
    // For now, we'll return a mock PDF response
    const reportId = req.params.id;

    // Mock PDF content
    const pdfContent = `Report ID: ${reportId}\nGenerated: ${new Date().toISOString()}\nThis is a mock PDF report.`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="report_${reportId}.pdf"`,
    );
    res.send(Buffer.from(pdfContent, "utf8"));
  } catch (error) {
    console.error("Error downloading report:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get system analytics
router.get("/analytics", authenticateAdmin, async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // User registration trends
    const userRegistrations = await User.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            role: "$role",
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.date": 1 },
      },
    ]);

    // Appointment trends
    const appointmentTrends = await Appointment.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            status: "$status",
          },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.date": 1 },
      },
    ]);

    // Popular specializations
    const specializations = await User.aggregate([
      {
        $match: {
          role: "doctor",
          isApproved: true,
          specialization: { $exists: true },
        },
      },
      {
        $group: {
          _id: "$specialization",
          count: { $sum: 1 },
        },
      },
      {
        $sort: { count: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    res.json({
      userRegistrations,
      appointmentTrends,
      specializations,
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete user (admin only - use with caution)
router.delete("/users/:id", authenticateAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Prevent deleting admin users
    if (user.role === "admin") {
      return res.status(403).json({ message: "Cannot delete admin users" });
    }

    // Delete related data
    await Appointment.deleteMany({
      $or: [{ patient: user._id }, { doctor: user._id }],
    });

    await MedicalRecord.deleteMany({
      $or: [{ patient: user._id }, { doctor: user._id }],
    });

    await User.findByIdAndDelete(req.params.id);

    res.json({
      message: "User and related data deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting user:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
