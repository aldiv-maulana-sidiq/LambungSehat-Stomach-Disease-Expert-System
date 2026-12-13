import OtpPasien from "../Models/OtpPasien.js";
import Pasien from "../Models/PasienModels.js";
import ResetTokenPasien from "../Models/ResetTokenPasien.js";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";
import crypto from "crypto";

export const sendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const pasien = await Pasien.findOne({ email });
    if (!pasien) {
      return res.status(404).json({ message: "Email tidak ditemukan" });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const hashedOtp = await bcrypt.hash(otp, 10);

    await OtpPasien.deleteMany({ email });

    await OtpPasien.create({
      email,
      otp: hashedOtp,
      expiredAt: Date.now() + 5 * 60 * 1000,
    });

    const transporter = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS, // App Password Gmail
      },
    });

    await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Kode OTP Verifikasi - LambungSehat.org",
    html: `
        <div style="font-family: Arial, sans-serif; background:#f4f7fb; padding: 20px;">
        <div style="max-width: 480px; margin:auto; background:white; padding: 25px; border-radius:10px; box-shadow:0 2px 8px rgba(0,0,0,0.1);">
            
            <h2 style="color:#2563eb; margin-bottom:10px;">Verifikasi Email Anda</h2>
            <p style="font-size:14px; color:#444;">
            Halo, terima kasih telah menggunakan layanan <strong>LambungSehat</strong>.
            Untuk melanjutkan proses, silakan masukkan kode OTP berikut:
            </p>

            <div style="
            margin: 22px 0;
            font-size: 32px;
            font-weight: bold;
            letter-spacing: 8px;
            text-align:center;
            padding: 18px;
            border-radius: 10px;
            background:#e8f0fe;
            color:#1d4ed8;
            border:1px solid #bfdbfe;
            ">
            ${otp}
            </div>

            <p style="font-size:14px; color:#444;">
            Kode OTP ini berlaku selama <strong>5 menit</strong>.  
            Demi keamanan, jangan bagikan kode ini kepada siapa pun, termasuk pihak yang mengaku dari <b>LambungSehat.org</b>.
            </p>

            <p style="font-size:14px; margin-top:18px; color:#444;">
            Jika Anda tidak meminta OTP ini, abaikan email ini.  
            </p>

            <br />

            <p style="font-size:12px; text-align:center; color:#777;">
            &copy; ${new Date().getFullYear()} LambungSehat.org — Solusi Kesehatan Lambung Anda
            </p>

        </div>
        </div>
    `,
    });

    return res.json({ message: "OTP berhasil dikirim!" });

  } catch (error) {
    console.log("OTP Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const dataOtp = await OtpPasien.findOne({ email });
    if (!dataOtp) {
      return res.status(400).json({ message: "OTP salah" });
    }

    if (dataOtp.expiredAt < Date.now()) {
      return res.status(400).json({ message: "OTP sudah kadaluarsa" });
    }

    const isMatch = await bcrypt.compare(otp, dataOtp.otp);
    if (!isMatch) {
      return res.status(400).json({ message: "OTP salah" });
    }

    // Hapus OTP
    await OtpPasien.deleteMany({ email });

    // ======================
    //  GENERATE RESET TOKEN
    // ======================
    const token = crypto.randomBytes(32).toString("hex");

    await ResetTokenPasien.deleteMany({ email }); // hapus token lama

    await ResetTokenPasien.create({
      email,
      token,
      expiredAt: Date.now() + 10 * 60 * 1000, // 10 menit
    });

    // Kirim token ke frontend (bukan email)
    return res.json({
      message: "OTP valid!",
      resetToken: token,
    });

  } catch (error) {
    console.log("Verify Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};


export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;

    const tokenData = await ResetTokenPasien.findOne({ token });
    if (!tokenData) return res.status(400).json({ message: "Token tidak valid!" });

    if (tokenData.expiredAt < Date.now()) {
      return res.status(400).json({ message: "Token sudah kadaluarsa!" });
    }

    const pasien = await Pasien.findOne({ email: tokenData.email });
    if (!pasien) return res.status(404).json({ message: "Akun tidak ditemukan" });

    pasien.password = password; // LETAK SOLUSINYA
    await pasien.save(); // pre('save') yang akan hash

    await ResetTokenPasien.deleteMany({ email: tokenData.email });

    return res.json({ message: "Password berhasil diperbarui!" });

  } catch (err) {
    console.error("Reset Password Error:", err);
    res.status(500).json({ message: "Terjadi kesalahan server." });
  }
};