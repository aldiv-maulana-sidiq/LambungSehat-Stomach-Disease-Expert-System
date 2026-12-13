import { useParams, useNavigate } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import { motion } from "framer-motion";
import { useEffect, useState, ReactNode } from "react";
import axios from "axios";
import Navbar from "../../components/Navbar/Navbar";

// =========================
// TYPE
// =========================
type GejalaType = {
  nama_gejala: string;
};

type PenyakitType = {
  _id: string;
  nama_penyakit: string;
  deskripsi: string;
  foto: string;
  konten?: string;
  pencegahan?: string;
  pengobatan?: string;
  gejala?: GejalaType[];
};

type BlogImageType = {
  url: string;
  label?: string;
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

  // TAMBAHAN
  tags?: string[];
  createdAt?: string;
  images?: BlogImageType[];
};

export default function DetailPenyakit() {
  const { id } = useParams();
  const navigate = useNavigate();

  // =========================
  // STATE
  // =========================
  const [penyakit, setPenyakit] =
    useState<PenyakitType | null>(null);

  const [blog, setBlog] =
    useState<BlogType | null>(null);

  const [type, setType] = useState<
    "penyakit" | "blog" | null
  >(null);

  const [loading, setLoading] = useState(true);

  // =========================
  // FETCH
  // =========================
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

          if (result?._id) {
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

  // =========================
  // LOADING
  // =========================
  if (loading) {
    return (
      <div className="min-h-screen bg-blue-600 dark:bg-gray-900">
        <Navbar />

        <div className="flex items-center justify-center h-[70vh]">
          <p className="text-white text-lg">
            Loading...
          </p>
        </div>
      </div>
    );
  }

  // =========================
  // NOT FOUND
  // =========================
  if (!penyakit && !blog) {
    return (
      <div className="min-h-screen bg-blue-600 dark:bg-gray-900">
        <Navbar />

        <div className="flex items-center justify-center h-[70vh]">
          <p className="text-white text-lg">
            Data tidak ditemukan
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-blue-600 dark:bg-gray-900 min-h-screen transition">
      <Navbar />

      <PageMeta
        title={
          type === "blog"
            ? blog?.judul || "Detail Blog"
            : penyakit?.nama_penyakit ||
              "Detail Penyakit"
        }
        description="Informasi lengkap"
      />

      <div className="max-w-4xl mx-auto px-4 py-20">

        {/* BACK */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 text-white font-semibold hover:underline"
        >
          ← Kembali
        </button>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-gray-800 rounded-3xl shadow-xl overflow-hidden"
        >

          {/* BLOG */}
          {/* ========================= */}
          {/* DETAIL BLOG */}
          {/* ========================= */}
          {type === "blog" && blog && (
            <>
              {/* HERO */}
              <div className="relative">
                <img
                  src={`http://localhost:5000/uploads/Blog/${blog.thumbnail}`}
                  alt={blog.judul}
                  className="w-full h-72 md:h-96 object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>

                <div className="absolute bottom-6 left-6 right-6 text-white">
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="bg-green-600 px-3 py-1 rounded-full text-xs font-semibold shadow">
                      {blog.kategori || "BLOG"}
                    </span>

                    {blog.tags &&
                      blog.tags.length > 0 &&
                      blog.tags.map((tag: string, index: number) => (
                        <span
                          key={index}
                          className="bg-white/20 backdrop-blur px-3 py-1 rounded-full text-xs"
                        >
                          #{tag.replace(/[[\]"]/g, "")}
                        </span>
                      ))}
                  </div>

                  <h1 className="text-2xl md:text-4xl font-bold leading-tight">
                    {blog.judul}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 mt-3 text-sm opacity-90">
                    <span>✍️ {blog.author || "Admin"}</span>

                    {blog.createdAt && (
                      <span>
                        📅{" "}
                        {new Date(blog.createdAt).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* CONTENT */}
              <div className="p-6 md:p-10 space-y-8">
                {/* DESKRIPSI */}
                <SectionCard title="📖 Deskripsi" color="blue">
                  <p className="leading-8 text-base">
                    {blog.deskripsi || "-"}
                  </p>
                </SectionCard>

                {/* ISI ARTIKEL */}
                <SectionCard title="📚 Isi Artikel" color="green">
                  <div
                    className="prose prose-lg dark:prose-invert max-w-none prose-img:rounded-xl prose-img:shadow-md"
                    dangerouslySetInnerHTML={{
                      __html: blog.konten || "-",
                    }}
                  />
                </SectionCard>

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
                                <span className="bg-white/20 backdrop-blur-md text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/20">
                                  Foto {index + 1}
                                </span>
                              </div>

                              {/* LABEL OVER IMAGE */}
                              {img.label && (
                                <div className="absolute bottom-0 left-0 right-0 p-4">
                                  <p className="text-white text-sm md:text-base font-medium leading-relaxed line-clamp-3">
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

          {/* PENYAKIT */}
          {type === "penyakit" && penyakit && (
            <>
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

              <div className="p-6 md:p-10 space-y-8">

                <SectionCard
                  title="📖 Deskripsi"
                  color="blue"
                >
                  {penyakit.deskripsi}
                </SectionCard>

                {penyakit.konten && (
                  <SectionCard
                    title="📚 Informasi Tambahan"
                    color="gray"
                  >
                    <div
                      className="prose dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{
                        __html: penyakit.konten,
                      }}
                    />
                  </SectionCard>
                )}

                {penyakit.gejala &&
                  penyakit.gejala.length > 0 && (
                    <div>
                      <h2 className="text-xl font-semibold text-red-600 mb-3">
                        ⚠️ Gejala Terkait
                      </h2>

                      <div className="flex flex-wrap gap-2">
                        {penyakit.gejala.map(
                          (g, index) => (
                            <span
                              key={index}
                              className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm"
                            >
                              {g.nama_gejala}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                <SectionCard
                  title="🛡️ Pencegahan"
                  color="green"
                >
                  <div
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        penyakit.pencegahan || "-",
                    }}
                  />
                </SectionCard>

                <SectionCard
                  title="💊 Pengobatan"
                  color="yellow"
                >
                  <div
                    className="prose dark:prose-invert max-w-none"
                    dangerouslySetInnerHTML={{
                      __html:
                        penyakit.pengobatan || "-",
                    }}
                  />
                </SectionCard>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

// =========================
// SECTION CARD
// =========================
type SectionCardProps = {
  title: string;
  children: ReactNode;
  color: "blue" | "green" | "yellow" | "gray";
};

function SectionCard({
  title,
  children,
  color,
}: SectionCardProps) {
  const colorMap = {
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

      <div className="text-gray-700 dark:text-gray-300 leading-relaxed">
        {children}
      </div>
    </div>
  );
}