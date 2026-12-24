import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
    },
    // "IN" = India, "INT" = international (outside India). Drives currency pricing.
    country: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 8,
    },
    // Postal code / PIN code (optional). 6 digits for India, varies internationally.
    postalCode: {
      type: String,
      trim: true,
      maxlength: 12,
    },
    dob: {
      type: Date,
    },
    password: {
      type: String,
      required() { return !this.identities?.length; },
      minlength: 8,
      select: false,
    },
    identities: {
      type: [{
        _id: false,
        provider: { type: String, enum: ["google", "facebook"], required: true },
        subject: { type: String, required: true },
        emailVerified: Boolean,
      }],
      default: undefined,
      select: false,
    },
    lastLoginAt: Date,
    cmsPermissions: {type:[String],default:undefined},
    role: {
      type: String,
      enum: ["user", "instructor", "admin"],
      default: "user",
    },
    // Instructor profile (only used when role === "instructor")
    instructorType: {
      type: String,
      enum: ["full-time", "guest"],
    },
    specializations: {
      type: [String],
      default: [],
    },
    bio: {
      type: String,
      default: "",
    },
    courseIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Course",
      },
    ],
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    refreshTokenHash: {
      type: String,
      default: "",
      select: false,
    },
    avatar: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

userSchema.index(
  { "identities.provider": 1, "identities.subject": 1 },
  { unique: true, partialFilterExpression: { "identities.subject": { $exists: true } } }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = async function (candidate) {
  return !!this.password && bcrypt.compare(candidate, this.password);
};

userSchema.methods.toPublicJSON = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    phone: this.phone,
    country: this.country || null,
    postalCode: this.postalCode || null,
    role: this.role,
    avatar: this.avatar,
    bio: this.bio || "",
    dob: this.dob || null,
    isEmailVerified: this.isEmailVerified,
    createdAt: this.createdAt,
  };
};

const User = mongoose.model("User", userSchema);

export default User;
