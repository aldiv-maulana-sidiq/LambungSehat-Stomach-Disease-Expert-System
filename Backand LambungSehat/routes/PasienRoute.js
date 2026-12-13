import {   
    getPasienProfile,
    updatePasienPassword,
    updatePasienFoto,
    registerPasien, 
    updateProfile } from "../Controller/PasienController.js";
import express from "express";
import { protect } from "../Middleware/AuthMiddleware.js";
import { uploadImage } from "../Middleware/uploadMiddleware.js";
const uploadpasien = uploadImage("pasien", "pasien");

const router = express.Router();

router.post("/register", registerPasien);
router.get("/me", protect, getPasienProfile);
router.put("/change-password", protect, updatePasienPassword);
router.put("/upload-photo", protect, uploadpasien.single("foto"), updatePasienFoto);
router.put("/update-profile", protect, updateProfile);


export default router;
