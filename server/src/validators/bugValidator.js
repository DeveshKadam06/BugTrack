const mongoose = require("mongoose");

const STATUSES = ["Open", "In Progress", "Resolved"];
const PRIORITIES = ["Low", "Medium", "High", "Critical"];
const CATEGORIES = ["UI", "Backend", "Database", "Authentication", "Performance", "Other"];
const SORT_OPTIONS = ["newest", "oldest", "priority"];

const validateText = (value, label, minLength, maxLength) => {
  if (typeof value !== "string" || !value.trim()) {
    return `${label} is required`;
  }

  const text = value.trim();
  if (text.length < minLength) {
    return `${label} must be at least ${minLength} characters`;
  }
  if (text.length > maxLength) {
    return `${label} cannot exceed ${maxLength} characters`;
  }

  return null;
};

const validateBugId = (id) =>
  mongoose.isObjectIdOrHexString(id) ? null : "Invalid bug ID";

const validateCreateBug = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Bug details are required" };
  }

  const titleError = validateText(body.title, "Bug title", 3, 120);
  if (titleError) return { error: titleError };

  const descriptionError = validateText(body.description, "Bug description", 10, 3000);
  if (descriptionError) return { error: descriptionError };

  const priority = body.priority || "Medium";
  if (!PRIORITIES.includes(priority)) return { error: "Invalid priority" };

  const status = body.status || "Open";
  if (!STATUSES.includes(status)) return { error: "Invalid status" };

  const category = body.category || "Other";
  if (!CATEGORIES.includes(category)) return { error: "Invalid category" };

  return {
    data: {
      title: body.title.trim(),
      description: body.description.trim(),
      priority,
      status,
      category,
    },
  };
};

const validateUpdateBug = (body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Please provide at least one field to update" };
  }

  const updates = {};
  ["title", "description", "priority", "status", "category"].forEach((field) => {
    if (body[field] !== undefined) updates[field] = body[field];
  });

  if (Object.keys(updates).length === 0) {
    return { error: "Please provide at least one field to update" };
  }

  if (updates.title !== undefined) {
    const error = validateText(updates.title, "Bug title", 3, 120);
    if (error) return { error };
    updates.title = updates.title.trim();
  }

  if (updates.description !== undefined) {
    const error = validateText(updates.description, "Bug description", 10, 3000);
    if (error) return { error };
    updates.description = updates.description.trim();
  }

  if (updates.priority !== undefined && !PRIORITIES.includes(updates.priority)) {
    return { error: "Invalid priority" };
  }
  if (updates.status !== undefined && !STATUSES.includes(updates.status)) {
    return { error: "Invalid status" };
  }
  if (updates.category !== undefined && !CATEGORIES.includes(updates.category)) {
    return { error: "Invalid category" };
  }

  return { data: updates };
};

const validateBugFilters = (query) => {
  const { status, priority, category, sort } = query;

  if (status && !STATUSES.includes(status)) return { error: "Invalid status filter" };
  if (priority && !PRIORITIES.includes(priority)) return { error: "Invalid priority filter" };
  if (category && !CATEGORIES.includes(category)) return { error: "Invalid category filter" };
  if (sort && !SORT_OPTIONS.includes(sort)) return { error: "Invalid sort option" };
  if (query.search !== undefined && typeof query.search !== "string") {
    return { error: "Invalid search query" };
  }

  return { data: { status, priority, category, sort, search: query.search } };
};

module.exports = {
  CATEGORIES,
  PRIORITIES,
  SORT_OPTIONS,
  STATUSES,
  validateBugFilters,
  validateBugId,
  validateCreateBug,
  validateUpdateBug,
};
