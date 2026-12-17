const AppError = require('../util/AppError');

// Penanganan error validasi Mongoose (misal: quantity < 1)
const handleValidationErrorDB = (err) => {
  const errors = err.errors
    ? Object.values(err.errors).map((el) => el.message)
    : [err.message];
  const message = `Input tidak valid: ${errors.join('. ')}`;
  return new AppError(message, 400);
};

// Penanganan error duplicate key MongoDB (misal: email kembar)
const handleDuplicateFieldsDB = (err) => {
  const source = err.errmsg || err.message || '';
  const match = source.match(/(["'])(\\?.)*?\1/);
  const value = match ? match[0] : 'Data';
  const message = `Nilai duplikat: ${value}. Harap gunakan nilai lain!`;
  return new AppError(message, 400);
};

// Penanganan error CastError (misal: ID ObjectId tidak valid)
const handleCastErrorDB = (err) => {
  const message = `Format ${err.path || 'field'}: ${err.value} tidak valid.`;
  return new AppError(message, 400);
};

module.exports = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  let error = Object.assign(Object.create(Object.getPrototypeOf(err)), err);
  error.message = err.message;
  error.name = err.name;

  if (error.name === 'CastError') error = handleCastErrorDB(error);
  if (error.code === 11000) error = handleDuplicateFieldsDB(error);
  if (
    error.name === 'ValidationError' ||
    error.name === 'ValidatorError' ||
    /less than minimum allowed value/i.test(error.message || '')
  ) {
    error = handleValidationErrorDB(error);
  }

  const statusCode = error.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    status: statusCode >= 400 && statusCode < 500 ? 'fail' : 'error',
    message: error.message,
  });
};