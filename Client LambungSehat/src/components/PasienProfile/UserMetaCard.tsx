import { useEffect, useState } from "react";
import axios from "axios";
import { FaCamera } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import { toast } from "react-toastify";

export default function PasienProfile() {
  const [pasien, setPasien] = useState<any>(null);
  const [foto, setFoto] = useState("");
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showForm, setShowForm] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPasien = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/pasien/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setPasien(res.data);
        setFoto(res.data.foto);
      } catch (err) {
        toast.error("Gagal mengambil data pasien");
      }
    };

    fetchPasien();
  }, [token]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleUploadFoto = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("foto", file);

    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/pasien/upload-photo`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      toast.success("Foto profil berhasil diperbarui");
      setFile(null);
    } catch (err) {
      toast.error("Gagal upload foto");
    }
  };

  const handleSavePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok");
      return;
    }

    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/pasien/change-password`,
        {
          oldPassword,
          newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      toast.success("Password berhasil diperbarui");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowForm(false);
    } catch (err: any) {
      const msg = err.response?.data?.message || "Gagal update password";
      toast.error(msg);
    }
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      {/* Foto & Identitas */}
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
          <div className="relative w-24 h-24">
              <img
                src={
                  preview ||
                  (foto
                    ? `http://localhost:5000/uploads/pasien/${foto}`
                    : "/Client LambungSehat/images/s.jpg")
                }
                alt="user"
                className="w-24 h-24 object-cover rounded-full border dark:border-gray-800"
              />

            <label htmlFor="foto">
              <div className="absolute bottom-0 right-0 bg-gray-800 p-1.5 rounded-full cursor-pointer hover:bg-gray-700 border border-white">
                <FaCamera className="text-white w-4 h-4" />
              </div>
              <input
                type="file"
                id="foto"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            {file && (
              <button
                onClick={handleUploadFoto}
                className="absolute top-0 right-0 px-2 py-1 text-xs bg-blue-600 text-white rounded-full hover:bg-blue-700"
              >
                Simpan
              </button>
            )}
          </div>
            <div className="order-3 xl:order-2">
            <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
              {pasien?.nama_lengkap}
            </h4>
            <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {pasien?.email}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {pasien?.tempat_lahir}
              </p>
            </div>
          </div>
        </div>

        {/* Tombol Toggle Password */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 text-sm border border-gray-300 rounded-lg 
                    bg-white text-gray-800
                    dark:bg-gray-900 dark:text-gray-100 dark:border-gray-600
                    hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          {showForm ? "Tutup Form" : "Ubah Password"}
        </button>
      </div>

      {/* Form Ubah Password */}
      {showForm && (
        <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div>
              <Label>Password Lama</Label>
              <div className="relative">
                <Input
                  type={showOld ? "text" : "password"}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
                <span
                  onClick={() => setShowOld(!showOld)}
                  className="absolute right-3 top-3 text-gray-500 cursor-pointer"
                >
                  {showOld ? <FiEyeOff /> : <FiEye />}
                </span>
              </div>
            </div>

            <div>
              <Label>Password Baru</Label>
              <div className="relative">
                <Input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <span
                  onClick={() => setShowNew(!showNew)}
                  className="absolute right-3 top-3 text-gray-500 cursor-pointer"
                >
                  {showNew ? <FiEyeOff /> : <FiEye />}
                </span>
              </div>
            </div>

            <div className="col-span-2">
              <Label>Konfirmasi Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
                <span
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3 top-3 text-gray-500 cursor-pointer"
                >
                  {showConfirm ? <FiEyeOff /> : <FiEye />}
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              onClick={() => setShowForm(false)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Batal
            </button>
            <button
              onClick={handleSavePassword}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700"
            >
              Simpan Perubahan
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
