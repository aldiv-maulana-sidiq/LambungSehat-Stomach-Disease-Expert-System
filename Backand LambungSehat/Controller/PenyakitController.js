import Penyakit from "../Models/PenyakitModels.js";
import Gejala from "../Models/GejalaModels.js";
import fs from "fs";
import path from "path";
import mongoose from "mongoose"; 


// ===========================
// Tambah Penyakit
// ===========================
export const tambahPenyakit = async (req, res) => {
  try {
    const { nama_penyakit, deskripsi, pencegahan, pengobatan, konten } = req.body;
    const foto = req.file ? req.file.filename : "";

    const penyakitBaru = new Penyakit({
      nama_penyakit,
      deskripsi,
      pencegahan,
      pengobatan,
      konten,
      foto,
    });

    await penyakitBaru.save();
    res.status(201).json(penyakitBaru);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal menambahkan penyakit" });
  }
};




// ===========================
// Get All penyakit
// ===========================
export const getSemuaPenyakit = async (req, res) => {
  try {
    const semuaPenyakit = await Penyakit.find().populate('gejala');
    res.status(200).json(semuaPenyakit);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data penyakit', error: error.message });
  }
};


// ===========================
// Get All Penyakit By Id
// ===========================
export const getPenyakitById = async (req, res) => {
  try {
    const penyakit = await Penyakit.findById(req.params.id).populate('gejala');
    if (!penyakit) {
      return res.status(404).json({ message: 'Penyakit tidak ditemukan' });
    }
    res.status(200).json(penyakit);
  } catch (error) {
    res.status(500).json({ message: 'Terjadi kesalahan', error: error.message });
  }
};


// ===========================
// Update Penyakit
// ===========================
export const updatePenyakit = async (req, res) => {
  try {
    const { id } = req.params;

    const penyakit = await Penyakit.findById(id);
    if (!penyakit) return res.status(404).json({ message: "Penyakit tidak ditemukan" });

    penyakit.nama_penyakit = req.body.nama_penyakit || penyakit.nama_penyakit;
    penyakit.deskripsi = req.body.deskripsi || penyakit.deskripsi;
    penyakit.pencegahan = req.body.pencegahan || penyakit.pencegahan;
    penyakit.pengobatan = req.body.pengobatan || penyakit.pengobatan;
    penyakit.konten = req.body.konten || penyakit.konten;

    if (req.file) {
      penyakit.foto = req.file.filename; // Simpan hanya nama file
    }

    const updated = await penyakit.save();
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// ===========================
// Hapus Penyakit
// ===========================
export const hapusPenyakit = async (req, res) => {
  const { id } = req.params;

  try {
    // Validasi ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "ID tidak valid" });
    }

    // Cari data dulu
    const penyakit = await Penyakit.findById(id);
    if (!penyakit) {
      return res.status(404).json({ message: "Penyakit tidak ditemukan" });
    }

    // Hapus data
    await Penyakit.findByIdAndDelete(id);

    return res.status(200).json({ message: "Penyakit berhasil dihapus" });
  } catch (error) {
    console.error("❌ Gagal menghapus penyakit:", error);
    return res.status(500).json({
      message: "Gagal menghapus penyakit",
      error: error.message,
    });
  }
};

// ===========================
// Untuk Relasi Gejala
// ===========================
export const editRelasi = async (req, res) => {
  try {
    const { id } = req.params;
    const { gejalaIds } = req.body;

    const penyakit = await Penyakit.findById(id);
    if (!penyakit) return res.status(404).json({ message: "Penyakit tidak ditemukan" });

    penyakit.gejala = gejalaIds;
    await penyakit.save();

    res.status(200).json({ message: "Relasi gejala berhasil diperbarui", penyakit });
  } catch (err) {
    res.status(500).json({ message: "Gagal mengedit relasi", error: err.message });
  }
};

// ===========================
// Hapus Relasi
// ===========================
export const hapusRelasi = async (req, res) => {
  try {
    const { id } = req.params;

    const penyakit = await Penyakit.findById(id);
    if (!penyakit) return res.status(404).json({ message: "Penyakit tidak ditemukan" });

    penyakit.gejala = [];
    await penyakit.save();

    res.status(200).json({ message: "Semua relasi gejala dihapus", penyakit });
  } catch (err) {
    res.status(500).json({ message: "Gagal menghapus relasi", error: err.message });
  }
};
