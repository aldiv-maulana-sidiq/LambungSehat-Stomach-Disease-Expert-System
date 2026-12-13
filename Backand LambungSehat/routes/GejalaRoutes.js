import express from "express";
const router = express.Router();

import {
  tambahGejala,
  getAllGejala,
  hapusGejala,
  editGejala, // ✅ ditambahkan
} from "../Controller/GejalaController.js";
import { protect } from "../Middleware/AuthMiddleware.js";

router.get("/getallgejala", getAllGejala);
router.post("/tambah", protect, tambahGejala);
router.put("/updategejala/:id", protect, editGejala);
router.delete("/delete/:id", protect, hapusGejala);


export default router;
