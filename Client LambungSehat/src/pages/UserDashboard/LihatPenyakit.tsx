import { useParams, useNavigate } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import axios from "axios";

/* ================== TYPE ================== */
type Gejala = {
  nama_gejala: string;
};

type Penyakit = {
  foto: string;
  nama_penyakit: string;
  deskripsi: string;
  konten?: string;
  gejala?: Gejala[];
  pencegahan?: string;
  pengobatan?: string;
};

/* ================== BLOG TYPE ================== */
type Blog = {
  _id: string;
  judul: string;
  slug: string;
  deskripsi: string;
  thumbnail: string;
  kategori?: string;
  konten?: string;
  author?: string;
  createdAt?: string;
  images?: { url: string; label?: string }[];
};

export default function DetailPenyakit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [penyakit, setPenyakit] = useState<Penyakit | null>(null);
  const [blog, setBlog] = useState<Blog | null>(null);
  const [type, setType] = useState<"penyakit" | "blog" | null>(null);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        setLoading(true);

        // =========================
        // CEK PENYAKIT
        // =========================
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/penyakit/${id}`
          );

          const result = res.data.data || res.data;

          if (result?._id || result?.nama_penyakit) {
            setPenyakit(result);
            setType("penyakit");
            return;
          }
        } catch (err) {}

        // =========================
        // CEK BLOG
        // =========================
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_URL}/Blog/detailblogbyid/${id}`
          );

          const result = res.data.data || res.data;

          if (result?._id) {
            setBlog(result);
            setType("blog");
            return;
          }
        } catch (err) {}
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  return (
    <>
      <PageMeta
        title={
          type === "blog"
            ? blog?.judul || "Detail Blog"
            : penyakit?.nama_penyakit || "Detail Penyakit"
        }
        description="Informasi lengkap"
      />

      <div className="min-h-screen px-6 py-10 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
        <div className="max-w-5xl mx-auto">

          {/* BACK */}
          <button
            onClick={() => navigate(-1)}
            className="mb-6 text-blue-600 dark:text-blue-400 font-semibold hover:underline"
          >
            ← Kembali
          </button>

          {loading ? (
            <p className="text-center text-gray-500 dark:text-gray-400">
              Loading...
            </p>
          ) : !penyakit && !blog ? (
            <p className="text-center text-gray-500 dark:text-gray-400">
              Data tidak ditemukan
            </p>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden"
            >

              {/* ========================= */}
              {/* BLOG (TAMBAHAN BARU) */}
              {/* ========================= */}
              {type === "blog" && blog && (
                <>
                  <div className="relative">
                    <img
                      src={`http://localhost:5000/uploads/Blog/${blog.thumbnail}`}
                      className="w-full h-72 md:h-96 object-cover"
                      alt={blog.judul}
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

                    <div className="absolute bottom-6 left-6 text-white">
                      <h1 className="text-3xl font-bold">
                        {blog.judul}
                      </h1>

                      <p className="text-sm opacity-80 mt-2">
                        {blog.kategori || "Blog"}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 md:p-10 space-y-6">
                    <SectionCard title="📖 Deskripsi" color="blue">
                      {blog.deskripsi}
                    </SectionCard>

                    <SectionCard title="📚 Konten" color="gray">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: blog.konten || "-",
                        }}
                      />
                    </SectionCard>

                    {/* GALLERY */}
                    {/* GALLERY IMAGE */}
                    {blog.images && blog.images.length > 0 && (
                      <SectionCard title="🖼️ Galeri Artikel" color="gray">
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                          {blog.images.map(
                            (
                              img: {
                                url: string;
                                label?: string;
                              },
                              index: number
                            ) => (
                              <motion.div
                                key={index}
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                whileHover={{ y: -8 }}
                                transition={{ duration: 0.4 }}
                                viewport={{ once: true }}
                                className="group relative overflow-hidden rounded-3xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-md hover:shadow-2xl transition-all duration-500"
                              >
                                {/* IMAGE */}
                                <div className="relative overflow-hidden">
                                  <img
                                    src={`http://localhost:5000/uploads/Blog/${img.url}`}
                                    alt={img.label || "Blog Image"}
                                    className="w-full h-64 object-cover transition-transform duration-700 group-hover:scale-110"
                                  />

                                  {/* OVERLAY */}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-80"></div>

                                  {/* NUMBER */}
                                  <div className="absolute top-4 left-4">
                                    <span className="bg-blue/20 backdrop-blur-md text-black text-xs font-semibold px-3 py-1 rounded-full border border-Blue/600">
                                      Foto {index + 1}
                                    </span>
                                  </div>

                                  {/* LABEL OVER IMAGE */}
                                  {img.label && (
                                    <div className="absolute bottom-0 left-0 right-0 p-4">
                                      <p className="text-black bg-white/70 px-2 py-1 rounded text-sm md:text-base font-medium leading-relaxed line-clamp-3">
                                        {img.label}
                                      </p>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )
                          )}
                        </div>
                      </SectionCard>
                    )}
                  </div>
                </>
              )}

              {/* ========================= */}
              {/* PENYAKIT (TIDAK DIUBAH) */}
              {/* ========================= */}
              {type === "penyakit" && penyakit && (
                <>
                  {/* HERO IMAGE */}
                  <div className="relative">
                    <img
                      src={`http://localhost:5000/uploads/penyakit/${penyakit.foto}`}
                      alt={penyakit.nama_penyakit}
                      className="w-full h-72 object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent"></div>

                    <div className="absolute bottom-6 left-6 text-white">
                      <p className="text-sm opacity-90">
                        Penyakit Lambung
                      </p>
                      <h1 className="text-3xl font-bold">
                        {penyakit.nama_penyakit}
                      </h1>
                    </div>
                  </div>

                  {/* CONTENT */}
                  <div className="p-6 md:p-10 space-y-8">

                    <SectionCard title="📖 Deskripsi" color="blue">
                      {penyakit.deskripsi}
                    </SectionCard>

                    {penyakit.konten && (
                      <SectionCard title="📚 Informasi Tambahan" color="gray">
                        <div
                          dangerouslySetInnerHTML={{
                            __html: penyakit.konten,
                          }}
                        />
                      </SectionCard>
                    )}

                    {penyakit.gejala && penyakit.gejala.length > 0 && (
                      <div>
                        <h2 className="text-xl font-semibold text-red-600 mb-3">
                          ⚠️ Gejala Terkait
                        </h2>

                        <div className="flex flex-wrap gap-2">
                          {penyakit.gejala.map((g, i) => (
                            <span
                              key={i}
                              className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm"
                            >
                              {g.nama_gejala}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <SectionCard title="🛡️ Pencegahan" color="green">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: penyakit.pencegahan || "-",
                        }}
                      />
                    </SectionCard>

                    <SectionCard title="💊 Pengobatan" color="yellow">
                      <div
                        dangerouslySetInnerHTML={{
                          __html: penyakit.pengobatan || "-",
                        }}
                      />
                    </SectionCard>
                  </div>
                </>
              )}

            </motion.div>
          )}
        </div>
      </div>
    </>
  );
}

/* ================== SECTION CARD ================== */
type SectionCardProps = {
  title: string;
  children: React.ReactNode;
  color: "blue" | "green" | "yellow" | "gray";
};

function SectionCard({ title, children, color }: SectionCardProps) {
  const colorMap: Record<string, string> = {
    blue: "border-blue-200 dark:border-blue-800",
    green: "border-green-200 dark:border-green-800",
    yellow: "border-yellow-200 dark:border-yellow-800",
    gray: "border-gray-200 dark:border-gray-700",
  };

  return (
    <div
      className={`border ${colorMap[color]} rounded-xl p-5 shadow-sm bg-white dark:bg-gray-900`}
    >
      <h2 className="text-xl font-semibold mb-3 text-gray-800 dark:text-white">
        {title}
      </h2>
      <div className="text-gray-700 dark:text-gray-300">
        {children}
      </div>
    </div>
  );
}