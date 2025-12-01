import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["patient", "doctor", "admin"],
      default: "patient",
    },

    // Personal Information
    dateOfBirth: Date,
    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },
    phone: {
      type: String,
      trim: true,
    },
    address: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: {
        type: String,
        default: "United States",
      },
    },

    // Emergency Contact
    emergencyContact: {
      name: String,
      relationship: String,
      phone: String,
      email: String,
    },

    // Doctor-specific fields
    specialization: {
      type: String,
      required: function () {
        return this.role === "doctor";
      },
    },
    licenseNumber: {
      type: String,
      required: function () {
        return this.role === "doctor";
      },
      unique: true,
      sparse: true,
    },
    yearsOfExperience: {
      type: Number,
      min: 0,
    },
    education: [
      {
        degree: String,
        institution: String,
        year: Number,
      },
    ],
    certifications: [String],
    consultationFee: {
      type: Number,
      default: 0,
    },
    availableHours: {
      monday: { start: String, end: String, available: Boolean },
      tuesday: { start: String, end: String, available: Boolean },
      wednesday: { start: String, end: String, available: Boolean },
      thursday: { start: String, end: String, available: Boolean },
      friday: { start: String, end: String, available: Boolean },
      saturday: { start: String, end: String, available: Boolean },
      sunday: { start: String, end: String, available: Boolean },
    },
    isApproved: {
      type: Boolean,
      default: function () {
        return this.role !== "doctor";
      },
    },

    // Patient-specific fields
    bloodType: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    height: Number, // in cm
    weight: Number, // in kg
    allergies: [String],
    chronicConditions: [String],
    currentMedications: [
      {
        name: String,
        dosage: String,
        frequency: String,
        prescribedBy: String,
        startDate: Date,
        endDate: Date,
      },
    ],
    insuranceInfo: {
      provider: String,
      policyNumber: String,
      groupNumber: String,
      expiryDate: Date,
    },

    // Health Metrics (for analytics)
    healthMetrics: [
      {
        type: {
          type: String,
          enum: [
            "bloodPressure",
            "heartRate",
            "weight",
            "temperature",
            "bloodSugar",
            "oxygenSaturation",
          ],
        },
        value: mongoose.Schema.Types.Mixed, // Can be number or object for BP
        unit: String,
        recordedAt: {
          type: Date,
          default: Date.now,
        },
        recordedBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      },
    ],

    // Profile and Preferences
    profilePicture: String,
    bio: String,
    languages: [String],
    timezone: {
      type: String,
      default: "America/New_York",
    },
    preferences: {
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      smsNotifications: {
        type: Boolean,
        default: false,
      },
      appointmentReminders: {
        type: Boolean,
        default: true,
      },
    },

    // System fields
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: Date,
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for better performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1, isApproved: 1 });
userSchema.index({ specialization: 1 });
userSchema.index({ "healthMetrics.type": 1, "healthMetrics.recordedAt": -1 });

// Hash password before saving
userSchema.pre("save", async function (next) {
  // Update timestamp
  this.updatedAt = new Date();

  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Get full name
userSchema.virtual("fullName").get(function () {
  return `${this.firstName} ${this.lastName}`;
});

// Get age from date of birth
userSchema.virtual("age").get(function () {
  if (!this.dateOfBirth) return null;
  const today = new Date();
  const birthDate = new Date(this.dateOfBirth);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birthDate.getDate())
  ) {
    age--;
  }
  return age;
});

// Get latest health metrics
userSchema.methods.getLatestHealthMetric = function (type) {
  const metrics = this.healthMetrics.filter((m) => m.type === type);
  return metrics.sort((a, b) => b.recordedAt - a.recordedAt)[0] || null;
};

// Add health metric
userSchema.methods.addHealthMetric = function (type, value, unit, recordedBy) {
  this.healthMetrics.push({
    type,
    value,
    unit,
    recordedAt: new Date(),
    recordedBy,
  });
  return this.save();
};

// Remove password from JSON output
userSchema.methods.toJSON = function () {
  const user = this.toObject({ virtuals: true });
  delete user.password;
  return user;
};

// Update last login
userSchema.methods.updateLastLogin = function () {
  this.lastLoginAt = new Date();
  return this.save();
};

const User = mongoose.model("User", userSchema);

export default User;
