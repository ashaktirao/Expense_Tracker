import multer from "multer";
import ApiError from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Multer-specific errors (file size, unexpected field, too many files, etc.)
  if (err instanceof multer.MulterError) {
    let message = "File upload error";

    if (err.code === "LIMIT_FILE_SIZE") {
      message = "File is too large";
    } else if (err.code === "LIMIT_UNEXPECTED_FILE") {
      message = `Unexpected file field: ${err.field}`;
    }

    error = new ApiError(400, message);
  }

  // Custom fileFilter errors (thrown manually inside createUploader's fileFilter)
  else if (err.message?.includes("files are allowed")) {
    error = new ApiError(400, err.message);
  }

  // MongoDB duplicate key error
  else if (err.code === 11000) {
    error = new ApiError(409, "Duplicate value error");
  }

  // MongoDB invalid :id param handler
  else if (err.name === "CastError") {
    error = new ApiError(400, `Invalid ${err.path}: ${err.value}`);
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error(
      `[ERROR] ${req.method} ${req.originalUrl} -> ${statusCode}:`,
      error.stack || error.message || error,
    );
  }

  const isProduction = process.env.NODE_ENV === "production";
  const message =
    statusCode >= 500 && isProduction
      ? "Internal Server Error"
      : error.message || "Internal Server Error";

  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: error.error || [],
    data: null,
  });
};

export default errorHandler;
