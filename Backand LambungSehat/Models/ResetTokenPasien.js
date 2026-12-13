import mongoose from "mongoose";

const ResetTokenPasienSchema = new mongoose.Schema({
  email: { type: String, required: true },
  token: { type: String, required: true },
  expiredAt: { type: Date, required: true }
});

export default mongoose.model("ResetTokenPasien", ResetTokenPasienSchema);
