const mongoose = require("mongoose");

const userSchema = mongoose.Schema(
  {
    username: {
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
    phoneNumber: {
      type: String,
      required: false,
      default: "",
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    bio: {
      type: String,
      required: false,
      default: "",
    },
    profile: {
      type: String,
      required: false,
      default: "",
    },
    role: {
      type: String,
      enum: ["customer", "tailor", "shop"],
      default: "customer",
    },
    isApproved: {
      type: Boolean,
      default: function () {
        return this.role === "customer"; // auto approve customers
      },
    },
    location: {
      city: {
        type: String,
        required: false,
        default: "",
        trim: true,
      },
      state: {
        type: String,
        required: false,
        default: "",
        trim: true,
      },
      country: {
        type: String,
        required: false,
        trim: true,
        default: "India",
      },
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.model("User", userSchema);
