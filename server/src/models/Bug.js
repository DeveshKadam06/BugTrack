
const mongoose = require("mongoose");

const bugSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Bug title is required"],
      trim: true,
      minlength: [3, "Bug title must be at least 3 characters"],
      maxlength: [120, "Bug title cannot exceed 120 characters"],
    },

    description: {
      type: String,
      required: [true, "Bug description is required"],
      trim: true,
      minlength: [10, "Bug description must be at least 10 characters"],
      maxlength: [3000, "Bug description cannot exceed 3000 characters"],
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Critical"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved"],
      default: "Open",
    },

    category: {
      type: String,
      enum: ["UI", "Backend", "Database", "Authentication", "Performance", "Other"],
      default: "Other",
    },
  },
  {
    timestamps: true,
  }
);

const Bug = mongoose.model("Bug", bugSchema);

module.exports = Bug;
