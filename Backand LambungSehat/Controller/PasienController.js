import Pasien from "../Models/PasienModels.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

// ===========================
// Token
// ===========================
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || "rahasia", {
    expiresIn: "7d",
  });
};

// ===========================
// Register Pasien
// ===========================
export const registerPasien = async (req, res) => {
  try {
    const {
      nama_lengkap,
      nama_panggilan,
      email,
      password,
      confirmPassword,
      umur,
      jenis_kelamin,
      tanggal_lahir,
      tempat_lahir,
    } = req.body;

    // Cek semua field diisi
    if (
      !nama_lengkap ||
      !nama_panggilan ||
      !email ||
      !password ||
      !confirmPassword ||
      !umur ||
      !jenis_kelamin ||
      !tanggal_lahir ||
      !tempat_lahir
    ) {
      return res.status(400).json({ message: "Semua field wajib diisi" });
    }

    // Cek kecocokan password dan konfirmasi
    if (password !== confirmPassword) {
      return res.status(400).json({ message: "Password dan konfirmasi tidak cocok" });
    }

    // Validasi email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Format email tidak valid" });
    }

    // Validasi password minimal 6 karakter
    if (password.length < 6) {
      return res.status(400).json({ message: "Password minimal 6 karakter" });
    }

    // Validasi umur
    if (umur < 18 || umur > 120) {
      return res.status(400).json({ message: "Umur tidak valid" });
    }

    // Validasi jenis kelamin
    if (jenis_kelamin !== "Laki-laki" && jenis_kelamin !== "Perempuan") {
      return res.status(400).json({ message: "Jenis kelamin tidak valid" });
    }

    // Cek email sudah terdaftar
    const existingPasien = await Pasien.findOne({ email });
    if (existingPasien) {
      return res.status(400).json({ message: "Email sudah terdaftar" });
    }

    // Simpan ke database
    const pasien = await Pasien.create({
      nama_lengkap,
      nama_panggilan,
      email,
      password,
      umur,
      jenis_kelamin,
      tanggal_lahir,
      tempat_lahir,
    });

    // Buat token
    const token = generateToken(pasien._id);

    res.status(201).json({
      message: "Pendaftaran berhasil",
      pasien: {
        id: pasien._id,
        nama_lengkap: pasien.nama_lengkap,
        email: pasien.email,
      },
      token,
    });
  } catch (error) {
    console.error("Gagal register pasien:", error);
    res.status(500).json({ message: "Terjadi kesalahan di server" });
  }
};

// ===========================
// Data Pasien
// ===========================
export const getPasienProfile = async (req, res) => {
  try {
    const pasien = await Pasien.findById(req.user.id).select("-password");
    if (!pasien) return res.status(404).json({ message: "Pasien tidak ditemukan" });
    res.json(pasien);
  } catch (error) {
    res.status(500).json({ message: "Gagal mengambil data pasien" });
  }
};


// ===========================
// Update Password Pasien
// ===========================
export const updatePasienPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const pasien = await Pasien.findById(req.user.id);

    if (!pasien) {
      return res.status(404).json({ message: "Pasien tidak ditemukan" });
    }

    // cek password lama
    const isMatch = await bcrypt.compare(oldPassword, pasien.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Password lama salah" });
    }
    // set password baru (plain)
    pasien.password = newPassword;
    await pasien.save();
    res.json({ message: "Password berhasil diubah" });
  } catch (error) {
    console.error("❌ Error update password:", error);
    res.status(500).json({ message: "Gagal mengubah password" });
  }
};


// ===========================
// Update Foto Pasien
// ===========================
export const updatePasienFoto = async (req, res) => {
  try {
    const pasien = await Pasien.findById(req.user.id);
    if (!pasien) return res.status(404).json({ message: "Pasien tidak ditemukan" });

    if (!req.file) return res.status(400).json({ message: "Tidak ada file yang diupload" });

    // Hapus foto lama jika ada
    if (pasien.foto) {
      const oldPath = path.join("public/uploads", pasien.foto);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }

    pasien.foto = req.file.filename;
    await pasien.save();

    res.json({
      message: "Foto berhasil diperbarui",
      foto: pasien.foto,
    });
  } catch (error) {
    res.status(500).json({ message: "Gagal mengupdate foto" });
  }
};


// ===========================
// Update Foto Pasien
// ===========================
export const updateProfile = async (req, res) => {
  try {
    const pasien = await Pasien.findById(req.user._id);

    if (!pasien) {
      return res.status(404).json({ message: "Pasien tidak ditemukan" });
    }

    pasien.nama_lengkap = req.body.nama_lengkap || pasien.nama_lengkap;
    pasien.nama_panggilan = req.body.nama_panggilan || pasien.nama_panggilan;
    pasien.umur = req.body.umur || pasien.umur;
    pasien.jenis_kelamin = req.body.jenis_kelamin || pasien.jenis_kelamin;
    pasien.tanggal_lahir = req.body.tanggal_lahir || pasien.tanggal_lahir;
    pasien.tempat_lahir = req.body.tempat_lahir || pasien.tempat_lahir;

    const updated = await pasien.save();

    res.json({
      message: "Profil berhasil diperbarui",
      data: updated,
    });
  } catch (err) {
    console.error("Gagal update profil pasien:", err);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
};
