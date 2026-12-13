import { useNavigate } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";

// IMAGE
import dashboardImg from "../../../images/DashboardUser1.png";

// =========================
// TYPE
// =========================
type PenyakitType = {
  _id: string;
  nama_penyakit: string;
  deskripsi: string;
  foto: string;
  createdAt?: string;
  type?: string;
};

type BlogType = {
  _id: string;
  judul: string;
  slug: string;
  deskripsi: string;
  thumbnail: string;
  kategori?: string;
  konten?: string;
  author?: string;
  createdAt?: string;
  images?: {
    url: string;
    label?: string;
  }[];
  type?: string;
};

// =========================
// ANIMATION
// =========================
const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const fadeUp = {
  hidden: {
    opacity: 0,
    y: 40,
  },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
    },
  },
};

export default function Home() {
  const navigate = useNavigate();

  const [informasi, setInformasi] = useState<
    (PenyakitType | BlogType)[]
  >([]);

  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH PENYAKIT + BLOG
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [penyakitRes, blogRes] =
          await Promise.all([
            axios.get(
              `${import.meta.env.VITE_API_URL}/penyakit/get-all`
            ),
            axios.get(
              `${import.meta.env.VITE_API_URL}/Blog/getallblog`
            ),
          ]);

        // =========================
        // PENYAKIT
        // =========================
        const penyakitData = Array.isArray(
          penyakitRes.data
        )
          ? penyakitRes.data
          : Array.isArray(
              penyakitRes.data.data
            )
          ? penyakitRes.data.data
          : [];

        const formattedPenyakit =
          penyakitData.map((item: any) => ({
            ...item,
            type: "penyakit",
          }));

        // =========================
        // BLOG
        // =========================
        const blogData = Array.isArray(blogRes.data)
          ? blogRes.data
          : Array.isArray(blogRes.data.data)
          ? blogRes.data.data
          : [];

        const formattedBlog = blogData.map(
          (item: any) => ({
            ...item,
            type: "blog",
          })
        );

        // =========================
        // GABUNGKAN
        // =========================
        const gabungan = [
          ...formattedPenyakit,
          ...formattedBlog,
        ];

        // SORT TERBARU
        gabungan.sort(
          (a: any, b: any) =>
            new Date(b.createdAt || "").getTime() -
            new Date(a.createdAt || "").getTime()
        );

        setInformasi(gabungan);
      } catch (error) {
        console.error(
          "Gagal ambil data:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
    <>
      <PageMeta
        title="Home - Diagnosa Lambung"
        description="Halaman utama user untuk cek kesehatan lambung"
      />

      <div className="relative overflow-hidden px-6 py-10 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">

        {/* BACKGROUND */}
        <motion.div
          animate={{ y: [0, 30, 0] }}
          transition={{
            duration: 6,
            repeat: Infinity,
          }}
          className="absolute top-[-50px] left-[-50px] w-72 h-72 bg-blue-300/30 dark:bg-blue-900/30 rounded-full blur-3xl"
        />

        <motion.div
          animate={{ y: [0, -30, 0] }}
          transition={{
            duration: 7,
            repeat: Infinity,
          }}
          className="absolute bottom-[-50px] right-[-50px] w-72 h-72 bg-blue-400/30 dark:bg-blue-800/30 rounded-full blur-3xl"
        />

        {/* HERO */}
        <motion.div
          initial={{
            opacity: 0,
            y: 40,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.8,
          }}
          className="relative z-10 flex flex-col-reverse items-center gap-10 rounded-3xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg shadow-xl p-8 md:flex-row md:p-12 max-w-6xl mx-auto"
        >
          {/* TEXT */}
          <div className="max-w-xl text-center md:text-left">

            <motion.span
              className="inline-block mb-3 px-4 py-1 text-sm font-medium text-blue-600 bg-blue-100 dark:text-blue-300 dark:bg-blue-900/40 rounded-full"
            >
              Sistem Pakar Diagnosa Lambung
            </motion.span>

            <h1 className="mb-4 text-3xl font-bold text-blue-800 dark:text-white md:text-5xl leading-tight">
              Selamat Datang 👋
            </h1>

            <p className="mb-6 text-gray-600 dark:text-gray-300 text-lg leading-relaxed">
              Apakah kamu merasakan sesuatu
              yang tidak biasa dengan
              lambungmu? Lakukan
              pemeriksaan awal secara cepat,
              mudah, dan akurat dengan
              sistem diagnosa penyakit
              lambung.
            </p>

            <motion.button
              onClick={() =>
                navigate(
                  "/user/konsultasi_lambung"
                )
              }
              whileHover={{
                scale: 1.08,
              }}
              whileTap={{
                scale: 0.95,
              }}
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-blue-500 px-7 py-3 text-white font-semibold shadow-lg hover:shadow-2xl"
            >
              Ayo Cek Lambung Kamu →
            </motion.button>
          </div>

          {/* IMAGE */}
          <motion.div className="w-full max-w-md">
            <motion.img
              src={dashboardImg}
              alt="Ilustrasi Lambung"
              className="w-full drop-shadow-2xl"
              animate={{
                y: [0, -10, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
              }}
            />
          </motion.div>
        </motion.div>

        {/* FITUR */}
        <div className="mt-16 max-w-6xl mx-auto grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Diagnosa Cepat",
              desc: "Cek kondisi lambungmu hanya dalam beberapa langkah mudah dan cepat.",
              icon: "⚡",
            },
            {
              title: "Riwayat Pemeriksaan",
              desc: "Lihat hasil diagnosa sebelumnya kapan saja dengan mudah.",
              icon: "📋",
            },
            {
              title: "Edukasi Kesehatan",
              desc: "Informasi penting seputar kesehatan lambung dan pengobatan.",
              icon: "📚",
            },
          ].map((item, index) => (
            <motion.div
              key={index}
              whileHover={{
                y: -10,
              }}
              className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-md hover:shadow-2xl transition"
            >
              <div className="text-4xl mb-4">
                {item.icon}
              </div>

              <h3 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-2">
                {item.title}
              </h3>

              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>

        {/* BLOG + PENYAKIT */}
        <div className="mt-24 max-w-6xl mx-auto relative z-10">

          {/* TITLE */}
          <motion.div
            initial={{
              opacity: 0,
              y: 30,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{
              once: true,
            }}
            className="text-center mb-12"
          >
            <h2 className="text-3xl font-bold text-blue-800 dark:text-white">
              Informasi Penyakit & Blog
            </h2>

            <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Temukan berbagai informasi
              kesehatan lambung, tips
              pengobatan, dan edukasi
              menarik lainnya.
            </p>
          </motion.div>

          {/* LOADING */}
          {loading ? (
            <p className="text-center text-gray-500 dark:text-gray-400">
              Loading data...
            </p>
          ) : informasi.length === 0 ? (
            <p className="text-center text-gray-500 dark:text-gray-400">
              Data belum tersedia
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{
                once: true,
              }}
              className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
            >
              {informasi
                .slice(0, 6)
                .map((item: any) => {
                  const isBlog =
                    item.type === "blog";

                  return (
                    <motion.div
                      key={item._id}
                      variants={fadeUp}
                      whileHover={{
                        y: -10,
                      }}
                      className="group overflow-hidden rounded-3xl bg-white dark:bg-gray-800 shadow-md hover:shadow-2xl transition-all duration-500 border border-gray-100 dark:border-gray-700"
                    >
                      {/* IMAGE */}
                      <div className="relative overflow-hidden">

                        <img
                          src={
                            isBlog
                              ? `http://localhost:5000/uploads/Blog/${item.thumbnail}`
                              : `http://localhost:5000/uploads/penyakit/${item.foto}`
                          }
                          alt={
                            isBlog
                              ? item.judul
                              : item.nama_penyakit
                          }
                          className="w-full h-56 object-cover transition-transform duration-700 group-hover:scale-110"
                        />

                        {/* OVERLAY */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"></div>

                        {/* BADGE */}
                        <div className="absolute top-4 left-4">
                          <span
                            className={`px-4 py-1 rounded-full text-xs font-semibold shadow-lg backdrop-blur-md border border-white/20 text-white ${
                              isBlog
                                ? "bg-green-600/80"
                                : "bg-blue-600/80"
                            }`}
                          >
                            {isBlog
                              ? item.kategori ||
                                "BLOG"
                              : "PENYAKIT"}
                          </span>
                        </div>

                        {/* TITLE OVER IMAGE */}
                        <div className="absolute bottom-0 left-0 right-0 p-5">
                          <h3 className="text-white text-xl font-bold line-clamp-2 drop-shadow-lg">
                            {isBlog
                              ? item.judul
                              : item.nama_penyakit}
                          </h3>
                        </div>
                      </div>

                      {/* CONTENT */}
                      <div className="p-6">

                        <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed line-clamp-3">
                          {item.deskripsi}
                        </p>

                        {/* META */}
                        <div className="flex items-center justify-between mt-5">

                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            {item.createdAt
                              ? new Date(
                                  item.createdAt
                                ).toLocaleDateString(
                                  "id-ID",
                                  {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  }
                                )
                              : "-"}
                          </div>

                          <motion.button
                            whileHover={{
                              x: 5,
                            }}
                            onClick={() =>
                              navigate(
                                `/user/lihat_penyakit/${item._id}`
                              )
                            }
                            className="text-blue-600 dark:text-blue-400 text-sm font-semibold hover:underline"
                          >
                            Baca →
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}