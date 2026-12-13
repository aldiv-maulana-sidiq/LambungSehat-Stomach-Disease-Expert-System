import { useEffect, useState } from "react";
import Input from "../form/input/InputField";
import Label from "../form/Label";
import Button from "../ui/button/Button";
import axios from "axios";
import { toast } from "react-toastify";

export default function UserInfoCard() {
  const [pasien, setPasien] = useState<any>(null);
  const [formData, setFormData] = useState({
    nama_lengkap: "",
    nama_panggilan: "",
    email: "",
    umur: "",
    jenis_kelamin: "",
    tanggal_lahir: "",
    tempat_lahir: "",
  });
  const [showForm, setShowForm] = useState(false);
  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchPasien = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_API_URL}/pasien/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPasien(res.data);
        setFormData({
          nama_lengkap: res.data.nama_lengkap,
          nama_panggilan: res.data.nama_panggilan,
          email: res.data.email,
          umur: res.data.umur || "",
          jenis_kelamin: res.data.jenis_kelamin || "",
          tanggal_lahir: res.data.tanggal_lahir?.split("T")[0] || "", // format YYYY-MM-DD
          tempat_lahir: res.data.tempat_lahir || "",
        });
      } catch (err) {
        toast.error("Gagal mengambil data pasien");
      }
    };
    fetchPasien();
  }, [token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.put(`${import.meta.env.VITE_API_URL}/pasien/update-profile`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Data berhasil diperbarui");
      setShowForm(false);
    } catch (err) {
      toast.error("Gagal memperbarui data pasien");
    }
  };

  return (
    <div className="p-5 border border-gray-200 rounded-2xl dark:border-gray-800 lg:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h4 className="text-lg font-semibold text-gray-800 dark:text-white/90 lg:mb-6">
            Informasi Pribadi
          </h4>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-7 2xl:gap-x-32">
            <InfoItem label="Nama Lengkap" value={pasien?.nama_lengkap} />
            <InfoItem label="Nama Panggilan" value={pasien?.nama_panggilan} />
            <InfoItem label="Email" value={pasien?.email} />
            <InfoItem label="Umur" value={pasien?.umur} />
            <InfoItem label="Jenis Kelamin" value={pasien?.jenis_kelamin} />
            <InfoItem
              label="Lahir"
              value={`${pasien?.tempat_lahir}, ${new Date(pasien?.tanggal_lahir).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}`}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="flex w-full items-center justify-center gap-2 rounded-full border border-gray-300 bg-white px-4 py-3 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-400 dark:hover:bg-white/[0.03] dark:hover:text-gray-200 lg:inline-flex lg:w-auto"
        >
          <svg className="fill-current" width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
            />
          </svg>
          {showForm ? "Tutup" : "Edit"}
        </button>
      </div>

      {showForm && (
        <div className="mt-6 border-t border-gray-200 pt-6 dark:border-gray-700">
          <h4 className="mb-4 text-xl font-semibold text-gray-800 dark:text-white/90">
            Ubah Informasi Pribadi
          </h4>
          <form onSubmit={handleSave} className="grid grid-cols-1 gap-x-6 gap-y-5 lg:grid-cols-2">
            <FormInput name="nama_lengkap" label="Nama Lengkap" value={formData.nama_lengkap} onChange={handleChange} />
            <FormInput name="nama_panggilan" label="Nama Panggilan" value={formData.nama_panggilan} onChange={handleChange} />
            <FormInput name="umur" label="Umur" value={formData.umur} onChange={handleChange} />
            <FormInput name="jenis_kelamin" label="Jenis Kelamin" value={formData.jenis_kelamin} onChange={handleChange} />
            <FormInput name="tempat_lahir" label="Tempat Lahir" value={formData.tempat_lahir} onChange={handleChange} />
            <FormInput name="tanggal_lahir" label="Tanggal Lahir" value={formData.tanggal_lahir} onChange={handleChange} type="date" />

            <div className="col-span-2 flex justify-end gap-3 mt-4">
              <Button type="button" size="sm" variant="outline" onClick={() => setShowForm(false)}>
                Batal
              </Button>
              <Button type="submit" size="sm">
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="mb-2 text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p className="text-sm font-medium text-gray-800 dark:text-white/90">{value || "-"}</p>
    </div>
  );
}

function FormInput({
  name,
  label,
  value,
  onChange,
  type = "text",
}: {
  name: string;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
}) {
  return (
    <div>
      <Label>{label}</Label>
      <Input name={name} value={value} onChange={onChange} type={type} />
    </div>
  );
}
