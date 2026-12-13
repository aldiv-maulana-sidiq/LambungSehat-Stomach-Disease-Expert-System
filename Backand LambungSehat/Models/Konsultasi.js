import mongoose from "mongoose";

const { Schema } = mongoose;

const HasilDiagnosaSchema = new Schema(
  {
    id_penyakit: {
      type: Schema.Types.ObjectId,
      ref: "Penyakit",
      required: true,
    },
    hasil: {
      type: Number,
      required: true,
    },
  },
  { _id: false } // ✅ Tambahkan ini untuk menghilangkan _id di array diagnosa
);

const KonsultasiSchema = new Schema({
  user_id: {
    type: Schema.Types.ObjectId,
    ref: "Pasien",
    required: true,
  },
  gejala: [
    {
      type: Schema.Types.ObjectId,
      ref: "Gejala",
      required: true,
    }
  ],
  diagnosa: [HasilDiagnosaSchema],
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

const Konsultasi = mongoose.model("Konsultasi", KonsultasiSchema);
export default Konsultasi;
