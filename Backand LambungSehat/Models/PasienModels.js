import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const pasienSchema = new mongoose.Schema({
  nama_lengkap: { type: String, required: true },
  nama_panggilan: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  umur: { type: Number, required: true },
  jenis_kelamin: { type: String, enum: ["Laki-laki", "Perempuan"], required: true },
  tanggal_lahir: { type: Date, required: true },
  tempat_lahir: { type: String, required: true },
  foto: { type: String, default: "pasien-1752485803248.jpg" },
  password: { type: String, required: true, minlength: 6 },
}, { timestamps: true });

pasienSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

pasienSchema.methods.matchPassword = async function (password) {
  return await bcrypt.compare(password, this.password);
};

export default mongoose.model("Pasien", pasienSchema);
