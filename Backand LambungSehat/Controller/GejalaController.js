import Gejala from "../Models/GejalaModels.js";


// ===========================
// Kode Gejala
// ===========================
const generateKodeGejala = async () => {
  const semuaGejala = await Gejala.find({}, "kode_gejala");

  // Ambil hanya angka dari kode, misalnya G001 -> 1
  const nomorList = semuaGejala
    .map((g) => parseInt(g.kode_gejala.replace("G", "")))
    .filter((n) => !isNaN(n))
    .sort((a, b) => a - b);

  // Cari nomor terkecil yang belum digunakan (misal [1,2,4] maka hasilnya 3)
  let nextNumber = 1;
  for (const nomor of nomorList) {
    if (nomor === nextNumber) {
      nextNumber++;
    } else {
      break;
    }
  }

  return "G" + nextNumber.toString().padStart(3, "0");
};



// ===========================
// Tambah Gejala
// ===========================
export const tambahGejala = async (req, res) => {
  try {
    const { nama_gejala } = req.body;
    const kode_gejala = await generateKodeGejala();
    const gejalaBaru = new Gejala({ kode_gejala, nama_gejala });
    await gejalaBaru.save();
    res.status(201).json({ message: "Gejala berhasil ditambahkan", data: gejalaBaru });
  } catch (err) {
    res.status(500).json({ message: "Gagal menambahkan gejala", error: err.message });
  }
};


// ===========================
// Get All Gejala
// ===========================
export const getAllGejala = async (req, res) => {
  try {
    const data = await Gejala.find().sort({ kode_gejala: 1 });
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: "Gagal mengambil data gejala", error: err.message });
  }
};



// ===========================
// Hapus Gejala
// ===========================
export const hapusGejala = async (req, res) => {
  try {
    const { id } = req.params;
    await Gejala.findByIdAndDelete(id);
    res.json({ message: "Gejala berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ message: "Gagal menghapus gejala", error: err.message });
  }
};



// ===========================
// Edite Gejala 
// ===========================
export const editGejala = async (req, res) => {
  try {
    const { id } = req.params;
    const { nama_gejala } = req.body;
    const updated = await Gejala.findByIdAndUpdate(id, { nama_gejala }, { new: true, runValidators: true });
    if (!updated) return res.status(404).json({ message: "Gejala tidak ditemukan" });
    res.json({ message: "Gejala berhasil diperbarui", data: updated });
  } catch (err) {
    res.status(500).json({ message: "Gagal update gejala", error: err.message });
  }
};
