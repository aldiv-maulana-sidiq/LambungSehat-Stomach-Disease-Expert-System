import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeftIcon } from "../../icons";
import Label from "../form/Label";
import Input from "../form/input/InputField";
import Button from "../ui/button/Button";
import { toast } from "react-toastify";
import axios from "axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email wajib diisi!");
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/OtpRoutes/send-otp`,
        { email }
      );

      toast.success(response.data.message || "OTP berhasil dikirim!");
      setLoading(false);

      // Simpan email sementara untuk halaman OTP
      localStorage.setItem("resetEmail", email);

      // Redirect ke halaman verifikasi OTP
      navigate("/verifikasi_token");
    } catch (error: any) {
      setLoading(false);
      toast.error(error.response?.data?.message || "Terjadi kesalahan, silakan coba lagi.");
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link
          to="/signin"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5 mr-1" />
          Kembali ke dashboard
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Lupa Kata Sandi
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Masukkan email Anda yang terdaftar
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-6">
              <div>
                <Label>
                  Email <span className="text-error-500">*</span>
                </Label>
                <Input
                  type="email"
                  placeholder="info@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full" size="sm" disabled={loading}>
                {loading ? "Mengirim OTP..." : "Kirim OTP"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}