
const Bug = require("../models/Bug");
const mongoose = require("mongoose");

const STATUSES = ["Open", "In Progress", "Resolved"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const CATEGORIES = ["UI", "Backend", "Database", "Authentication", "Performance", "Other"];

const getValidationError = (error) => {
  if (error.name === "ValidationError") {
    const firstError = Object.values(error.errors)[0];
    return firstError?.message || "Invalid bug data";
  }

  if (error.name === "CastError") {
    return "Invalid bug ID";
  }

  return "An unexpected server error occurred";
};

// @desc    Create a new bug
// @route   POST /api/bugs
// @access  Public
const createBug = async (req, res) => {
  try {
    const { title, description, priority, status, category } = req.body;

    if (typeof title !== "string" || typeof description !== "string") {
      return res.status(400).json({
        success: false,
        message: "Title and description are required",
      });
    }

    if (!PRIORITIES.includes(priority || "Medium")) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    if (status !== undefined && !STATUSES.includes(status)) {
      return res.status(400).json({ success: false, message: "Invalid status" });
    }

    if (!CATEGORIES.includes(category || "Other")) {
      return res.status(400).json({ success: false, message: "Invalid category" });
    }

    const bug = await Bug.create({
      title: title.trim(),
      description: description.trim(),
      priority: priority || "Medium",
      status: status || "Open",
      category: category || "Other",
    });

    res.status(201).json({
      success: true,
      message: "Bug created successfully",
      data: bug,
    });
  } catch (error) {
    const isValidationError = error.name === "ValidationError";
    res.status(isValidationError ? 400 : 500).json({
      success: false,
      message: getValidationError(error),
    });
  }
};


// @desc    Get all bugs
// @route   GET /api/bugs
// @access  Public

const getAllBugs = async (req, res) => {
  try {
    const { search, status, priority, category, sort } = req.query;

    const filter = {};

    // Search by title or description
    if (search && search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    // Filter by status
    if (status) {
      if (!STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status filter",
        });
      }

      filter.status = status;
    }

    // Filter by priority
    if (priority) {
      if (!PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid priority filter",
        });
      }

      filter.priority = priority;
    }

    if (category) {
      if (!CATEGORIES.includes(category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid category filter",
        });
      }
      filter.category = category;
    }

    let sortOptions = { createdAt: -1 };
    if (sort === "oldest") sortOptions = { createdAt: 1 };
    if (sort === "priority") {
      sortOptions = { priorityRank: 1, createdAt: -1 };
    }

    let bugs;
    if (sort === "priority") {
      bugs = await Bug.aggregate([
        { $match: filter },
        {
          $addFields: {
            priorityRank: {
              $switch: {
                branches: [
                  { case: { $eq: ["$priority", "Critical"] }, then: 1 },
                  { case: { $eq: ["$priority", "High"] }, then: 2 },
                  { case: { $eq: ["$priority", "Medium"] }, then: 3 },
                  { case: { $eq: ["$priority", "Low"] }, then: 4 },
                ],
                default: 5,
              },
            },
          },
        },
        { $sort: sortOptions },
      ]);
    } else {
      bugs = await Bug.find(filter).sort(sortOptions);
    }

    res.status(200).json({
      success: true,
      count: bugs.length,
      data: bugs,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load bugs",
    });
  }
};


const getBugStats = async (req, res) => {
  try {
    const [total, open, inProgress, resolved] = await Promise.all([
      Bug.countDocuments(),
      Bug.countDocuments({ status: "Open" }),
      Bug.countDocuments({ status: "In Progress" }),
      Bug.countDocuments({ status: "Resolved" }),
    ]);

    res.status(200).json({
      success: true,
      data: {
        total,
        open,
        inProgress,
        resolved,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard statistics",
    });
  }
};



// @desc    Get a single bug by ID
// @route   GET /api/bugs/:id
// @access  Public
const getBugById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await Bug.findById(req.params.id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    res.status(200).json({
      success: true,
      data: bug,
    });
  } catch (error) {
    const isClientError = ["CastError", "ValidationError"].includes(error.name);
    res.status(isClientError ? 400 : 500).json({
      success: false,
      message: getValidationError(error),
    });
  }
};


// @desc    Update a bug
// @route   PUT /api/bugs/:id
// @access  Public
const updateBug = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const updates = {};

    ["title", "description", "priority", "status", "category"].forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] =
          typeof req.body[field] === "string"
            ? req.body[field].trim()
            : req.body[field];
      }
    });

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    if (updates.priority !== undefined && !PRIORITIES.includes(updates.priority)) {
      return res.status(400).json({
        success: false,
        message: "Invalid priority",
      });
    }

    if (updates.status !== undefined && !STATUSES.includes(updates.status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    if (updates.category !== undefined && !CATEGORIES.includes(updates.category)) {
      return res.status(400).json({
        success: false,
        message: "Invalid category",
      });
    }

    const bug = await Bug.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bug updated successfully",
      data: bug,
    });
  } catch (error) {
    const isClientError = ["CastError", "ValidationError"].includes(error.name);
    res.status(isClientError ? 400 : 500).json({
      success: false,
      message: getValidationError(error),
    });
  }
};


// @desc    Delete a bug
// @route   DELETE /api/bugs/:id
// @access  Public
const deleteBug = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid bug ID",
      });
    }

    const bug = await Bug.findByIdAndDelete(req.params.id);

    if (!bug) {
      return res.status(404).json({
        success: false,
        message: "Bug not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Bug deleted successfully",
    });
  } catch (error) {
    res.status(error.name === "CastError" ? 400 : 500).json({
      success: false,
      message: getValidationError(error),
    });
  }
};


module.exports = {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  deleteBug,
  getBugStats,
};