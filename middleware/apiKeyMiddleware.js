const AppError = require('../util/AppError');

const verifyApiKey = (req, res, next) => {
  const apiKey = req.headers['x-api-key'];
  const validApiKey = process.env.EXTERNAL_API_KEY;

  // Jika API key tidak disertakan / kosong -> 401
  if (!apiKey) {
    return next(new AppError('API Key tidak ditemukan', 401));
  }

  // Jika API key ada tapi tidak cocok dengan environment variable -> 403
  if (!validApiKey || apiKey !== validApiKey) {
    return next(new AppError('API Key tidak valid', 403));
  }

  next();
};

module.exports = verifyApiKey;