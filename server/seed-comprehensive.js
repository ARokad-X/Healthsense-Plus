import dotenv from "dotenv";
import connectDB from "./config/database.js";
import User from "./models/User.js";
import Appointment from "./models/Appointment.js";
import MedicalRecord from "./models/MedicalRecord.js";

dotenv.config();

const seedComprehensiveData = async () => {
  try {
    await connectDB();
    console.log("🌱 Starting comprehensive data seeding...");

    // Clear existing data
    await User.deleteMany({});
    await Appointment.deleteMany({});
    await MedicalRecord.deleteMany({});
    console.log("✅ Cleared existing data");

    // Create Admin User
    const admin = new User({
      firstName: "System",
      lastName: "Administrator",
      email: "admin@gmail.com",
      password: "admin123",
      role: "admin",
      isApproved: true,
      phone: "+1-555-0100",
      bio: "System administrator managing the HealthSensePlus platform",
      preferences: {
        emailNotifications: true,
        smsNotifications: true,
        appointmentReminders: true,
      },
    });
    await admin.save();
    console.log("✅ Admin user created");

    // Create Sample Doctors
    const doctors = [
      {
        firstName: "Dr. Sarah",
        lastName: "Johnson",
        email: "doctor@healthsenseplus.com",
        password: "doctor123456",
        role: "doctor",
        specialization: "Cardiology",
        licenseNumber: "MD12345678",
        yearsOfExperience: 8,
        consultationFee: 150,
        phone: "+1-555-0201",
        bio: "Experienced cardiologist specializing in heart disease prevention and treatment",
        education: [
          { degree: "MD", institution: "Harvard Medical School", year: 2015 },
          { degree: "Residency", institution: "Mayo Clinic", year: 2019 },
        ],
        certifications: [
          "Board Certified Cardiologist",
          "Advanced Cardiac Life Support",
        ],
        availableHours: {
          monday: { start: "09:00", end: "17:00", available: true },
          tuesday: { start: "09:00", end: "17:00", available: true },
          wednesday: { start: "09:00", end: "17:00", available: true },
          thursday: { start: "09:00", end: "17:00", available: true },
          friday: { start: "09:00", end: "17:00", available: true },
          saturday: { start: "09:00", end: "13:00", available: true },
          sunday: { start: "", end: "", available: false },
        },
        isApproved: true,
      },
      {
        firstName: "Dr. Michael",
        lastName: "Chen",
        email: "dr.chen@healthsenseplus.com",
        password: "doctor123456",
        role: "doctor",
        specialization: "Dermatology",
        licenseNumber: "MD87654321",
        yearsOfExperience: 12,
        consultationFee: 120,
        phone: "+1-555-0202",
        bio: "Board-certified dermatologist with expertise in skin cancer prevention and cosmetic dermatology",
        education: [
          { degree: "MD", institution: "Stanford Medical School", year: 2011 },
          { degree: "Dermatology Residency", institution: "UCSF", year: 2015 },
        ],
        certifications: [
          "Board Certified Dermatologist",
          "Mohs Surgery Certified",
        ],
        isApproved: true,
      },
      {
        firstName: "Dr. Emily",
        lastName: "Rodriguez",
        email: "dr.rodriguez@healthsenseplus.com",
        password: "doctor123456",
        role: "doctor",
        specialization: "Pediatrics",
        licenseNumber: "MD11223344",
        yearsOfExperience: 6,
        consultationFee: 100,
        phone: "+1-555-0203",
        bio: "Pediatrician dedicated to providing comprehensive care for children and adolescents",
        education: [
          { degree: "MD", institution: "Johns Hopkins", year: 2017 },
          {
            degree: "Pediatrics Residency",
            institution: "Children's Hospital Boston",
            year: 2020,
          },
        ],
        certifications: [
          "Board Certified Pediatrician",
          "Pediatric Advanced Life Support",
        ],
        isApproved: true,
      },
      {
        firstName: "Dr. James",
        lastName: "Wilson",
        email: "dr.wilson@healthsenseplus.com",
        password: "doctor123456",
        role: "doctor",
        specialization: "Orthopedics",
        licenseNumber: "MD55667788",
        yearsOfExperience: 15,
        consultationFee: 200,
        phone: "+1-555-0204",
        bio: "Orthopedic surgeon specializing in sports medicine and joint replacement",
        isApproved: false, // Pending approval
      },
    ];

    const savedDoctors = [];
    for (const doctorData of doctors) {
      const doctor = new User(doctorData);
      await doctor.save();
      savedDoctors.push(doctor);
    }
    console.log(
      `✅ Created ${savedDoctors.length} doctors (1 pending approval)`,
    );

    // Create Sample Patients
    const patients = [
      {
        firstName: "John",
        lastName: "Doe",
        email: "patient@healthsenseplus.com",
        password: "patient123456",
        role: "patient",
        phone: "+1-555-0301",
        dateOfBirth: new Date("1985-06-15"),
        gender: "male",
        bloodType: "O+",
        height: 180, // cm
        weight: 75, // kg
        address: {
          street: "123 Main St",
          city: "Boston",
          state: "MA",
          zipCode: "02101",
          country: "United States",
        },
        emergencyContact: {
          name: "Jane Doe",
          relationship: "Spouse",
          phone: "+1-555-0302",
          email: "jane.doe@email.com",
        },
        allergies: ["Penicillin", "Shellfish"],
        chronicConditions: ["Hypertension"],
        currentMedications: [
          {
            name: "Lisinopril",
            dosage: "10mg",
            frequency: "Once daily",
            prescribedBy: "Dr. Sarah Johnson",
            startDate: new Date("2024-01-01"),
          },
        ],
        insuranceInfo: {
          provider: "Blue Cross Blue Shield",
          policyNumber: "BC123456789",
          groupNumber: "GRP001",
          expiryDate: new Date("2024-12-31"),
        },
        healthMetrics: [
          {
            type: "bloodPressure",
            value: { systolic: 120, diastolic: 80 },
            unit: "mmHg",
            recordedAt: new Date("2024-01-15"),
          },
          {
            type: "weight",
            value: 75.2,
            unit: "kg",
            recordedAt: new Date("2024-01-15"),
          },
          {
            type: "heartRate",
            value: 72,
            unit: "bpm",
            recordedAt: new Date("2024-01-15"),
          },
        ],
      },
      {
        firstName: "Alice",
        lastName: "Smith",
        email: "alice.smith@email.com",
        password: "patient123456",
        role: "patient",
        phone: "+1-555-0303",
        dateOfBirth: new Date("1990-03-22"),
        gender: "female",
        bloodType: "A+",
        height: 165,
        weight: 62,
        address: {
          street: "456 Oak Ave",
          city: "Cambridge",
          state: "MA",
          zipCode: "02139",
          country: "United States",
        },
        allergies: ["Pollen"],
        healthMetrics: [
          {
            type: "weight",
            value: 62.1,
            unit: "kg",
            recordedAt: new Date("2024-01-10"),
          },
          {
            type: "bloodPressure",
            value: { systolic: 110, diastolic: 70 },
            unit: "mmHg",
            recordedAt: new Date("2024-01-10"),
          },
        ],
      },
      {
        firstName: "Robert",
        lastName: "Johnson",
        email: "robert.johnson@email.com",
        password: "patient123456",
        role: "patient",
        phone: "+1-555-0304",
        dateOfBirth: new Date("1978-11-05"),
        gender: "male",
        bloodType: "B+",
        height: 175,
        weight: 80,
        allergies: ["Latex"],
        chronicConditions: ["Diabetes Type 2"],
        healthMetrics: [
          {
            type: "bloodSugar",
            value: 95,
            unit: "mg/dL",
            recordedAt: new Date("2024-01-12"),
          },
          {
            type: "weight",
            value: 79.8,
            unit: "kg",
            recordedAt: new Date("2024-01-12"),
          },
        ],
      },
    ];

    const savedPatients = [];
    for (const patientData of patients) {
      const patient = new User(patientData);
      await patient.save();
      savedPatients.push(patient);
    }
    console.log(`✅ Created ${savedPatients.length} patients with health data`);

    // Create Sample Appointments
    const appointments = [
      {
        patient: savedPatients[0]._id,
        doctor: savedDoctors[0]._id,
        date: new Date("2024-02-15"),
        time: "10:00",
        reason: "Regular checkup and blood pressure monitoring",
        type: "consultation",
        status: "completed",
        notes:
          "Patient doing well. Blood pressure under control with current medication.",
        diagnosis: "Well-controlled hypertension",
      },
      {
        patient: savedPatients[0]._id,
        doctor: savedDoctors[0]._id,
        date: new Date("2024-03-20"),
        time: "14:30",
        reason: "Follow-up appointment for hypertension",
        type: "follow-up",
        status: "confirmed",
      },
      {
        patient: savedPatients[1]._id,
        doctor: savedDoctors[1]._id,
        date: new Date("2024-02-28"),
        time: "11:00",
        reason: "Skin examination and mole check",
        type: "consultation",
        status: "completed",
      },
      {
        patient: savedPatients[1]._id,
        doctor: savedDoctors[2]._id,
        date: new Date("2024-03-25"),
        time: "09:30",
        reason: "Annual wellness visit",
        type: "check-up",
        status: "pending",
      },
      {
        patient: savedPatients[2]._id,
        doctor: savedDoctors[0]._id,
        date: new Date("2024-03-18"),
        time: "15:00",
        reason: "Diabetes management consultation",
        type: "consultation",
        status: "confirmed",
      },
    ];

    const savedAppointments = [];
    for (const appointmentData of appointments) {
      const appointment = new Appointment(appointmentData);
      await appointment.save();
      savedAppointments.push(appointment);
    }
    console.log(`✅ Created ${savedAppointments.length} appointments`);

    // Create Sample Medical Records
    const medicalRecords = [
      {
        patient: savedPatients[0]._id,
        doctor: savedDoctors[0]._id,
        appointment: savedAppointments[0]._id,
        title: "Hypertension Management Plan",
        description:
          "Comprehensive treatment plan for managing high blood pressure",
        type: "consultation",
        date: new Date("2024-02-15"),
        vitalSigns: {
          bloodPressure: "120/80",
          heartRate: 72,
          temperature: 98.6,
          weight: 75.2,
        },
        medications: [
          {
            name: "Lisinopril",
            dosage: "10mg",
            frequency: "Once daily",
            duration: "Ongoing",
            instructions: "Take in the morning with food",
          },
        ],
        diagnosis: "Essential hypertension, well controlled",
        treatment:
          "Continue current medication regimen, lifestyle modifications",
      },
      {
        patient: savedPatients[0]._id,
        title: "Blood Test Results - January 2024",
        description: "Comprehensive metabolic panel and lipid profile",
        type: "lab-result",
        date: new Date("2024-01-20"),
        vitalSigns: {
          weight: 75.0,
        },
      },
      {
        patient: savedPatients[1]._id,
        doctor: savedDoctors[1]._id,
        title: "Dermatological Examination",
        description: "Full body skin examination with dermatoscopy",
        type: "consultation",
        date: new Date("2024-02-28"),
        diagnosis: "No concerning lesions identified",
        treatment: "Continue regular self-examinations, sunscreen use",
      },
      {
        patient: savedPatients[2]._id,
        title: "Diabetes Monitoring Log",
        description: "Daily blood glucose readings for the past month",
        type: "other",
        date: new Date("2024-01-30"),
        vitalSigns: {
          weight: 79.8,
        },
      },
    ];

    const savedRecords = [];
    for (const recordData of medicalRecords) {
      const record = new MedicalRecord(recordData);
      await record.save();
      savedRecords.push(record);
    }
    console.log(`✅ Created ${savedRecords.length} medical records`);

    // Update last login times to make data more realistic
    await User.updateMany({}, { lastLoginAt: new Date() });

    console.log("\n🎉 Comprehensive data seeding completed successfully!");
    console.log("\n📋 Test Accounts Created:");
    console.log("👨‍💼 Admin: admin@gmail.com / admin123");
    console.log("👩‍⚕️ Doctor: doctor@healthsenseplus.com / doctor123456");
    console.log("👨‍⚕️ Doctor: dr.chen@healthsenseplus.com / doctor123456");
    console.log("👩‍⚕️ Doctor: dr.rodriguez@healthsenseplus.com / doctor123456");
    console.log(
      "👨‍⚕️ Doctor (Pending): dr.wilson@healthsenseplus.com / doctor123456",
    );
    console.log("🧑‍🦱 Patient: patient@healthsenseplus.com / patient123456");
    console.log("👩 Patient: alice.smith@email.com / patient123456");
    console.log("👨 Patient: robert.johnson@email.com / patient123456");
    console.log("\n📊 Data Summary:");
    console.log(
      `• ${savedDoctors.length} Doctors (${savedDoctors.filter((d) => d.isApproved).length} approved, 1 pending)`,
    );
    console.log(`• ${savedPatients.length} Patients with health metrics`);
    console.log(
      `• ${savedAppointments.length} Appointments (various statuses)`,
    );
    console.log(`• ${savedRecords.length} Medical records`);

    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding data:", error);
    process.exit(1);
  }
};

seedComprehensiveData();
