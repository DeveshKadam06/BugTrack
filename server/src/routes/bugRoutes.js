
const express = require("express");

const router = express.Router();

const {
  createBug,
  getAllBugs,
  getBugById,
  updateBug,
  deleteBug,
  getBugStats,
} = require("../controllers/bugController");

// Create bug
router.post("/", createBug);

// Get all bugs with search and filters
router.get("/", getAllBugs);

// Get dashboard statistics
router.get("/stats", getBugStats);

// Get one bug
router.get("/:id", getBugById);

// Update bug
router.put("/:id", updateBug);

// Delete bug
router.delete("/:id", deleteBug);

module.exports = router;
