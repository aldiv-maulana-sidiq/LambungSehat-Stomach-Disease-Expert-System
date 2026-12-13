import { useEffect, useState } from "react";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import axios from "axios";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { FaCamera } from "react-icons/fa";
import { FiEye, FiEyeOff } from "react-icons/fi";

export default function UserMetaCard() {
  const [nama_lengkap, setFullName] = useState("");
  const [email, setNickname] = useState("");
  const [negara, setCountry] = useState("");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);


  const [foto, setFoto] = useState(""); // dari database
  const [preview, setPreview] = useState(""); // untuk preview lokal
  const [file, setFile] = useState<File | null>(null); // file yang diunggah

  // Ambil data profil admin
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/profile`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const { nama_lengkap, email, negara, foto } = res.data;
        setFullName(nama_lengkap);
        setNickname(email);
        setCountry(negara);
        setFoto(foto); // nama file dari DB
      } catch (error) {
        console.error("Gagal ambil profil admin:", error);
      }
    };

    fetchProfile();
  }, []);

  // Saat pilih file foto baru
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setPreview(URL.createObjectURL(selected));
    }
  };

  // Upload foto ke server
  const handleUploadFoto = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("foto", file);

    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(`${import.meta.env.VITE_API_URL}/admin/update-foto`, formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      toast.success("Foto berhasil diperbarui");
      setFoto(res.data.foto); // update foto dari response backend
      setFile(null);
      setPreview("");
    } catch (error) {
      toast.error("Gagal upload foto");
    }
  };

  // Simpan password
  const handleSave = async () => {
    if (newPassword !== confirmPassword) {
      toast.error("Password baru dan konfirmasi tidak cocok!");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      const res = await axios.put(
        `${import.meta.env.VITE_API_URL}/admin/password`,
        { oldPassword, newPassword },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      toast.success(res.data.message || "Password berhasil diperbarui");
      setOldPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowForm(false);
    } catch (error) {
      console.error("Gagal update password:", error);
      toast.error(
        "Gagal memperbarui password"
      );
    }
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col items-center w-full gap-6 xl:flex-row">
          {/* Foto profil */}
            <div className="relative w-24 h-24">
              {/* Gambar profil */}
              <img
                src={
                  preview ||
                  (foto
                    ? `http://localhost:5000/uploads/admin/${foto}`
                    : "/images/user/owner.jpg")
                }
                alt="user"
                className="w-24 h-24 object-cover rounded-full border dark:border-gray-800"
              />

              {/* Ikon kamera di pojok bawah kanan */}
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

              {/* Tombol Simpan jika ada file yang dipilih */}
              {file && (
                <button
                  onClick={handleUploadFoto}
                  className="absolute top-0 right-0 px-2 py-1 text-xs bg-blue-600 text-white rounded-full hover:bg-blue-700"
                >
                  Simpan
                </button>
              )}
            </div>
          {/* Info nama dan email */}
          <div className="order-3 xl:order-2">
            <h4 className="mb-2 text-lg font-semibold text-center text-gray-800 dark:text-white/90 xl:text-left">
              {nama_lengkap || "Nama Lengkap"}
            </h4>
            <div className="flex flex-col items-center gap-1 text-center xl:flex-row xl:gap-3 xl:text-left">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {email || "Email"}
              </p>
              <div className="hidden h-3.5 w-px bg-gray-300 dark:bg-gray-700 xl:block"></div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {negara || "Negara"}
              </p>
            </div>
          </div>
        </div>

        {/* Tombol edit password */}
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

      {/* Form ubah password */}
        {showForm && (
          <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
            <h4 className="text-xl font-semibold text-gray-800 dark:text-white/90 mb-4">
              Ubah Password
            </h4>
            <div className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
              
              {/* Password Lama */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Password lama</Label>
                <div className="relative">
                  <Input
                    type={showOld ? "text" : "password"}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  <span
                    onClick={() => setShowOld(!showOld)}
                    className="absolute right-3 top-2.5 text-gray-500 cursor-pointer"
                  >
                    {showOld ? <FiEyeOff /> : <FiEye />}
                  </span>
                </div>
              </div>

              {/* Password Baru */}
              <div className="col-span-2 lg:col-span-1">
                <Label>Password baru</Label>
                <div className="relative">
                  <Input
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <span
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3 top-2.5 text-gray-500 cursor-pointer"
                  >
                    {showNew ? <FiEyeOff /> : <FiEye />}
                  </span>
                </div>
              </div>

              {/* Konfirmasi Password */}
              <div className="col-span-2">
                <Label>Konfirmasi Password baru</Label>
                <div className="relative">
                  <Input
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  <span
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-2.5 text-gray-500 cursor-pointer"
                  >
                    {showConfirm ? <FiEyeOff /> : <FiEye />}
                  </span>
                </div>
              </div>
            </div>

            {/* Tombol Aksi */}
            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-600 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800"
              >
                Batal
              </button>
              <button
                onClick={handleSave}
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
