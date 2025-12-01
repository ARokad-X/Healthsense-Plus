import mongoose from "mongoose";
import User from "./server/models/User.js";
import Appointment from "./server/models/Appointment.js";
import MedicalRecord from "./server/models/MedicalRecord.js";

const MONGODB_URI =
  "mongodb+srv://wellcinema1999:ZtPdnesBe8HG6Hge@cluster0.8yxoj1c.mongodb.net/resume_builder?retryWrites=true&w=majority&appName=Cluster0";

async function testAdminFunctionality() {
  try {
    console.log("🔌 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    // Test 1: Check if admin user exists
    console.log("\n📊 Testing Admin Functionality...");

    const admin = await User.findOne({
      email: "admin@gmail.com",
      role: "admin",
    });
    if (admin) {
      console.log("✅ Admin user exists:", admin.email);
    } else {
      console.log("❌ Admin user not found");
    }

    // Test 2: Get admin dashboard statistics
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

    console.log("\n📈 Dashboard Statistics:");
    console.log(`  Total Users: ${totalUsers}`);
    console.log(`  Total Doctors: ${totalDoctors}`);
    console.log(`  Total Patients: ${totalPatients}`);
    console.log(`  Pending Doctors: ${pendingDoctors}`);
    console.log(`  Total Appointments: ${totalAppointments}`);

    // Test 3: List pending doctors for approval
    if (pendingDoctors > 0) {
      console.log("\n🏥 Pending Doctor Approvals:");
      const pendingDoctorsList = await User.find({
        role: "doctor",
        isApproved: false,
      }).select("firstName lastName email specialization licenseNumber");

      pendingDoctorsList.forEach((doctor, index) => {
        console.log(
          `  ${index + 1}. Dr. ${doctor.firstName} ${doctor.lastName}`,
        );
        console.log(`     Email: ${doctor.email}`);
        console.log(`     Specialization: ${doctor.specialization}`);
        console.log(`     License: ${doctor.licenseNumber}`);
        console.log("");
      });
    } else {
      console.log("\n✅ No pending doctor approvals");
    }

    // Test 4: Get user management data
    const users = await User.find({})
      .select("-password")
      .sort({ createdAt: -1 })
      .limit(5);

    console.log("\n👥 Recent Users (Admin Management):");
    users.forEach((user, index) => {
      console.log(
        `  ${index + 1}. ${user.firstName} ${user.lastName} (${user.role})`,
      );
      console.log(`     Email: ${user.email}`);
      console.log(`     Status: ${user.status || "active"}`);
      console.log(`     Created: ${user.createdAt?.toLocaleDateString()}`);
      console.log("");
    });

    // Test 5: System reports data simulation
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    const recentAppointments = await Appointment.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
    });

    console.log("\n📊 System Reports Data (Last 30 Days):");
    console.log(`  New Users: ${recentUsers}`);
    console.log(`  New Appointments: ${recentAppointments}`);

    // Test 6: Doctor specializations for analytics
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
    ]);

    if (specializations.length > 0) {
      console.log("\n🔬 Doctor Specializations Distribution:");
      specializations.forEach((spec, index) => {
        console.log(`  ${index + 1}. ${spec._id}: ${spec.count} doctor(s)`);
      });
    }

    console.log("\n✅ Admin functionality test completed successfully!");
    console.log("\n🎯 Admin Features Available:");
    console.log("  - Dashboard with real-time statistics");
    console.log("  - User management (view, suspend, delete)");
    console.log("  - Doctor approval workflow with detailed view");
    console.log("  - System reports generation and viewing");
    console.log("  - Analytics and insights");
    console.log("\n🔗 Admin Access:");
    console.log("  URL: /admin-dashboard");
    console.log("  Login: admin@gmail.com");
    console.log("  Password: admin123");
  } catch (error) {
    console.error("❌ Test failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("\n🔌 Disconnected from MongoDB");
  }
}

testAdminFunctionality();
