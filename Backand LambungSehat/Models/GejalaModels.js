import mongoose from "mongoose";

const GejalaSchema = new mongoose.Schema({
  kode_gejala: {
    type: String,
    required: true,
    unique: true,
  },
  nama_gejala: {
    type: String,
    required: true,
  },
});

// ✅ Ini yang kurang
const Gejala = mongoose.model("Gejala", GejalaSchema);
export default Gejala;
