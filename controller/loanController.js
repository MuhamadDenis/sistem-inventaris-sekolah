const Loan = require('../model/loanModel');
const {
  createLoanService,
  updateLoanStatusService,
  returnLoanService,
} = require('../services/loanService');
const catchAsync = require('../util/catchAsync');
const AppError = require('../util/AppError');

// 1. Mengajukan peminjaman barang (User)
exports.createLoan = catchAsync(async (req, res, next) => {
  const { item_id, quantity } = req.body;

  const newLoan = await createLoanService({
    itemId: item_id,
    quantity,
    userId: req.user._id,
    ipAddress: req.ip,
  });

  res.status(201).json({ success: true, data: newLoan });
});

// 2. Riwayat peminjaman milik sendiri (User)
exports.getMyLoans = catchAsync(async (req, res, next) => {
  const loans = await Loan.find({ user: req.user._id }).populate('item', 'name condition');
  res.status(200).json({ success: true, results: loans.length, data: loans });
});

// 3. Detail peminjaman milik sendiri (User)
exports.getMyLoanById = catchAsync(async (req, res, next) => {
  const loan = await Loan.findOne({ _id: req.params.id, user: req.user._id }).populate('item', 'name condition');
  if (!loan) {
    return next(new AppError('Peminjaman tidak ditemukan', 404));
  }
  res.status(200).json({ success: true, data: loan });
});

// 4. Daftar semua peminjaman (Admin)
exports.getAllLoans = catchAsync(async (req, res, next) => {
  const loans = await Loan.find().populate('user', 'name email').populate('item', 'name');
  res.status(200).json({ success: true, results: loans.length, data: loans });
});

// 5. Detail peminjaman mana pun (Admin)
exports.getLoanById = catchAsync(async (req, res, next) => {
  const loan = await Loan.findById(req.params.id).populate('user', 'name email').populate('item', 'name');
  if (!loan) {
    return next(new AppError('Peminjaman tidak ditemukan', 404));
  }
  res.status(200).json({ success: true, data: loan });
});

// 6. Memverifikasi / menolak peminjaman (Admin dengan Validasi Transisi Status)
exports.updateLoanStatus = catchAsync(async (req, res, next) => {
  const { status } = req.body;

  const loan = await updateLoanStatusService({
    loanId: req.params.id,
    nextStatus: status,
    adminId: req.user._id,
    ipAddress: req.ip,
  });

  res.status(200).json({ success: true, data: loan });
});

// 7. Mengajukan / Memproses Pengembalian Barang (User / Admin)
exports.returnLoan = catchAsync(async (req, res, next) => {
  const loan = await returnLoanService({
    loanId: req.params.id,
    userId: req.user._id,
    ipAddress: req.ip,
  });

  res.status(200).json({
    success: true,
    message: 'Barang berhasil dikembalikan dan stok diperbarui',
    data: loan,
  });
});