import mongoose from "mongoose";
import Penyakit from "../Models/PenyakitModels.js";
import Konsultasi from "../Models/Konsultasi.js";
import Pasien from "../Models/PasienModels.js";
import Gejala from "../Models/GejalaModels.js";




// ===========================
// Teorema Naive Bayes + Laplace Smoothing (Total Gejala Sistem) + PERHITUNGAN DETAIL
// ===========================
export const konsultasi = async (req, res) => {
  try {
    const { userId, gejalaDipilih } = req.body;

    console.log("\n==================================================");
    console.log("🚀 MULAI KALKULASI NAIVE BAYES");
    console.log("==================================================\n");

    // 🔍 Ambil hanya gejala yang YA
    const gejalaTerpilih = gejalaDipilih
      .filter((g) => g.jawaban === 1)
      .map((g) => g.gejalaId.toString());

    console.log("📥 Gejala dipilih (YA):", gejalaTerpilih, "\n");

    // 📦 Ambil daftar penyakit + gejala
    const semuaPenyakit = await Penyakit.find().populate("gejala");
    const totalPenyakit = semuaPenyakit.length;

    // 📦 Hitung total seluruh gejala sistem
    const totalGejalaSystem = await Gejala.countDocuments();
    console.log(`📌 Total gejala di sistem = ${totalGejalaSystem}\n`);

    // PRIOR
    const prior = 1 / totalPenyakit;

    console.log("📌 PRIOR SETIAP PENYAKIT");
    console.log(`   P(H) = 1 / ${totalPenyakit} = ${prior}\n`);

    console.log("==================================================");
    console.log("🧮 HITUNG LIKELIHOOD (P(E|H)) DENGAN LAPLACE (total gejala)");
    console.log("==================================================\n");

    let hasilSementara = [];

    for (let penyakit of semuaPenyakit) {
      console.log("--------------------------------------------------");
      console.log(`🦠 Penyakit: ${penyakit.nama_penyakit}`);
      console.log("--------------------------------------------------");

      const gejalaPenyakit = penyakit.gejala.map((g) => g._id.toString());
      const n = gejalaPenyakit.length;

      console.log("📌 Daftar gejala penyakit:", gejalaPenyakit);
      console.log(`📌 Total gejala khusus penyakit (n) = ${n}`);

      let likelihood = 1;

      console.log("\n📊 PERHITUNGAN GEJALA SATU PER SATU:");

      gejalaTerpilih.forEach((g, index) => {
        const cocok = gejalaPenyakit.includes(g) ? 1 : 0;

        // ✔ Laplace Smoothing dengan jumlah total gejala
        const prob = (cocok + 1) / (n + totalGejalaSystem);

        const sebelum = likelihood;
        likelihood *= prob;

        console.log(
          `   #${index + 1}. Gejala ${g}\n` +
          `        cocok=${cocok}\n` +
          `        P(g|H) = (${cocok} + 1) / (${n} + ${totalGejalaSystem}) = ${prob}\n` +
          `        likelihood = ${sebelum} × ${prob} = ${likelihood}`
        );
      });

      console.log(`\n✔️ TOTAL LIKELIHOOD P(E|H) = ${likelihood}\n`);

      hasilSementara.push({
        id_penyakit: penyakit._id,
        nama: penyakit.nama_penyakit,
        likelihood,
      });
    }

    // ====================== HITUNG P(E) ======================
    console.log("\n==================================================");
    console.log("🧮 HITUNG NILAI EVIDENCE P(E)");
    console.log("==================================================");

    const pE =
      hasilSementara.reduce(
        (acc, item) => acc + item.likelihood * prior,
        0
      ) || 1e-6;

    console.log(`P(E) = Σ (Likelihood × Prior) = ${pE}\n`);

    // ====================== POSTERIOR ======================
    console.log("==================================================");
    console.log("🧪 HITUNG POSTERIOR P(H|E)");
    console.log("==================================================\n");

    const hasilDiagnosa = hasilSementara.map((item) => {
      const posterior = (item.likelihood * prior) / pE;
      const persen = parseFloat((posterior * 100).toFixed(2));

      console.log("----------------------------------------------");
      console.log(`📌 Penyakit: ${item.nama}`);
      console.log(`    P(E|H)  = ${item.likelihood}`);
      console.log(`    P(H)    = ${prior}`);
      console.log(`    P(E)    = ${pE}`);
      console.log(`    P(H|E)  = (${item.likelihood} × ${prior}) / ${pE} 
        = ${posterior}`);
      console.log(`    👉 HASIL = ${persen}%`);
      console.log("----------------------------------------------\n");

      return {
        id_penyakit: item.id_penyakit,
        hasil: persen,
      };
    });

    // ====================== RANKING ======================
    console.log("==================================================");
    console.log("🏆 RANKING PENYAKIT BERDASARKAN POSTERIOR");
    console.log("==================================================");

    const ranking = [...hasilDiagnosa].sort((a, b) => b.hasil - a.hasil);
    ranking.forEach((r, i) =>
      console.log(`${i + 1}. ${r.id_penyakit} → ${r.hasil}%`)
    );

    console.log("\n==================================================");
    console.log("✔️ PERHITUNGAN SELESAI");
    console.log("==================================================\n");

    // ====================== SIMPAN KE DB ======================
    const simpanKonsultasi = new Konsultasi({
      user_id: new mongoose.Types.ObjectId(userId),
      gejala: gejalaTerpilih.map((g) => new mongoose.Types.ObjectId(g)),
      diagnosa: hasilDiagnosa,
    });

    const simpan = await simpanKonsultasi.save();

    res.status(200).json({
      konsultasi: {
        _id: simpan._id,
        user_id: simpan.user_id,
        gejala: simpan.gejala,
        diagnosa: simpan.diagnosa,
        createdAt: simpan.createdAt,
      },
    });

  } catch (error) {
    console.error("❌ Error konsultasi:", error);
    res.status(500).json({ message: "Terjadi kesalahan saat konsultasi." });
  }
};






