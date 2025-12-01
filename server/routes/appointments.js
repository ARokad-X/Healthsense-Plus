import express from "express";
import jwt from "jsonwebtoken";
import Appointment from "../models/Appointment.js";
import User from "../models/User.js";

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

// Get patient appointments
router.get("/patient", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res.status(403).json({ message: "Access denied" });
    }

    const appointments = await Appointment.find({ patient: req.user._id })
      .populate("doctor", "firstName lastName specialization")
      .sort({ date: -1 })
      .limit(10);

    res.json({ appointments });
  } catch (error) {
    console.error("Error fetching patient appointments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get doctor appointments
router.get("/doctor", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { startDate, endDate } = req.query;
    let query = { doctor: req.user._id };

    // Add date range filtering if provided
    if (startDate && endDate) {
      query.date = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }

    const appointments = await Appointment.find(query)
      .populate("patient", "firstName lastName email")
      .sort({ date: -1 })
      .limit(startDate && endDate ? 100 : 20); // More results for date range queries

    // Calculate stats
    const totalAppointments = await Appointment.countDocuments({
      doctor: req.user._id,
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todayAppointments = await Appointment.countDocuments({
      doctor: req.user._id,
      date: { $gte: today, $lt: tomorrow },
    });

    const pendingAppointments = await Appointment.countDocuments({
      doctor: req.user._id,
      status: "pending",
    });

    const completedAppointments = await Appointment.countDocuments({
      doctor: req.user._id,
      status: "completed",
    });

    const stats = {
      totalAppointments,
      todayAppointments,
      pendingAppointments,
      completedAppointments,
    };

    res.json({ appointments, stats });
  } catch (error) {
    console.error("Error fetching doctor appointments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Create new appointment
router.post("/", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "patient") {
      return res
        .status(403)
        .json({ message: "Only patients can book appointments" });
    }

    const { doctorId, date, time, reason, type = "consultation" } = req.body;

    // Verify doctor exists and is approved
    const doctor = await User.findById(doctorId);
    if (!doctor || doctor.role !== "doctor" || !doctor.isApproved) {
      return res.status(400).json({ message: "Invalid doctor selected" });
    }

    // Check if appointment slot is available
    const existingAppointment = await Appointment.findOne({
      doctor: doctorId,
      date: new Date(date),
      time,
      status: { $in: ["pending", "confirmed"] },
    });

    if (existingAppointment) {
      return res
        .status(400)
        .json({ message: "This time slot is not available" });
    }

    const appointment = new Appointment({
      patient: req.user._id,
      doctor: doctorId,
      date: new Date(date),
      time,
      reason,
      type,
      status: "pending",
    });

    await appointment.save();
    await appointment.populate("doctor", "firstName lastName specialization");

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Update appointment status (for doctors)
router.patch("/:id/:action", authenticateToken, async (req, res) => {
  try {
    const { id, action } = req.params;

    if (!["confirm", "cancel", "complete"].includes(action)) {
      return res.status(400).json({ message: "Invalid action" });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Check permissions
    if (
      req.user.role === "doctor" &&
      !appointment.doctor.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    if (
      req.user.role === "patient" &&
      !appointment.patient.equals(req.user._id)
    ) {
      return res.status(403).json({ message: "Access denied" });
    }

    // Update status based on action
    let newStatus;
    switch (action) {
      case "confirm":
        newStatus = "confirmed";
        break;
      case "cancel":
        newStatus = "cancelled";
        appointment.cancelledBy = req.user._id;
        appointment.cancelledAt = new Date();
        if (req.body.reason) {
          appointment.cancellationReason = req.body.reason;
        }
        break;
      case "complete":
        newStatus = "completed";
        if (req.body.notes) {
          appointment.notes = req.body.notes;
        }
        if (req.body.prescription) {
          appointment.prescription = req.body.prescription;
        }
        break;
    }

    appointment.status = newStatus;
    await appointment.save();

    res.json({
      message: `Appointment ${action}ed successfully`,
      appointment,
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get all appointments (admin only)
router.get("/all", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const appointments = await Appointment.find()
      .populate("patient", "firstName lastName email")
      .populate("doctor", "firstName lastName specialization")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Appointment.countDocuments();

    res.json({
      appointments,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total,
      },
    });
  } catch (error) {
    console.error("Error fetching all appointments:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
