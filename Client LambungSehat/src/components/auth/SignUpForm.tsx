import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import {
  ChevronLeftIcon,
} from "../../icons";

import Label from "../form/Label";
import Input from "../form/input/InputField";
import Checkbox from "../form/input/Checkbox";

type FormDataType = {
  nama_lengkap: string;
  nama_panggilan: string;
  email: string;
  password: string;
  confirmPassword: string;
  umur: string;
  jenis_kelamin: string;
  tanggal_lahir: string;
  tempat_lahir: string;
};

export default function SignUpForm() {
  // PASSWORD UTAMA
  const [showPassword, setShowPassword] =
    useState(false);

  // CONFIRM PASSWORD
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const [isChecked, setIsChecked] = useState(false);

  const navigate = useNavigate();

  const [formData, setFormData] = useState<FormDataType>({
    nama_lengkap: "",
    nama_panggilan: "",
    email: "",
    password: "",
    confirmPassword: "",
    umur: "",
    jenis_kelamin: "",
    tanggal_lahir: "",
    tempat_lahir: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    const {
      nama_lengkap,
      nama_panggilan,
      email,
      password,
      confirmPassword,
      umur,
      jenis_kelamin,
      tanggal_lahir,
      tempat_lahir,
    } = formData;

    // VALIDASI
    if (
      !nama_lengkap.trim() ||
      !nama_panggilan.trim() ||
      !email.trim() ||
      !password.trim() ||
      !confirmPassword.trim() ||
      !umur ||
      !jenis_kelamin ||
      !tanggal_lahir ||
      !tempat_lahir.trim()
    ) {
      toast.error("Semua field wajib diisi");
      return;
    }

    if (!isChecked) {
      toast.error(
        "Kamu harus menyetujui Terms and Conditions."
      );
      return;
    }

    if (password !== confirmPassword) {
      toast.error(
        "Password dan konfirmasi password tidak cocok"
      );
      return;
    }

    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/pasien/register`,
        {
          nama_lengkap,
          nama_panggilan,
          email,
          password,
          confirmPassword,
          umur: Number(umur),
          jenis_kelamin,
          tanggal_lahir,
          tempat_lahir,
        }
      );

      console.log(res.data);

      toast.success("Pendaftaran berhasil!");

      navigate("/signin");
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "Gagal mendaftar. Coba lagi.";

      toast.error(msg);
    }
  };

  return (
    <div className="flex flex-col flex-1 w-full overflow-y-auto lg:w-1/2 no-scrollbar">
      {/* BACK */}
      <div className="w-full max-w-md mx-auto mb-5 sm:pt-10">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-5" />
          Back to dashboard
        </Link>
      </div>

      {/* FORM */}
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div>
          {/* TITLE */}
          <div className="mb-5 sm:mb-8">
            <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">
              Sign Up
            </h1>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Silakan Masukan Data untuk mendaftar akun!
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit}>
            <div className="space-y-5">

              {/* FULL NAME & NICK NAME */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label>
                    Full Name
                    <span className="text-error-500">*</span>
                  </Label>

                  <Input
                    type="text"
                    name="nama_lengkap"
                    value={formData.nama_lengkap}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <Label>
                    Nick Name
                    <span className="text-error-500">*</span>
                  </Label>

                  <Input
                    type="text"
                    name="nama_panggilan"
                    value={formData.nama_panggilan}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* AGE & GENDER */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label>
                    Age
                    <span className="text-error-500">*</span>
                  </Label>

                  <Input
                    type="number"
                    name="umur"
                    value={formData.umur}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <Label>
                    Gender
                    <span className="text-error-500">*</span>
                  </Label>

                  <select
                    name="jenis_kelamin"
                    value={formData.jenis_kelamin}
                    onChange={handleChange}
                    className="w-full p-2 border rounded-lg dark:bg-gray-900 dark:border-gray-700"
                  >
                    <option value="">
                      Pilih jenis kelamin
                    </option>

                    <option value="Laki-laki">
                      Laki-laki
                    </option>

                    <option value="Perempuan">
                      Perempuan
                    </option>
                  </select>
                </div>
              </div>

              {/* DATE & PLACE */}
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <Label>
                    Date of Birth
                    <span className="text-error-500">*</span>
                  </Label>

                  <Input
                    type="date"
                    name="tanggal_lahir"
                    value={formData.tanggal_lahir}
                    onChange={handleChange}
                  />
                </div>

                <div>
                  <Label>
                    Place of Birth
                    <span className="text-error-500">*</span>
                  </Label>

                  <Input
                    type="text"
                    name="tempat_lahir"
                    value={formData.tempat_lahir}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div>
                <Label>
                  Email
                  <span className="text-error-500">*</span>
                </Label>

                <Input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </div>

              {/* PASSWORD */}
              <div>
                <Label>
                  Password
                  <span className="text-error-500">*</span>
                </Label>

                <div className="relative">
                  <Input
                    className="pr-16"
                    type={
                      showPassword
                        ? "text"
                        : "password"
                    }
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowPassword(
                        !showPassword
                      )
                    }
                    className="absolute right-4 top-1/2 z-10 -translate-y-1/2 text-xs font-semibold text-gray-500"
                  >
                    {showPassword
                      ? "HIDE"
                      : "SHOW"}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div>
                <Label>
                  Confirm Password
                  <span className="text-error-500">*</span>
                </Label>

                <div className="relative">
                  <Input
                    className="pr-16"
                    type={
                      showConfirmPassword
                        ? "text"
                        : "password"
                    }
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(
                        !showConfirmPassword
                      )
                    }
                    className="absolute right-4 top-1/2 z-10 -translate-y-1/2 text-xs font-semibold text-gray-500"
                  >
                    {showConfirmPassword
                      ? "HIDE"
                      : "SHOW"}
                  </button>
                </div>
              </div>

              {/* CHECKBOX */}
              <div className="flex items-center gap-3">
                <Checkbox
                  className="w-5 h-5"
                  checked={isChecked}
                  onChange={(checked: boolean) =>
                    setIsChecked(checked)
                  }
                />

                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Dengan membuat akun, Anda
                  menyetujui Syarat dan Ketentuan.
                </p>
              </div>

              {/* BUTTON */}
              <button
                type="submit"
                className="w-full py-3 text-white transition rounded-lg bg-brand-500 hover:bg-brand-600"
              >
                Sign Up
              </button>
            </div>
          </form>

          {/* LOGIN */}
          <div className="mt-5 text-center">
            <Link
              to="/signin"
              className="text-brand-500 hover:underline"
            >
              Jika Sudah Punya Akun? Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}