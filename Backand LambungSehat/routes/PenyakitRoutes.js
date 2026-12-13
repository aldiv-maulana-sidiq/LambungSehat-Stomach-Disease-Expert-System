import express from "express";
import {
  tambahPenyakit,
  getSemuaPenyakit,
  getPenyakitById,
  updatePenyakit,
  hapusPenyakit,
  editRelasi,
  hapusRelasi,
} from "../Controller/PenyakitController.js";

import { protect } from "../Middleware/AuthMiddleware.js";
import { uploadImage } from "../Middleware/uploadMiddleware.js";
const uploadAdmin = uploadImage("penyakit", "penyakit");

const router = express.Router();

router.post('/add-penyakit', protect, uploadAdmin.single("foto"), tambahPenyakit);
router.get('/get-all', getSemuaPenyakit);
router.get('/:id', getPenyakitById);
router.put('/:id', uploadAdmin.single("foto"), updatePenyakit);
router.delete("/hapuspenyakit/:id", protect, hapusPenyakit);
router.put("/editrelasi/:id", protect, editRelasi);
router.delete("/hapusrelasi/:id", protect, hapusRelasi);

export default router;
