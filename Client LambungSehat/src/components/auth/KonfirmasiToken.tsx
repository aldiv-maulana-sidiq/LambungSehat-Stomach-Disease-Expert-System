import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "../../icons";
import Button from "../ui/button/Button";
import { toast } from "react-toastify";
import axios from "axios";

export default function VerifyOtp() {
  const navigate = useNavigate();
  const email = localStorage.getItem("resetEmail");

  const [otp, setOtp] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < inputRefs.current.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email tidak ditemukan. Silakan ulangi proses lupa kata sandi.");
      navigate("/masukan_akun");
      return;
    }

    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      toast.error("OTP harus 6 digit!");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/OtpRoutes/verify-otp`,
        { email, otp: otpCode }
      );

      toast.success(response.data.message || "OTP berhasil diverifikasi!");
      setLoading(false);

      localStorage.setItem("resetToken", response.data.resetToken);
      localStorage.setItem("resetEmail", email);

      navigate("/perubahan_katasandi");
    } catch (error: any) {
      setLoading(false);
      toast.error(error.response?.data?.message || "OTP salah atau kadaluarsa!");
    }
  };

  const handleResend = async () => {
    if (!email) return;
    setResendLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/OtpRoutes/send-otp`,
        { email }
      );
      toast.success(response.data.message || "OTP berhasil dikirim ulang!");
      setResendLoading(false);
    } catch (error: any) {
      setResendLoading(false);
      toast.error(error.response?.data?.message || "Gagal mengirim OTP, coba lagi.");
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/forgot-password"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5 mr-1" />
          Kembali
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Verifikasi OTP
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Masukkan kode OTP 6 digit yang telah dikirim ke email Anda
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="flex justify-between gap-2 mb-4">
              {otp.map((digit, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  className="w-12 h-12 text-center text-lg border rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 dark:bg-gray-800 dark:text-white"
                />
              ))}
            </div>

            <Button type="submit" className="w-full mb-3" size="sm" disabled={loading}>
              {loading ? "Verifikasi OTP..." : "Verifikasi OTP"}
            </Button>

            <Button
              type="button"
              className="w-full"
              size="sm"
              variant="outline"
              disabled={resendLoading}
              onClick={handleResend}
            >
              {resendLoading ? "Mengirim ulang..." : "Kirim Ulang OTP"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}