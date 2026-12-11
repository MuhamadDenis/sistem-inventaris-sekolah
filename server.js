require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

// Import rute secara berurutan dari Auth hingga External Callback
const authRoute = require('./route/authRoute');
const categoryRoute = require('./route/categoryRoute');
const itemRoute = require('./route/itemRoute');
const loanRoute = require('./route/loanRoute');
const returnRoute = require('./route/returnRoute');
const activityLogRoute = require('./route/activityLogRoute');
const externalRoute = require('./route/externalRoute');

const { requestLogger, notFoundHandler } = require('./middleware/basicMiddleware');
const globalErrorHandler = require('./controller/errorController');
const swaggerDocs = require('./swagger');

const app = express();

app.use(express.json());
app.use(requestLogger);

if (process.env.NODE_ENV !== 'test') {
  connectDB();
}

// Route Root untuk mencegah 404 di URL utama
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API Sistem Inventaris Sekolah berjalan dengan baik.',
    documentation: '/api-docs'
  });
});

// Pendaftaran rute secara berurutan sesuai spesifikasi
app.use('/api/auth', authRoute);
app.use('/api/categories', categoryRoute);
app.use('/api/items', itemRoute);
app.use('/api/loans', loanRoute);
app.use('/api/returns', returnRoute);
app.use('/api/activity-logs', activityLogRoute);
app.use('/api/external', externalRoute);

// Dokumentasi Swagger UI
swaggerDocs(app);

// Error Handling Middleware
app.use(notFoundHandler);
app.use(globalErrorHandler);

const PORT = process.env.PORT || 5000;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
  });
}

module.exports = app;