import mongoose from "mongoose";

const PenyakitSchema = new mongoose.Schema({
  nama_penyakit: {
    type: String,
    required: true
  },
  deskripsi: {
    type: String,
    default: ''
  },
  pencegahan: {
    type: String,
    default: ''
  },
  pengobatan: {
    type: String,
    default: ''
  },
  konten: {
    type: String,
    default: ''
  },
  gejala: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Gejala'
  }],
  created_at: {
    type: Date,
    default: Date.now
  },
    foto: {
    type: String,
    default: "pasien-1752485803248.jpg",
  },
});

const Penyakit = mongoose.model("Penyakit", PenyakitSchema); // ⬅️ Ini yang benar
export default Penyakit;

