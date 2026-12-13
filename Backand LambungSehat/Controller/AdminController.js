// controllers/AdminController.js
import Admin from "../Models/AdminModels.js";
import jwt from "jsonwebtoken";
import fs from "fs";
import path from "path";


// ===========================
// Data Admin
// ===========================

export const getAdminProfile = async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-password"); // exclude password

    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data admin", error: err.message });
  }
};


// ===========================
// Data Semua Admin
// ===========================
export const getAllAdmin = async (req, res) => {
  try {
    const admins = await Admin.find().select("-password"); // Jangan kirim password
    res.json(admins);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data admin", error: error.message });
  }
};


// ===========================
// Register
// ===========================

export const registerAdmin = async (req, res) => {
  const {
    nama_lengkap,
    nama_panggilan,
    email,
    password,
    nomor_telepon, // ✅ Tambahkan ini
  } = req.body;

  // Validasi input
  if (!nama_lengkap || !nama_panggilan || !email || !password || !nomor_telepon) {
    return res.status(400).json({ message: "Semua data wajib diisi." });
  }

  if (!email.includes("@") || !email.includes(".")) {
    return res.status(400).json({ message: "Format email tidak valid." });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: "Password minimal 6 karakter." });
  }

  try {
    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(409).json({ message: "Email sudah terdaftar sebagai admin." });
    }

    const admin = new Admin({
      nama_lengkap,
      nama_panggilan,
      email,
      password,
      nomor_telepon, // ✅ Tambahkan ini
    });

    await admin.save();

    const token = jwt.sign(
      { id: admin._id, role: "admin" },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.status(201).json({
      message: "Admin berhasil didaftarkan.",
      token,
      role: "admin",
      nama: admin.nama_lengkap,
    });

  } catch (err) {
    res.status(500).json({ message: "Gagal mendaftarkan admin.", error: err.message });
  }
};



// ===========================
// Update Data
// ===========================
export const updateAdminProfile = async (req, res) => {
  const adminId = req.user.id;
  const { nama_lengkap, nama_panggilan, negara, nomor_telepon, foto } = req.body;

  try {
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    // Update hanya field yang dikirim
    admin.nama_lengkap = nama_lengkap || admin.nama_lengkap;
    admin.nama_panggilan = nama_panggilan || admin.nama_panggilan;
    admin.foto = foto || admin.foto;
    admin.negara = negara || admin.negara;
    admin.nomor_telepon = nomor_telepon || admin.nomor_telepon;

    const updatedAdmin = await admin.save();

    return res.status(200).json({
      message: "Profil berhasil diperbarui ✅",
      admin: {
        nama_lengkap: updatedAdmin.nama_lengkap,
        nama_panggilan: updatedAdmin.nama_panggilan,
        foto: updatedAdmin.foto,
        negara: updatedAdmin.negara,
        nomor_telepon: updatedAdmin.nomor_telepon,
      },
    });
  } catch (err) {
    console.error("Error updateAdminProfile:", err.message);
    return res.status(500).json({
      message: "Terjadi kesalahan saat memperbarui profil ❌",
      error: err.message,
    });
  }
};



// ===========================
// GANTI PASSWORD ADMIN
// ===========================
export const changeAdminPassword = async (req, res) => {
  const adminId = req.user.id;
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword || !newPassword) {
    return res.status(400).json({ message: "Password lama dan baru wajib diisi." });
  }

  try {
    const admin = await Admin.findById(adminId);
    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    const isMatch = await admin.matchPassword(oldPassword);
    if (!isMatch) {
      return res.status(400).json({ message: "Password lama salah" });
    }

    if (oldPassword === newPassword) {
      return res.status(400).json({ message: "Password baru tidak boleh sama dengan yang lama" });
    }

    admin.password = newPassword; // cukup ini, pre-save akan meng-hash

    await admin.save();

    res.status(200).json({ message: "Password berhasil diperbarui" });
  } catch (err) {
    console.error("Error saat ganti password:", err);
    res.status(500).json({ message: "Gagal mengganti password", error: err.message });
  }
};



// ===========================
// Uploadfoto
// ===========================
export const updateFotoAdmin = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "Tidak ada file yang diupload" });
    }

    const admin = await Admin.findById(req.user.id); // req.user dari middleware auth
    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    // Simpan nama file ke DB
    admin.foto = req.file.filename;
    await admin.save();

    res.json({
      message: "Foto profil berhasil diperbarui",
      foto: req.file.filename,
    });
  } catch (err) {
    res.status(500).json({ message: "Terjadi kesalahan server", error: err.message });
  }
};



// ===========================
// Update Admin Lain
// ===========================
export const updateAdminlain = async (req, res) => {
  const { id } = req.params;
  const {
    nama_lengkap,
    nama_panggilan,
    email,
    negara,
    nomor_telepon,
  } = req.body;

  try {
    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    // Update field jika ada datanya
    admin.nama_lengkap = nama_lengkap || admin.nama_lengkap;
    admin.nama_panggilan = nama_panggilan || admin.nama_panggilan;
    admin.email = email || admin.email;
    admin.negara = negara || admin.negara;
    admin.nomor_telepon = nomor_telepon || admin.nomor_telepon;

    const updated = await admin.save();

    res.json({
      message: "Admin berhasil diperbarui",
      admin: updated,
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal memperbarui admin", error: error.message });
  }
};



// ===========================
// Delete Admin Lain
// ===========================
export const deleteAdmin = async (req, res) => {
  const { id } = req.params;

  try {
    // Cek apakah admin yang ingin dihapus ada
    const admin = await Admin.findById(id);
    if (!admin) {
      return res.status(404).json({ message: "Admin tidak ditemukan ❌" });
    }

    // Admin tidak bisa menghapus dirinya sendiri (opsional tapi disarankan)
    if (req.user.id === id) {
      return res.status(400).json({ message: "Tidak bisa menghapus akun sendiri ❗" });
    }

    await Admin.findByIdAndDelete(id);

    res.status(200).json({ message: "Admin berhasil dihapus ✅" });
  } catch (err) {
    res.status(500).json({
      message: "Terjadi kesalahan saat menghapus admin ❌",
      error: err.message,
    });
  }
};

