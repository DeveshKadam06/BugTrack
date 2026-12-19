const errorHandler = (error, req, res, next) => {
  const validationError = error.name === "ValidationError";
  const castError = error.name === "CastError";
  const statusCode = error.statusCode || (validationError || castError ? 400 : 500);

  if (statusCode >= 500) {
    console.error("API request failed:", error);
  }

  const message = validationError
    ? Object.values(error.errors)[0]?.message || "Invalid bug data"
    : castError
      ? "Invalid bug ID"
      : statusCode >= 500
        ? "An unexpected server error occurred"
        : error.message;

  res.status(statusCode).json({ success: false, message });
};

module.exports = errorHandler;
