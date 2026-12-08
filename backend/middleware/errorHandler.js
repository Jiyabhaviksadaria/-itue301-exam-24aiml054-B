module.exports = function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.name === 'ValidationError') {
    return res.status(400).json({ success: false, message: error.message });
  }
  if (error.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${error.path}.` });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with these unique values already exists.' });
  }
  console.error(error.message);
  const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
  const message = status >= 500 ? 'An unexpected server error occurred.' : error.message;
  return res.status(status).json({ success: false, message });
};
