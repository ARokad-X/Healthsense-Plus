import mongoose from "mongoose";
import User from "./models/User.js";
import { fileURLToPath } from "url";
import { dirname } from "path";
import dotenv from "dotenv";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config();

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/healthsenseplus";

async function setupAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB Connected:", mongoose.connection.host);

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: "admin@gmail.com" });

    if (existingAdmin) {
      // Update existing admin
      existingAdmin.password = "admin123";
      existingAdmin.firstName = "System";
      existingAdmin.lastName = "Administrator";
      existingAdmin.role = "admin";
      existingAdmin.isApproved = true;
      await existingAdmin.save();
      console.log("✅ Admin user updated with new credentials");
    } else {
      // Create new admin
      const admin = new User({
        firstName: "System",
        lastName: "Administrator",
        email: "admin@gmail.com",
        password: "admin123",
        role: "admin",
        isApproved: true,
        phone: "+91-9999999999",
        bio: "System administrator managing the HealthSensePlus platform",
        preferences: {
          emailNotifications: true,
          smsNotifications: true,
          appointmentReminders: true,
        },
      });
      await admin.save();
      console.log("✅ Admin user created");
    }

    console.log("\n🎉 Admin setup completed successfully!");
    console.log("\n📋 Admin Login Credentials:");
    console.log("👨‍💼 Email: admin@gmail.com");
    console.log("🔑 Password: admin123");
    console.log("\n💡 Use these credentials to login as admin");

    process.exit(0);
  } catch (error) {
    console.error("❌ Error setting up admin:", error);
    process.exit(1);
  }
}

setupAdmin();
