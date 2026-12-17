const Loan = require('../model/loanModel');
const Item = require('../model/itemModel');
const ActivityLog = require('../model/activityLogModel');
const AppError = require('../util/AppError');

const allowedTransitions = {
  pending: ['approved', 'rejected'],
  approved: ['borrowed'],
  borrowed: ['returned', 'overdue'],
  overdue: ['returned'],
  returned: [],
  rejected: [],
};

exports.createLoanService = async ({ itemId, quantity, userId, ipAddress }) => {
  const parsedQty = Number(quantity);
  if (!Number.isInteger(parsedQty) || parsedQty < 1) {
    throw new AppError('Jumlah barang yang dipinjam minimal 1', 400);
  }

  const item = await Item.findById(itemId).populate('category');
  if (!item || item.archived) {
    throw new AppError('Barang tidak ditemukan', 404);
  }

  if (item.stock < parsedQty) {
    throw new AppError('Stok barang tidak mencukupi', 400);
  }

  const newLoan = await Loan.create({
    item: itemId,
    user: userId,
    quantity: parsedQty,
    status: 'pending',
    item_snapshot: {
      name: item.name,
      category_name: item.category ? item.category.name : 'Tanpa Kategori',
    },
    created_by: userId,
    updated_by: userId,
  });

  await ActivityLog.create({
    user: userId,
    action: 'CREATE_LOAN',
    description: `User mengajukan peminjaman barang: ${item.name} (${parsedQty} unit)`,
    ip_address: ipAddress,
    created_by: userId,
    updated_by: userId,
    archived: false,
  });

  return newLoan;
};

exports.updateLoanStatusService = async ({ loanId, nextStatus, adminId, ipAddress }) => {
  const loan = await Loan.findById(loanId);
  if (!loan) {
    throw new AppError('Peminjaman tidak ditemukan', 404);
  }

  if (!allowedTransitions[loan.status]?.includes(nextStatus)) {
    throw new AppError(`Status tidak boleh berubah dari ${loan.status} ke ${nextStatus}`, 400);
  }

  if (nextStatus === 'approved' && loan.status === 'pending') {
    const updatedItem = await Item.findOneAndUpdate(
      { _id: loan.item, archived: false, stock: { $gte: loan.quantity } },
      {
        $inc: { stock: -loan.quantity },
        updated_by: adminId,
        updated_at: Date.now(),
      },
      { new: true }
    );

    if (!updatedItem) {
      throw new AppError('Stok barang tidak cukup untuk menyetujui peminjaman ini', 400);
    }
  }

  loan.status = nextStatus;
  loan.updated_by = adminId;
  loan.updated_at = Date.now();
  await loan.save();

  await ActivityLog.create({
    user: adminId,
    action: 'UPDATE_LOAN_STATUS',
    description: `Admin mengubah status peminjaman ID ${loan._id} menjadi ${nextStatus}`,
    ip_address: ipAddress,
    created_by: adminId,
    updated_by: adminId,
    archived: false,
  });

  return loan;
};

exports.returnLoanService = async ({ loanId, userId, ipAddress }) => {
  const loan = await Loan.findById(loanId);
  if (!loan) {
    throw new AppError('Data peminjaman tidak ditemukan', 404);
  }

  if (!['approved', 'borrowed', 'overdue'].includes(loan.status)) {
    throw new AppError('Peminjaman ini belum disetujui atau sudah dikembalikan', 400);
  }

  const updatedItem = await Item.findOneAndUpdate(
    { _id: loan.item },
    {
      $inc: { stock: loan.quantity },
      updated_by: userId,
      updated_at: Date.now(),
    },
    { new: true }
  );

  if (!updatedItem) {
    throw new AppError('Barang terkait peminjaman tidak ditemukan', 404);
  }

  loan.status = 'returned';
  loan.updated_by = userId;
  loan.updated_at = Date.now();
  await loan.save();

  await ActivityLog.create({
    user: userId,
    action: 'RETURN_LOAN',
    description: `Pengembalian barang untuk peminjaman ID ${loan._id}`,
    ip_address: ipAddress,
    created_by: userId,
    updated_by: userId,
    archived: false,
  });

  return loan;
};