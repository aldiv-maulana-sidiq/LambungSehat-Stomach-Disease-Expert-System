import { useEffect, useState } from "react";
import axios from "axios";

import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import { useNavigate } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";

/* ================== TYPE ================== */
type Gejala = {
  _id: string;
  nama_gejala: string;
};

type JawabanType = "ya" | "tidak";

type JwtPayload = {
  id: string;
};

export default function KonsultasiLambung() {
  const [gejala, setGejala] = useState<Gejala[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const [jawaban, setJawaban] = useState<
    (JawabanType | undefined)[]
  >([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [submitLoading, setSubmitLoading] =
    useState<boolean>(false);

  // review
  const [showReview, setShowReview] =
    useState<boolean>(false);

  // modal ubah jawaban
  const [showModal, setShowModal] = useState<boolean>(false);
  const [selectedIndex, setSelectedIndex] =
    useState<number | null>(null);

  const navigate = useNavigate();

  useEffect(() => {
    getGejala();
  }, []);

  const getGejala = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/gejala/getallgejala`
      );

      setGejala(res.data || []);
    } catch (error) {
      console.error("Gagal ambil gejala:", error);
      toast.error("Gagal ambil gejala");
    } finally {
      setLoading(false);
    }
  };

  // jawab pertanyaan
  const handleJawab = (value: JawabanType) => {
    const updated = [...jawaban];
    updated[currentIndex] = value;
    setJawaban(updated);
  };

  // next
  const handleNext = () => {
    if (jawaban[currentIndex] === undefined) {
      toast.warning("Silakan pilih jawaban terlebih dahulu!");
      return;
    }

    if (currentIndex < gejala.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setShowReview(true);
    }
  };

  // back
  const handleBack = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // buka modal ubah
  const handleOpenModal = (index: number) => {
    setSelectedIndex(index);
    setShowModal(true);
  };

  // ubah jawaban dari modal
  const handleChangeJawaban = (
    value: JawabanType
  ) => {
    if (selectedIndex === null) return;

    const updated = [...jawaban];
    updated[selectedIndex] = value;

    setJawaban(updated);
    setShowModal(false);

    toast.success("Jawaban berhasil diubah");
  };

  // diagnosa
  const handleDiagnosa = async () => {
    try {
      const semuaSudahDijawab =
        gejala.length > 0 &&
        jawaban.every((j) => j !== undefined);

      if (!semuaSudahDijawab) {
        toast.warning("Semua pertanyaan wajib dijawab!");
        return;
      }

      const semuaTidak = jawaban.every(
        (j) => j === "tidak"
      );

      // semua tidak
      if (semuaTidak) {
        toast.success(
          "Kamu sehat, tidak terdeteksi gejala penyakit lambung."
        );
        return;
      }

      setSubmitLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error(
          "Token tidak ditemukan, silakan login ulang!"
        );
        return;
      }

      const decoded = jwtDecode<JwtPayload>(token);
      const userId = decoded.id;

      const gejalaDipilih = gejala.map(
        (g: Gejala, index: number) => ({
          gejalaId: g._id,
          jawaban:
            jawaban[index] === "ya" ? 1 : 0,
        })
      );

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/konsultasi/add_konsultasi`,
        {
          userId,
          gejalaDipilih,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const diagnosa =
        res.data.konsultasi?.diagnosa;

      if (!diagnosa || diagnosa.length === 0) {
        toast.error("Diagnosa gagal!");
        return;
      }

      toast.success("Diagnosa berhasil!");

      setTimeout(() => {
        navigate("/user/hasil-diagnosa");
      }, 1000);
    } catch (error) {
      console.error(error);
      toast.error("Gagal proses konsultasi!");
    } finally {
      setSubmitLoading(false);
    }
  };

  const progress = gejala.length
    ? ((currentIndex + 1) / gejala.length) * 100
    : 0;

  return (
    <>
      <ToastContainer position="top-center" />

      <PageMeta
        title="Konsultasi Lambung"
        description="Halaman Konsultasi Penyakit Lambung"
      />

      <PageBreadcrumb pageTitle="Konsultasi Lambung" />

      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 transition-colors duration-300 lg:p-6">
        <h3 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white lg:mb-7">
          Konsultasi Penyakit Lambung
        </h3>

        {loading ? (
          <p className="text-center text-gray-500 dark:text-gray-400">
            Memuat data gejala...
          </p>
        ) : gejala.length === 0 ? (
          <p className="text-center text-red-500 dark:text-red-400">
            Data gejala tidak ditemukan
          </p>
        ) : (
          <div className="space-y-6">

            {/* ================= STEP PERTANYAAN ================= */}
            {!showReview && (
              <>
                <div className="text-center">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Konsultasi Kondisi Lambung Kamu
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Jawab pertanyaan berikut sesuai kondisi kamu
                  </p>
                </div>

                {/* progress */}
                <div>
                  <div className="flex justify-between text-sm mb-1 text-gray-600 dark:text-gray-300">
                    <span>
                      Pertanyaan {currentIndex + 1} dari{" "}
                      {gejala.length}
                    </span>

                    <span>
                      {Math.round(progress)}%
                    </span>
                  </div>

                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                    <div
                      className="bg-blue-600 h-3 rounded-full transition-all"
                      style={{
                        width: `${progress}%`,
                      }}
                    />
                  </div>
                </div>

                {/* pertanyaan */}
                <div className="text-center">
                  <p className="text-lg font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Apakah kamu merasakan:
                  </p>

                  <p className="text-xl font-bold text-gray-800 dark:text-white">
                    {
                      gejala[currentIndex]
                        ?.nama_gejala
                    }
                  </p>
                </div>

                {/* jawaban */}
                <div className="flex justify-center gap-6">
                  <button
                    onClick={() =>
                      handleJawab("ya")
                    }
                    className={`px-8 py-2 rounded-lg font-medium transition ${
                      jawaban[currentIndex] ===
                      "ya"
                        ? "bg-green-600 text-white"
                        : "bg-gray-200 dark:bg-gray-700 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    Ya
                  </button>

                  <button
                    onClick={() =>
                      handleJawab("tidak")
                    }
                    className={`px-8 py-2 rounded-lg font-medium transition ${
                      jawaban[currentIndex] ===
                      "tidak"
                        ? "bg-red-600 text-white"
                        : "bg-gray-200 dark:bg-gray-700 dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600"
                    }`}
                  >
                    Tidak
                  </button>
                </div>

                {/* navigasi */}
                <div className="flex justify-between pt-4">
                  <button
                    onClick={handleBack}
                    disabled={currentIndex === 0}
                    className="px-5 py-2 bg-gray-300 dark:bg-gray-700 dark:text-white rounded-lg disabled:opacity-50"
                  >
                    Kembali
                  </button>

                  <button
                    onClick={handleNext}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    {currentIndex ===
                    gejala.length - 1
                      ? "Lihat Jawaban"
                      : "Lanjut"}
                  </button>
                </div>
              </>
            )}

            {/* ================= REVIEW ================= */}
            {showReview && (
              <>
                <div className="text-center">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                    Daftar Gejala Yang Dijawab
                  </h2>

                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Kamu masih bisa mengubah jawaban
                    sebelum diagnosa
                  </p>
                </div>

                <div className="border-t dark:border-gray-700 pt-4">
                  <ul className="space-y-3">
                    {jawaban.map((j, index) => (
                      <li
                        key={index}
                        className="flex items-center justify-between gap-3 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3"
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800 dark:text-white">
                            {
                              gejala[index]
                                ?.nama_gejala
                            }
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <span
                            className={`font-semibold ${
                              j === "ya"
                                ? "text-green-600 dark:text-green-400"
                                : "text-red-600 dark:text-red-400"
                            }`}
                          >
                            {j?.toUpperCase()}
                          </span>

                          <button
                            onClick={() =>
                              handleOpenModal(
                                index
                              )
                            }
                            className="px-3 py-1 text-xs bg-blue-500 text-white rounded-md hover:bg-blue-600 transition"
                          >
                            Ubah
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* tombol */}
                <div className="flex justify-center gap-4 pt-4">
                  <button
                    onClick={() => {
                      setShowReview(false);
                      setCurrentIndex(0);
                    }}
                    className="px-5 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition"
                  >
                    Ulangi
                  </button>

                  <button
                    onClick={handleDiagnosa}
                    disabled={submitLoading}
                    className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    {submitLoading
                      ? "Memproses..."
                      : "Diagnosa Sekarang"}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ================= MODAL ================= */}
      {showModal && selectedIndex !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 dark:bg-gray-900">
            
            <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-3">
              Ubah Jawaban
            </h3>

            <p className="text-sm text-gray-600 dark:text-gray-300 mb-5">
              {
                gejala[selectedIndex]
                  ?.nama_gejala
              }
            </p>

            <div className="flex justify-center gap-4">
              <button
                onClick={() =>
                  handleChangeJawaban("ya")
                }
                className="px-6 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition"
              >
                Ya
              </button>

              <button
                onClick={() =>
                  handleChangeJawaban(
                    "tidak"
                  )
                }
                className="px-6 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition"
              >
                Tidak
              </button>
            </div>

            <div className="mt-5 flex justify-center">
              <button
                onClick={() =>
                  setShowModal(false)
                }
                className="px-5 py-2 rounded-lg bg-gray-300 dark:bg-gray-700 dark:text-white"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}