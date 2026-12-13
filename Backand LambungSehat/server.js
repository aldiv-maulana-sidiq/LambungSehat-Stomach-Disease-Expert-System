// server.js
import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Import routes
import routes from "./routes/index.js";

// Inisialisasi dotenv
dotenv.config();

// Setup __dirname (ESM)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

/* ================================
   FIX: Path upload (AMAN)
=================================== */
const uploadsDir = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

app.use("/uploads", express.static(uploadsDir));

/* ================================
   FIX CORS (LEBIH FLEKSIBEL & AMAN)
=================================== */

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://lambungsehat.site",
  "https://www.lambungsehat.site",
  "https://api-lambungsehat.online",
  "https://www.api-lambungsehat.online",
];

app.use(
  cors({
    origin: function (origin, callback) {
      console.log("🌐 Origin request:", origin);

      // Izinkan request tanpa origin (Postman, mobile app, dll)
      if (!origin) return callback(null, true);

      // Izinkan semua localhost & IP lokal (DEV)
      if (
        origin.includes("localhost") ||
        origin.includes("127.0.0.1") ||
        origin.startsWith("http://192.168") ||
        origin.startsWith("http://10.")
      ) {
        return callback(null, true);
      }

      // Izinkan domain production
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      console.error("❌ CORS BLOCKED:", origin);
      return callback(new Error("CORS not allowed: " + origin));
    },
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

/* ================================
   Middleware
=================================== */
app.use(express.json());

/* ================================
   Routes
=================================== */
app.use("/api", routes);

/* ================================
   MongoDB
=================================== */
const mongoURI = process.env.MONGO_URI;

mongoose
  .connect(mongoURI)
  .then(() => console.log("✅ Terhubung ke MongoDB"))
  .catch((err) => console.error("❌ Gagal MongoDB:", err.message));

/* ================================
   404 Handler
=================================== */
app.use((req, res) => {
  res.status(404).json({ message: "Rute tidak ditemukan" });
});

/* ================================
   Error Handler (FIX DEBUG)
=================================== */
app.use((err, req, res, next) => {
  console.error("🔥 ERROR:", err.message);

  res.status(500).json({
    message: err.message || "Terjadi kesalahan pada server",
  });
});

/* ================================
   Run Server
=================================== */
const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server berjalan di http://0.0.0.0:${PORT}`);
});