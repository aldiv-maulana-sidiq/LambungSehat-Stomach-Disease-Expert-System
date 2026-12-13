import mongoose from "mongoose";

const otpPasienSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  expiredAt: { type: Date, required: true },
}, { timestamps: true });

export default mongoose.model("OtpPasien", otpPasienSchema);
