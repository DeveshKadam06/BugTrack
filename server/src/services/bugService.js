const Bug = require("../models/Bug");

const buildBugFilter = ({ search, status, priority, category }) => {
  const filter = {};

  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { title: { $regex: escapedSearch, $options: "i" } },
      { description: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  return filter;
};

const createBug = (data) => Bug.create(data);

const getBugs = async (filters) => {
  const filter = buildBugFilter(filters);

  if (filters.sort === "priority") {
    return Bug.aggregate([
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
      { $sort: { priorityRank: 1, createdAt: -1 } },
    ]);
  }

  const sort = filters.sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 };
  return Bug.find(filter).sort(sort);
};

const getRecentBugs = (limit = 5) =>
  Bug.find({}).sort({ createdAt: -1 }).limit(limit);

const getBugStats = async () => {
  const [total, open, inProgress, resolved] = await Promise.all([
    Bug.countDocuments(),
    Bug.countDocuments({ status: "Open" }),
    Bug.countDocuments({ status: "In Progress" }),
    Bug.countDocuments({ status: "Resolved" }),
  ]);

  return { total, open, inProgress, resolved };
};

const getBugById = (id) => Bug.findById(id);

const updateBug = (id, updates) =>
  Bug.findByIdAndUpdate(id, updates, { new: true, runValidators: true });

const deleteBug = (id) => Bug.findByIdAndDelete(id);

module.exports = {
  buildBugFilter,
  createBug,
  deleteBug,
  getBugById,
  getBugStats,
  getBugs,
  getRecentBugs,
  updateBug,
};
