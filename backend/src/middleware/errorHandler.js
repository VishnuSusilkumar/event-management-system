import { MESSAGES } from "../constants/messages.js";

// send error response
const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || MESSAGES.SERVER_ERROR;

  res.status(statusCode).json({
    success: false,
    message,
  });
};

export default errorHandler;
