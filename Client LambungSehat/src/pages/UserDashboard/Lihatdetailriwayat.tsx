import { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";

/* ================== TYPE ================== */
type User = {
  nama_lengkap: string;
  umur: number;
  jenis_kelamin: string;
};

type Gejala = {
  _id: string;
  nama_gejala: string;
};

type Penyakit = {
  nama_penyakit: string;
  pencegahan: string;
  pengobatan: string;
};

type Diagnosa = {
  id_penyakit: Penyakit;
  hasil: number;
};

type DataHasil = {
  user_id: User;
  gejala: Gejala[];
  diagnosa: Diagnosa[];
  createdAt: string;
};

export default function DetailRiwayat() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [dataHasil, setDataHasil] = useState<DataHasil | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDetailRiwayat();
  }, [id]);

  const getDetailRiwayat = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("User belum login");
        return;
      }

      if (!id) {
        toast.error("ID tidak ditemukan");
        return;
      }

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/konsultasi/get_riwayat_konsultasi/${id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setDataHasil(res.data.data);
    } catch (error) {
      console.error(error);
      toast.error("Gagal ambil detail riwayat");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/user/riwayat");
    }
  };

  /* ================= LOADING ================= */
  if (loading) {
    return (
      <div className="text-center mt-10 text-gray-500 dark:text-gray-400">
        Memuat hasil diagnosa...
      </div>
    );
  }

  /* ================= DATA KOSONG ================= */
  if (!dataHasil) {
    return (
      <div className="text-center mt-10 text-red-500 dark:text-red-400">
        Hasil diagnosa tidak ditemukan
      </div>
    );
  }

  /* ================= LOGIC ================= */
  const sorted = [...dataHasil.diagnosa].sort(
    (a, b) => b.hasil - a.hasil
  );

  const utama = sorted[0];

  const tanggal = new Date(dataHasil.createdAt).toLocaleString("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  });

  return (
    <>
      <PageMeta
        title="Detail Riwayat Diagnosa"
        description="Detail hasil diagnosa pasien"
      />
      <PageBreadcrumb pageTitle="Detail Riwayat Diagnosa" />

      {/* BACK */}
      <div className="mb-4">
        <button
          onClick={handleBack}
          className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          ← Kembali
        </button>
      </div>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 transition-colors duration-300">

        <h3 className="mb-6 text-xl font-semibold text-gray-800 dark:text-white">
          Detail Hasil Diagnosa
        </h3>

        <div className="space-y-6">

          {/* ================= ATAS ================= */}
          <div className="grid md:grid-cols-2 gap-6">

            {/* PASIEN */}
            <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-white dark:bg-gray-800">
              <h4 className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                Pasien
              </h4>
              <p className="text-xl font-bold text-gray-800 dark:text-white">
                {dataHasil.user_id?.nama_lengkap}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {dataHasil.user_id?.umur} tahun •{" "}
                {dataHasil.user_id?.jenis_kelamin}
              </p>
            </div>

            {/* DIAGNOSA UTAMA */}
            <div className="p-5 border border-green-200 dark:border-green-800 rounded-xl shadow-sm bg-green-50 dark:bg-green-900/20">
              <h4 className="text-sm text-green-700 dark:text-green-300 mb-1">
                Diagnosa Utama
              </h4>
              <p className="text-xl font-bold text-gray-800 dark:text-white">
                {utama?.id_penyakit?.nama_penyakit}
              </p>
              <p className="text-sm mt-1 text-gray-700 dark:text-gray-300">
                Kepercayaan:
                <span className="ml-2 font-bold text-green-600 dark:text-green-400">
                  {utama?.hasil.toFixed(2)}%
                </span>
              </p>
            </div>

          </div>

          {/* ================= GEJALA ================= */}
          <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-white dark:bg-gray-800">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">
              Gejala yang Dialami
            </h4>

            <div className="space-y-2">
              {dataHasil.gejala?.map((g: Gejala, index: number) => (
                <div
                  key={g._id}
                  className="flex gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                >
                  <span className="font-bold text-blue-600 dark:text-blue-400">
                    {index + 1}.
                  </span>
                  <span className="text-sm text-gray-700 dark:text-gray-300">
                    {g.nama_gejala}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ================= PENCEGAHAN & PENGOBATAN ================= */}
          <div className="grid md:grid-cols-2 gap-6">

            <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-white dark:bg-gray-800">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Pencegahan
              </h4>
              <div
                className="text-sm text-gray-600 dark:text-gray-300"
                dangerouslySetInnerHTML={{
                  __html: utama?.id_penyakit?.pencegahan || "-",
                }}
              />
            </div>

            <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-white dark:bg-gray-800">
              <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-3">
                Pengobatan
              </h4>
              <div
                className="text-sm text-gray-600 dark:text-gray-300"
                dangerouslySetInnerHTML={{
                  __html: utama?.id_penyakit?.pengobatan || "-",
                }}
              />
              <button
                onClick={() =>
                  navigate("/user/lihat_penyakit/6a0c5a9588112a8958baca01")
                }
                className="mt-3 px-3 py-1 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Baca selengkapnya
              </button>
            </div>

          </div>

          {/* ================= DIAGNOSA LAIN ================= */}
          <div className="p-5 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm bg-white dark:bg-gray-800">
            <h4 className="font-semibold text-gray-700 dark:text-gray-300 mb-4">
              Diagnosa Lainnya
            </h4>

            <div className="space-y-2">
              {sorted.slice(1).map((item: Diagnosa, index: number) => (
                <div
                  key={index}
                  className="flex justify-between p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900"
                >
                  <span className="text-gray-700 dark:text-gray-300">
                    {item.id_penyakit?.nama_penyakit}
                  </span>

                  <span className="font-semibold text-blue-600 dark:text-blue-400">
                    {item.hasil.toFixed(2)}%
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ================= TANGGAL ================= */}
          <div className="text-center text-sm text-gray-500 dark:text-gray-400 pt-4 border-t dark:border-gray-700">
            Tanggal Diagnosa: {tanggal}
          </div>

        </div>
      </div>
    </>
  );
}