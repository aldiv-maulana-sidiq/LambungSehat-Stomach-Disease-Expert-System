import express from "express";
const router = express.Router();

import { 
    konsultasi,
    getDiagnosaById,
    getAllDiagnosaById,
    getriwayatKonsultasi,
    getAllRiwayatKonsultasi,
    deleteRiwayatKonsultasi,
 } from "../Controller/BasisPakarController.js";

// Pastikan method ini benar-benar ada di controller
router.post("/add_konsultasi", konsultasi);
router.get("/get_hasil_konsultasi/:userId", getDiagnosaById);
router.get("/get_All_hasil_konsultasi/:id", getAllDiagnosaById);
router.get("/get_riwayat_konsultasi/:idKonsultasi", getriwayatKonsultasi);
router.get("/get_All_riwayat_konsultasi", getAllRiwayatKonsultasi);
router.delete("/hapus_riwayat/:id", deleteRiwayatKonsultasi);


export default router;
