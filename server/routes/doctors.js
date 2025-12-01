import express from "express";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Appointment from "../models/Appointment.js";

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

// Get all approved doctors
router.get("/", authenticateToken, async (req, res) => {
  try {
    const { specialization, search } = req.query;

    let query = {
      role: "doctor",
      isApproved: true,
      isActive: true,
    };

    // Filter by specialization if provided
    if (specialization) {
      query.specialization = { $regex: specialization, $options: "i" };
    }

    // Search by name if provided
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
      ];
    }

    const doctors = await User.find(query)
      .select("firstName lastName email specialization licenseNumber createdAt")
      .sort({ firstName: 1 });

    res.json({ doctors });
  } catch (error) {
    console.error("Error fetching doctors:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get doctor's patients (must come before /:id route)
router.get("/patients", authenticateToken, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    // Get all unique patients who have appointments with this doctor
    const appointments = await Appointment.find({ doctor: req.user._id })
      .populate(
        "patient",
        "firstName lastName email phone dateOfBirth gender bloodType allergies chronicConditions healthMetrics",
      )
      .sort({ date: -1 });

    // Group appointments by patient and get unique patients
    const patientsMap = new Map();

    appointments.forEach((appointment) => {
      if (appointment.patient) {
        const patientId = appointment.patient._id.toString();
        if (!patientsMap.has(patientId)) {
          const patient = appointment.patient.toObject();
          patient.appointments = [];
          patient.age = patient.dateOfBirth
            ? Math.floor(
                (new Date() - new Date(patient.dateOfBirth)) /
                  (365.25 * 24 * 60 * 60 * 1000),
              )
            : null;
          patientsMap.set(patientId, patient);
        }
        patientsMap.get(patientId).appointments.push({
          _id: appointment._id,
          date: appointment.date,
          time: appointment.time,
          status: appointment.status,
          reason: appointment.reason,
          type: appointment.type,
        });
      }
    });

    const patients = Array.from(patientsMap.values());

    res.json({
      patients,
      totalPatients: patients.length,
      totalAppointments: appointments.length,
    });
  } catch (error) {
    console.error("Error fetching doctor patients:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get doctor by ID
router.get("/:id", authenticateToken, async (req, res) => {
  try {
    const doctor = await User.findOne({
      _id: req.params.id,
      role: "doctor",
      isApproved: true,
      isActive: true,
    }).select(
      "firstName lastName email specialization licenseNumber createdAt",
    );

    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    res.json({ doctor });
  } catch (error) {
    console.error("Error fetching doctor:", error);
    res.status(500).json({ message: "Server error" });
  }
});

// Get doctor availability (future enhancement)
router.get("/:id/availability", authenticateToken, async (req, res) => {
  try {
    const { date } = req.query;

    // This is a simplified version - in a real app, you'd check actual availability
    const availableSlots = [
      "09:00",
      "09:30",
      "10:00",
      "10:30",
      "11:00",
      "11:30",
      "14:00",
      "14:30",
      "15:00",
      "15:30",
      "16:00",
      "16:30",
      "17:00",
    ];

    res.json({
      date,
      availableSlots,
    });
  } catch (error) {
    console.error("Error fetching availability:", error);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
