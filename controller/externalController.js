const ActivityLog = require('../model/activityLogModel');
const AppError = require('../util/AppError');
const catchAsync = require('../util/catchAsync');

exports.logExternalActivity = catchAsync(async (req, res, next) => {
  const { userId, activityType, description } = req.body;

  // Validasi field sesuai catatan mentor
  if (!userId || !activityType) {
    return next(new AppError('userId dan activityType wajib diisi dalam body request', 400));
  }

  const newLog = await ActivityLog.create({
    user: userId,
    action: activityType,
    description: description || 'Aktivitas dari sistem eksternal',
    ip_address: req.ip,
    created_by: userId,
    updated_by: userId,
    archived: false
  });

  res.status(201).json({
    success: true,
    message: 'Aktivitas eksternal berhasil dicatat',
    data: { log: newLog }
  });
});