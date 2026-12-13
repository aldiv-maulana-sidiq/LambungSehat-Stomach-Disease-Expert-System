import { motion } from "framer-motion";
import fotodokter from "../../../images/profildokter.jpg";

const DokterSection: React.FC = () => {
  return (
    <section className="relative max-w-6xl mx-auto px-6 py-20">
      
      {/* Background blur dekorasi */}
      <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-400/30 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-52 h-52 bg-purple-400/20 rounded-full blur-3xl"></div>

      <div className="relative flex flex-col md:flex-row items-center gap-12">

        {/* FOTO DOKTER */}
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full md:w-1/2 flex justify-center"
        >
          <div className="relative group">
            
            {/* Glow efek */}
            <div className="absolute inset-0 rounded-3xl bg-gradient-to-tr from-blue-500 to-purple-500 blur-xl opacity-30 group-hover:opacity-50 transition"></div>

            <img
              src={fotodokter}
              alt="Dokter Pakar"
              className="relative w-80 h-80 object-cover rounded-3xl shadow-2xl border-4 border-white/20 dark:border-gray-700/30 group-hover:scale-105 transition duration-300"
            />

            {/* Badge */}
            <span className="absolute bottom-4 left-4 bg-gradient-to-r from-blue-600 to-blue-800 text-white text-xs px-4 py-1.5 rounded-full shadow-lg backdrop-blur">
              ⭐ Dokter Spesialis Penyakit Dalam
            </span>
          </div>
        </motion.div>

        {/* PENJELASAN */}
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          whileInView={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full md:w-1/2"
        >
          <div className="bg-white/70 dark:bg-gray-900/70 backdrop-blur-xl p-8 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-700">
            
            <h2 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              dr. Akbar Shiddiq, Sp.PD
            </h2>

            <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
              Spesialis Penyakit Dalam • Konsultan Lambung & Pencernaan
            </p>

            <div className="space-y-4 text-gray-700 dark:text-gray-300 leading-relaxed">
              <p>
                Dokter ini berperan sebagai{" "}
                <span className="font-semibold text-blue-600 dark:text-blue-400">
                  pakar utama
                </span>{" "}
                dalam sistem, dengan pengalaman luas dalam menangani penyakit
                lambung seperti gastritis, GERD, dan tukak lambung.
              </p>

              <p>
                Pengetahuan dan keahlian beliau digunakan sebagai dasar dalam
                pembangunan sistem pakar, sehingga diagnosis awal dapat dilakukan
                secara lebih cepat dan akurat.
              </p>

              <p>
                Sistem ini membantu pengguna mendapatkan gambaran awal kondisi
                kesehatan lambung sebelum terjadi gangguan yang lebih serius.
              </p>
            </div>
          </div>
        </motion.div>

      </div>
    </section>
  );
};

export default DokterSection;