// ===========================
// Get Id untuk Konsultasi
// ===========================
export const getDiagnosaById = async (req, res) => {
  try {
    const userId = req.params.userId; // ambil dari URL
    console.log("User ID dari URL:", userId);

    const hasil = await Konsultasi.find({ user_id: userId })
      .sort({ createdAt: -1 })
      .populate(
        "user_id",
        "nama_lengkap email umur jenis_kelamin foto tanggal_lahir tempat_lahir"
      )
      .populate("gejala", "nama_gejala")
      .populate(
        "diagnosa.id_penyakit",
        "nama_penyakit pencegahan pengobatan"
      );

    if (!hasil) {
      return res.status(404).json({ msg: "Hasil konsultasi tidak ditemukan" });
    }

    res.json({ data: hasil });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Terjadi kesalahan server" });
  }
};


// ===========================
// Get All konsultasi untu id user
// ===========================
export const getAllDiagnosaById = async (req, res) => {
  try {
    const userId = req.params.id; // ✅ Ambil dari URL parameter
    console.log("User ID dari params:", userId);

    if (!userId) {
      return res.status(400).json({ msg: "User ID tidak diberikan" });
    }

    const hasil = await Konsultasi.find({ user_id: userId })
      .populate("user_id", "nama_lengkap email umur jenis_kelamin foto tanggal_lahir tempat_lahir")
      .populate("gejala", "nama_gejala")
      .populate("diagnosa.id_penyakit", "nama_penyakit pencegahan pengobatan")
      .sort({ createdAt: -1 });

    if (!hasil.length) {
      return res.status(404).json({ msg: "Hasil konsultasi tidak ditemukan" });
    }

    res.json({ data: hasil });
  } catch (error) {
    console.error(error);
    res.status(500).json({ msg: "Terjadi kesalahan server" });
  }
};




// ===========================
// Semua Riwayat Konsultasi User
// ===========================
export const getriwayatKonsultasi = async (req, res) => {
  try {
    const { idKonsultasi } = req.params;
    console.log("ID dari params:", idKonsultasi);
    const konsultasi = await Konsultasi.findById(idKonsultasi)
      .populate("user_id") // ambil data user
      .populate("diagnosa.id_penyakit") // ambil detail penyakit
      .populate("gejala"); // kalau mau detail gejala

    if (!konsultasi) {
      return res.status(404).json({
        status: false,
        message: "Riwayat konsultasi tidak ditemukan",
      });
    }

    res.status(200).json({
      status: true,
      message: "Data riwayat konsultasi ditemukan",
      data: konsultasi,
    });
  } catch (error) {
    console.error("Error get riwayat konsultasi:", error);
    res.status(500).json({
      status: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};



// ===========================
// Get All Riwayat untuk Admin
// ===========================
export const getAllRiwayatKonsultasi = async (req, res) => {
  try {
    const konsultasiList = await Konsultasi.find()
      .populate("user_id") // ambil data user (pasien)
      .populate("diagnosa.id_penyakit") // ambil detail penyakit
      .populate("gejala") // ambil detail gejala
      .sort({ createdAt: -1 }); // urutkan dari yang terbaru

    if (!konsultasiList || konsultasiList.length === 0) {
      return res.status(404).json({
        status: false,
        message: "Tidak ada riwayat konsultasi ditemukan",
      });
    }

    res.status(200).json({
      status: true,
      message: "Data semua riwayat konsultasi ditemukan",
      data: konsultasiList,
    });
  } catch (error) {
    console.error("Error get all riwayat konsultasi:", error);
    res.status(500).json({
      status: false,
      message: "Terjadi kesalahan pada server",
      error: error.message,
    });
  }
};



// ===========================
// Hapus Riwayat untuk Admin
// ===========================
export const deleteRiwayatKonsultasi = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Konsultasi.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({
        status: false,
        message: "Riwayat konsultasi tidak ditemukan",
      });
    }

    res.status(200).json({
      status: true,
      message: "Riwayat konsultasi berhasil dihapus",
    });
  } catch (error) {
    res.status(500).json({
      status: false,
      message: "Terjadi kesalahan pada server",
      error: error.message,
    });
  }
};