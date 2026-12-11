const AppError = require('../util/AppError');

// Penanganan error validasi Mongoose (misal: quantity < 1)
const handleValidationErrorDB = err => {
  const errors = Object.values(err.errors).map(el => el.message);
  const message = `Input tidak valid: ${errors.join('. ')}`;
  return new AppError(message, 400);
};

// Penanganan error duplicate key MongoDB (misal: email kembar)
const handleDuplicateFieldsDB = err => {
  const match = err.errmsg ? err.errmsg.match(/(["'])(\\?.)*?\1/) : null;
  const value = match ? match[0] : 'Data';
  const message = `Nilai duplikat: ${value}. Harap gunakan nilai lain!`;
  return new AppError(message, 400);
};

// Penanganan error CastError (misal: ID ObjectId tidak valid)
const handleCastErrorDB = err => {
  const message = `Format ${err.path}: ${err.value} tidak valid.`;
  return new AppError(message, 400);
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = Object.assign(err);
  error.message = err.message;

  if (err.name === 'CastError') error = handleCastErrorDB(error);
  if (err.code === 11000) error = handleDuplicateFieldsDB(error);
  if (err.name === 'ValidationError') error = handleValidationErrorDB(error);

  res.status(error.statusCode).json({
    success: false,
    status: error.status,
    message: error.message
  });
};