import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const adminSchema = new mongoose.Schema(
  {
    nama_lengkap: {type: String, required: true,},
    nama_panggilan: {type: String, required: true,},
    email: {type: String, required: true, unique: true,},
    foto: {type: String, default: "admin-1755052188433.jpg",},
    password: {type: String, required: true,},
    negara: {type: String, default: "Indonesia",},
    nomor_telepon: {type: String, required: true,},
  },
  {
    timestamps: true,
  }
);

// Hash password sebelum disimpan
adminSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Metode untuk verifikasi password
adminSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const Admin = mongoose.model("Admin", adminSchema);
export default Admin;
