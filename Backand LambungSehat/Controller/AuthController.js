import jwt from "jsonwebtoken";
import Admin from "../Models/AdminModels.js";
import Pasien from "../Models/PasienModels.js";

export const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Cek Admin
    let user = await Admin.findOne({ email });
    if (user) {
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: "Password salah" });
      }

      const token = jwt.sign(
        { id: user._id, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );
      return res.json({ token, role: "admin", nama: user.nama_lengkap });
    }

    // Cek Pasien
    user = await Pasien.findOne({ email });
    if (user) {
      const isMatch = await user.matchPassword(password);
      if (!isMatch) {
        return res.status(401).json({ message: "Password salah" });
      }

      const token = jwt.sign(
        { id: user._id, role: "pasien" },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
      );
      return res.json({ token, role: "pasien", nama: user.nama_lengkap });
    }

    // Jika email tidak ada sama sekali
    return res.status(404).json({ message: "Email tidak terdaftar" });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
