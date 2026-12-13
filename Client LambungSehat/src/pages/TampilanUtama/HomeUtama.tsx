import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import axios from "axios";
import Navbar from "../../components/Navbar/Navbar";
import Footer from "../../components/Footer/Footer";
import { motion } from "framer-motion";
import Profil from "../../components/Profil/Dokter";

// gambar statistik
import penyakitAImg from "../../../images/Gatritis.png";
import penyakitBImg from "../../../images/stomach.png";
import penyakitCImg from "../../../images/GERD.png";

// gambar hero
import heroImg from "../../../images/Tambahkan judul.png";

// VARIANTS ANIMASI
const containerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

const HomeUtama = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // =========================
  // STATE
  // =========================
  const [data, setData] = useState<{
    penyakitDetail: Record<string, number>;
  }>({
    penyakitDetail: {},
  });

  const [informasi, setInformasi] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingStat, setLoadingStat] = useState(true);

  // =========================
  // FETCH STATISTIK
  // =========================
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingStat(true);

        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/home/stats`
        );

        const normalize = (text: string) =>
          text.toLowerCase().replace(/\s+/g, " ").trim();

        const aliasMap: Record<string, string> = {
          "syndrome dyspepsia": "dyspepsia",
          "syndrom dyspepsia": "dyspepsia",
          "dyspepsia syndrome": "dyspepsia",
          gerd: "gerd",
          gastritis: "gastritis",
        };

        const penyakitDetail: Record<string, number> = {};

        res.data.penyakitList.forEach((item: any) => {
          let name = normalize(item.nama_penyakit);
          name = aliasMap[name] || name;

          penyakitDetail[name] =
            (penyakitDetail[name] || 0) + item.count;
        });

        setData({ penyakitDetail });
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingStat(false);
      }
    };

    fetchData();
  }, [location]);

  // =========================
  // FETCH PENYAKIT + BLOG
  // =========================
  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);

        // ambil 2 endpoint sekaligus
        const [penyakitRes, blogRes] = await Promise.all([
          axios.get(
            `${import.meta.env.VITE_API_URL}/penyakit/get-all`
          ),
          axios.get(
            `${import.meta.env.VITE_API_URL}/Blog/getallblog`
          ),
        ]);

        // =========================
        // DATA PENYAKIT
        // =========================
        const penyakitData =
          Array.isArray(penyakitRes.data)
            ? penyakitRes.data
            : Array.isArray(penyakitRes.data.data)
            ? penyakitRes.data.data
            : [];

        // tambahkan type biar gampang dibedakan
        const formattedPenyakit = penyakitData.map((item: any) => ({
          ...item,
          type: "penyakit",
        }));

        // =========================
        // DATA BLOG
        // =========================
        const blogData =
          Array.isArray(blogRes.data)
            ? blogRes.data
            : Array.isArray(blogRes.data.data)
            ? blogRes.data.data
            : [];

        const formattedBlog = blogData.map((item: any) => ({
          ...item,
          type: "blog",
        }));

        // =========================
        // GABUNGKAN
        // =========================
        const gabungan = [
          ...formattedPenyakit,
          ...formattedBlog,
        ];

        // urutkan terbaru
        gabungan.sort(
          (a: any, b: any) =>
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
        );

        setInformasi(gabungan);
      } catch (error) {
        console.error("Gagal ambil data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  // =========================
  // ICON PENYAKIT
  // =========================
  const iconMap: Record<string, string> = {
    gastritis: penyakitAImg,
    dyspepsia: penyakitBImg,
    gerd: penyakitCImg,
  };

  const getIcon = (nama: string) => {
    const img = iconMap[nama] || penyakitCImg;

    return (
      <img
        src={img}
        alt={nama}
        className="w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 mx-auto mb-4 object-contain"
      />
    );
  };

  return (
    <div id="home" className="bg-gray-50 dark:bg-gray-900 transition">
      <Navbar />

      {/* HERO */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-500 to-blue-400 dark:from-gray-800 dark:to-gray-900 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 sm:py-20 grid md:grid-cols-2 gap-10 items-center">

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="text-center md:text-left"
          >
            <motion.span
              variants={fadeUp}
              className="bg-white/20 px-3 py-1 rounded-full text-xs sm:text-sm"
            >
              Solusi Kesehatan Lambung
            </motion.span>

            <motion.h1
              variants={fadeUp}
              className="text-3xl sm:text-4xl lg:text-5xl font-bold mt-4 leading-tight"
            >
              Selamat Datang di <br />
              <span className="text-yellow-300">
                LambungSehat.site
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-4 text-white/90 text-sm sm:text-base max-w-lg mx-auto md:mx-0"
            >
              Solusi bagi anda yang mempunyai masalah lambung.
              Konsultasi jadi lebih mudah, cepat, dan nyaman
              langsung dari rumah.
            </motion.p>

            <motion.button
              variants={fadeUp}
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/signin")}
              className="mt-6 bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold shadow-lg hover:shadow-2xl transition"
            >
              Konsultasi Sekarang →
            </motion.button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: [0, -15, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="flex justify-center"
          >
            <img
              src={heroImg}
              alt="hero"
              className="w-60 sm:w-72 md:w-[90%] lg:w-full max-w-md drop-shadow-2xl"
            />
          </motion.div>
        </div>
      </div>

      {/* STATISTIK */}
      <div id="statistik" className="py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 text-center">

          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            className="text-2xl sm:text-3xl font-bold text-blue-800 dark:text-white mb-4"
          >
            Statistik Penyakit Lambung
          </motion.h2>

          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 text-sm sm:text-base"
          >
            Masalah lambung bisa terjadi kapan saja.
            Jangan tunggu gejala semakin parah.
          </motion.p>

          {loadingStat ? (
            <p className="text-gray-500 dark:text-gray-400">
              Memuat statistik...
            </p>
          ) : Object.keys(data.penyakitDetail).length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400">
              Data statistik belum tersedia
            </p>
          ) : (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 lg:gap-8"
            >
              {Object.entries(data.penyakitDetail).map(
                ([nama, count]) => (
                  <motion.div
                    key={nama}
                    variants={fadeUp}
                    whileHover={{ scale: 1.05, rotate: 1 }}
                    className="bg-white/70 dark:bg-gray-800 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-md hover:shadow-xl transition"
                  >
                    {getIcon(nama)}

                    <h3 className="font-semibold capitalize text-base sm:text-lg dark:text-white">
                      {nama}
                    </h3>

                    <p className="text-blue-600 font-bold text-xl sm:text-2xl mt-2">
                      {count}
                    </p>
                  </motion.div>
                )
              )}
            </motion.div>
          )}
        </div>
      </div>

      <div>
        <Profil />
      </div>

      {/* INFORMASI GABUNGAN */}
      <div
        id="blog"
        className="py-14 sm:py-20 max-w-7xl mx-auto px-4"
      >
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          className="text-2xl sm:text-3xl font-bold text-blue-800 dark:text-white mb-10 text-center"
        >
          Informasi Penyakit & Blog
        </motion.h2>

        {loading ? (
          <p className="text-center text-gray-500 dark:text-gray-400">
            Loading...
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
            viewport={{ once: true }}
            className="grid gap-6 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          >
            {informasi.slice(0, 6).map((item: any) => {
              const isBlog = item.type === "blog";

              return (
                <motion.div
                  key={item._id}
                  variants={fadeUp}
                  whileHover={{ y: -10, scale: 1.03 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-md overflow-hidden hover:shadow-2xl transition relative"
                >
                  {/* IMAGE */}
                  <div className="overflow-hidden relative">
                    <motion.img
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
                      whileHover={{ scale: 1.15 }}
                      transition={{ duration: 0.4 }}
                      className="w-full h-44 sm:h-48 md:h-52 object-cover"
                    />

                    <div className="absolute top-3 left-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold text-white ${
                          isBlog
                            ? "bg-green-600"
                            : "bg-blue-600"
                        }`}
                      >
                        {isBlog ? item.kategori : "Penyakit"}
                      </span>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="p-5">
                    <h3 className="text-base sm:text-lg font-semibold text-blue-700 dark:text-blue-300 mb-2 line-clamp-2">
                      {isBlog
                        ? item.judul
                        : item.nama_penyakit}
                    </h3>

                    <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3">
                      {isBlog
                        ? item.deskripsi
                        : item.deskripsi}
                    </p>
                    <button
                      onClick={() =>
                        navigate(
                          `/lihat_penyakit_homeutama/${item._id}`
                        )
                      }
                      className="mt-4 text-blue-600 dark:text-blue-400 font-semibold text-sm hover:underline"
                    >
                      Baca Selengkapnya →
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default HomeUtama;