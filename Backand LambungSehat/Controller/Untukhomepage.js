// controllers/dashboardController.js
import Pasien from "../Models/PasienModels.js";
import Gejala from "../Models/GejalaModels.js";
import Penyakit from "../Models/PenyakitModels.js";
import Konsultasi from "../Models/Konsultasi.js";

export const getDashboardStats = async (req, res) => {
  try {
    const pasienCount = await Pasien.countDocuments();
    const gejalaCount = await Gejala.countDocuments();
    const penyakitCount = await Penyakit.countDocuments();

    const konsultasi = await Konsultasi.find().lean();

    // Ambil penyakit dengan persentase tertinggi per konsultasi
    const penyakitTertinggi = konsultasi.map(k => {
      if (!k.diagnosa || k.diagnosa.length === 0) return null;
      const max = k.diagnosa.reduce((a, b) => (a.hasil > b.hasil ? a : b));
      return max;
    }).filter(Boolean);

    // Hitung jumlah kemunculan tiap penyakit
    const penyakitCountMap = {};
    for (const d of penyakitTertinggi) {
      const penyakit = await Penyakit.findById(d.id_penyakit).lean();
      if (penyakit) {
        penyakitCountMap[penyakit.nama_penyakit] =
          (penyakitCountMap[penyakit.nama_penyakit] || 0) + 1;
      }
    }

    // Ubah ke array untuk frontend
    const penyakitList = Object.entries(penyakitCountMap).map(([nama, count]) => ({
      nama_penyakit: nama,
      count
    }));

    res.json({
      pasienCount,
      gejalaCount,
      penyakitCount,
      penyakitList
    });

  } catch (error) {
    console.error("Error getDashboardStats:", error);
    res.status(500).json({ message: "Gagal mengambil data dashboard" });
  }
};


export const getDashboardStatsHariIni = async (req, res) => {
 try {
    const konsultasi = await Konsultasi.find().lean();

    const stats = {}; // { "YYYY-MM-DD": { nama_penyakit: count } }

    for (const konsul of konsultasi) {
      if (!konsul.diagnosa || konsul.diagnosa.length === 0) continue;

      // Ambil diagnosa tertinggi
      const topDiagnosa = konsul.diagnosa.reduce((a, b) => (a.hasil > b.hasil ? a : b));

      // Ambil nama penyakit
      const idP = topDiagnosa.id_penyakit.$oid || topDiagnosa.id_penyakit.toString();
      const penyakit = await Penyakit.findById(idP).lean();
      if (!penyakit) continue;
      const nama = penyakit.nama_penyakit;

      // Ambil tanggal konsultasi
      const date = new Date(konsul.createdAt).toISOString().split("T")[0];

      // Inisialisasi objek hari
      if (!stats[date]) stats[date] = {};

      // Hitung jumlah kemunculan penyakit
      stats[date][nama] = (stats[date][nama] || 0) + 1;
    }

    res.json(stats);
  } catch (error) {
    console.error("Error getPenyakitTertinggiPerHari:", error);
    res.status(500).json({ message: "Gagal mengambil data penyakit tertinggi per hari" });
  }
};
