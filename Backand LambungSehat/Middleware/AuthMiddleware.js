// middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import Admin from "../Models/AdminModels.js";
import Pasien from "../Models/PasienModels.js";

export const protect = async (req, res, next) => {
  let token = null;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return res.status(401).json({ message: "Tidak ada token, akses ditolak" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.role === "admin") {
      req.user = await Admin.findById(decoded.id).select("-password");
    } else if (decoded.role === "pasien") {
      req.user = await Pasien.findById(decoded.id).select("-password");
    }

    if (!req.user) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }

    next();
  } catch (err) {
    return res.status(401).json({ message: "Token tidak valid", error: err.message });
  }
};
