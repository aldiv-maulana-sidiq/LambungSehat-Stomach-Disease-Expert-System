// routes/AuthRoute.js
import express from "express";
import { login } from "../Controller/AuthController.js";

const router = express.Router();

router.post("/login", login); // /api/auth/login

export default router;
