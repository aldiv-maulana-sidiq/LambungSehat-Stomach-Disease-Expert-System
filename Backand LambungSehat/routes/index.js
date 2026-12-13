import express from "express";
const router = express.Router();

import AuthRoutes from './AuthRoute.js';
import adminRoutes from './AdminRoute.js';
import pasienRoutes from './PasienRoute.js';
import gejalaRoutes from './GejalaRoutes.js';
import penyakitRoutes from './PenyakitRoutes.js';
import basisPakarRoutes from './BasisPakarRoutes.js'; // Ganti nama agar tidak membingungkan
import homepage from './UntukHomePage.js';
import OtpPasienRoutes from "./otpRoutes.js";
import Blog from "./BlogRoute.js";

router.use("/auth", AuthRoutes);
router.use("/admin", adminRoutes);
router.use("/pasien", pasienRoutes);
router.use("/gejala", gejalaRoutes);
router.use("/penyakit", penyakitRoutes);
router.use("/konsultasi", basisPakarRoutes); // ✅ endpoint: /api/konsultasi/add_konsultasi
router.use("/home", homepage);
router.use("/OtpRoutes", OtpPasienRoutes);
router.use("/Blog", Blog);

export default router;
