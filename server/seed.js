import dotenv from "dotenv";
import connectDB from "./config/database.js";
import User from "./models/User.js";

dotenv.config();

const seedAdmin = async () => {
  try {
    await connectDB();

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      email: "admin@healthsenseplus.com",
    });

    if (existingAdmin) {
      console.log("Admin user already exists");
      return;
    }

    // Create admin user
    const admin = new User({
      firstName: "System",
      lastName: "Administrator",
      email: "admin@healthsenseplus.com",
      password: "admin123456",
      role: "admin",
      isApproved: true,
    });

    await admin.save();
    console.log("Admin user created successfully");
    console.log("Email: admin@healthsenseplus.com");
    console.log("Password: admin123456");

    // Create a sample doctor
    const doctor = new User({
      firstName: "Dr. Sarah",
      lastName: "Johnson",
      email: "doctor@healthsenseplus.com",
      password: "doctor123456",
      role: "doctor",
      specialization: "Cardiology",
      licenseNumber: "MD12345678",
      isApproved: true,
    });

    await doctor.save();
    console.log("Sample doctor created successfully");
    console.log("Email: doctor@healthsenseplus.com");
    console.log("Password: doctor123456");

    // Create a sample patient
    const patient = new User({
      firstName: "John",
      lastName: "Doe",
      email: "patient@healthsenseplus.com",
      password: "patient123456",
      role: "patient",
      isApproved: true,
    });

    await patient.save();
    console.log("Sample patient created successfully");
    console.log("Email: patient@healthsenseplus.com");
    console.log("Password: patient123456");

    process.exit(0);
  } catch (error) {
    console.error("Error seeding admin user:", error);
    process.exit(1);
  }
};

seedAdmin();
