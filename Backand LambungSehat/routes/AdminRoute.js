import express from "express";
import {
  registerAdmin,
  getAdminProfile,
  updateAdminProfile,
  changeAdminPassword,
  updateFotoAdmin,
  getAllAdmin,
  deleteAdmin,
  updateAdminlain,
} from "../Controller/AdminController.js";

import { protect } from "../Middleware/AuthMiddleware.js";
import { uploadImage } from "../Middleware/uploadMiddleware.js";

const router = express.Router();
const uploadAdmin = uploadImage("admin", "admin");

router.post("/register", protect, registerAdmin);
router.get("/profile", protect, getAdminProfile);
router.put("/updateprofile", protect, updateAdminProfile);
router.put("/password", protect, changeAdminPassword);
router.put("/update-foto",protect, uploadAdmin.single("foto"), updateFotoAdmin);
router.get("/all-admin", getAllAdmin);
router.delete("/delete/:id", protect, deleteAdmin);
router.put("/updateprofileadmin/:id", protect, updateAdminlain);

export default router;
