
import { ErrorRequestHandler } from "express";

const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  const statusCode =
    typeof error.status === "number" ? error.status : 500;

  const message =
    process.env.NODE_ENV === "development" && error instanceof Error
      ? error.message
      : "Something went wrong.";

  res.status(statusCode).json({
    success: false,
    message
  });
};

export default errorHandler;
