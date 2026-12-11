require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./model/userModel');
const Category = require('./model/categoryModel');
const Item = require('./model/itemModel');

const adminData = {
  name: 'Admin Inventaris',
  email: process.env.SEED_ADMIN_EMAIL || 'admin@sekolah.sch.id',
  password: process.env.SEED_ADMIN_PASSWORD || 'Admin12345',
  role: 'admin',
  archived: false,
};

const categoriesData = [
  {
    name: 'Elektronik',
    description: 'Perangkat elektronik seperti laptop, proyektor, dan audio visual sekolah.',
    archived: false,
  },
  {
    name: 'Peralatan Lab',
    description: 'Alat praktikum laboratorium komputer, jaringan, dan sains.',
    archived: false,
  },
  {
    name: 'Olahraga',
    description: 'Perlengkapan olahraga siswa untuk kegiatan KBM dan ekstrakurikuler.',
    archived: false,
  },
  {
    name: 'Perpustakaan & ATK',
    description: 'Buku referensi, alat tulis kantor, dan perlengkapan administrasi.',
    archived: false,
  },
];

const itemsByCategory = {
  Elektronik: [
    { name: 'Laptop ASUS ExpertBook', stock: 10, condition: 'baik', archived: false },
    { name: 'Proyektor Epson EB-X500', stock: 6, condition: 'baik', archived: false },
    { name: 'Speaker Portable JBL', stock: 4, condition: 'baik', archived: false },
    { name: 'Kamera DSLR Canon EOS', stock: 3, condition: 'rusak ringan', archived: false },
    { name: 'Monitor LED 24 Inch', stock: 8, condition: 'baik', archived: false },
  ],
  'Peralatan Lab': [
    { name: 'Router Mikrotik RB951', stock: 12, condition: 'baik', archived: false },
    { name: 'Switch Manageable 24-Port', stock: 5, condition: 'baik', archived: false },
    { name: 'Tang Crimping RJ45', stock: 15, condition: 'baik', archived: false },
    { name: 'Multimeter Digital', stock: 10, condition: 'baik', archived: false },
    { name: 'Solder Station', stock: 7, condition: 'rusak ringan', archived: false },
  ],
  Olahraga: [
    { name: 'Bola Basket Standar', stock: 8, condition: 'baik', archived: false },
    { name: 'Bola Voli Mikasa', stock: 9, condition: 'baik', archived: false },
    { name: 'Raket Badminton', stock: 14, condition: 'baik', archived: false },
    { name: 'Matras Senam', stock: 6, condition: 'baik', archived: false },
    { name: 'Cone Latihan', stock: 25, condition: 'baik', archived: false },
  ],
  'Perpustakaan & ATK': [
    { name: 'Kamus Besar Bahasa Indonesia', stock: 20, condition: 'baik', archived: false },
    { name: 'Buku Panduan Pemrograman Node.js', stock: 15, condition: 'baik', archived: false },
    { name: 'Papan Tulis White Board Portable', stock: 5, condition: 'baik', archived: false },
    { name: 'Mesin Laminating A4', stock: 2, condition: 'baik', archived: false },
    { name: 'Pemotong Kertas Guillotine', stock: 3, condition: 'rusak berat', archived: false },
  ],
};

const runSeed = async () => {
  try {
    await connectDB();

    // 1. Buat atau perbarui akun admin (idempotent)
    let adminUser = await User.findOne({ email: adminData.email });
    if (!adminUser) {
      adminUser = await User.create({
        ...adminData,
        created_by: null,
        updated_by: null,
      });
      console.log(`Akun admin dibuat: ${adminUser.email}`);
    } else {
      adminUser.role = 'admin';
      adminUser.archived = false;
      adminUser.updated_by = adminUser._id;
      adminUser.updated_at = Date.now();
      await adminUser.save();
      console.log(`Akun admin sudah ada, dipastikan aktif: ${adminUser.email}`);
    }

    // 2. Buat 4 kategori dan masing-masing 5 barang
    for (const catInput of categoriesData) {
      let category = await Category.findOne({ name: catInput.name });
      if (!category) {
        category = await Category.create({
          ...catInput,
          created_by: adminUser._id,
          updated_by: adminUser._id,
        });
        console.log(`Kategori dibuat: ${category.name}`);
      } else {
        category.description = catInput.description;
        category.archived = false;
        category.updated_by = adminUser._id;
        category.updated_at = Date.now();
        await category.save();
        console.log(`Kategori sudah ada: ${category.name}`);
      }

      const itemsList = itemsByCategory[catInput.name] || [];
      for (const itemInput of itemsList) {
        const existingItem = await Item.findOne({
          name: itemInput.name,
          category: category._id,
        });

        if (!existingItem) {
          await Item.create({
            ...itemInput,
            category: category._id,
            created_by: adminUser._id,
            updated_by: adminUser._id,
          });
          console.log(`  - Barang ditambahkan: ${itemInput.name} (${category.name})`);
        } else {
          existingItem.stock = itemInput.stock;
          existingItem.condition = itemInput.condition;
          existingItem.archived = false;
          existingItem.updated_by = adminUser._id;
          existingItem.updated_at = Date.now();
          await existingItem.save();
          console.log(`  - Barang sudah ada, diperbarui: ${itemInput.name}`);
        }
      }
    }

    console.log('Seed data selesai: 1 admin, 4 kategori, dan 20 barang siap digunakan.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('Gagal menjalankan seed data:', err);
    await mongoose.connection.close();
    process.exit(1);
  }
};

runSeed();