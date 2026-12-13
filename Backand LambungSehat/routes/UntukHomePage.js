// routes/dashboardRoutes.js
import express from "express";
import { 
    getDashboardStats,
    getDashboardStatsHariIni,

 } from "../Controller/Untukhomepage.js";

const router = express.Router();

router.get("/stats", getDashboardStats);
router.get("/grafik", getDashboardStatsHariIni);

export default router;
