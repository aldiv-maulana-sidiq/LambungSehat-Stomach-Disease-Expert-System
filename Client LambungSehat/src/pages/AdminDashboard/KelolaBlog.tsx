import { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

/* ================= TYPE ================= */
interface Blog {
  _id: string;
  judul: string;
  deskripsi: string;
  konten: string;
  thumbnail?: string;
  kategori: string;
  tags?: string[];

  images?: {
    url: string;
    label?: string;
  }[];
}

interface GalleryInput {
  file: File | null;
  label: string;
  preview: string;
}

interface FormInput {
  judul: string;
  deskripsi: string;
  kategori: string;
  tags?: string;
  thumbnail?: FileList;
}

declare global {
  interface Window {
    ClassicEditor: any;
  }
}

export default function KelolaBlog() {
  const [blogList, setBlogList] = useState<
    Blog[]
  >([]);

  const [editBlog, setEditBlog] =
    useState<Blog | null>(null);

  const [openModal, setOpenModal] =
    useState(false);

  const [loading, setLoading] =
    useState(false);

  /* ================= CATEGORY ================= */
  const [categories, setCategories] =
    useState<string[]>([
      "Pengobatan",
      "Penyakit",
      "Tips Kesehatan",
      "Gaya Hidup",
      "Nutrisi",
    ]);

  const [newCategory, setNewCategory] =
    useState("");

  /* ================= PREVIEW ================= */
  const [
    previewThumbnail,
    setPreviewThumbnail,
  ] = useState<string>("");

  /* ================= GALLERY ================= */
  const [galleryInputs, setGalleryInputs] =
    useState<GalleryInput[]>([
      {
        file: null,
        label: "",
        preview: "",
      },
    ]);

  const editorRef = useRef<any>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
  } = useForm<FormInput>();

  const token =
    localStorage.getItem("token");

  const API =
    import.meta.env.VITE_API_URL;

  const thumbnailWatch =
    watch("thumbnail");

  /* ================= FETCH BLOG ================= */
  const fetchBlog = async () => {
    try {
      const res = await axios.get(
        `${API}/Blog/getallblog`
      );

      const data =
        res.data.data || res.data || [];

      setBlogList(data);
    } catch (error) {
      console.log(error);

      toast.error(
        "Gagal mengambil data blog"
      );
    }
  };

  useEffect(() => {
    fetchBlog();
  }, []);

  /* ================= CKEDITOR ================= */
  const destroyEditor = async () => {
    try {
      if (editorRef.current) {
        await editorRef.current.destroy();

        editorRef.current = null;
      }
    } catch (error) {
      console.log(
        "Destroy editor error:",
        error
      );
    }
  };

  const initEditor = (data = "") => {
    setTimeout(async () => {
      try {
        await destroyEditor();

        const editorElement =
          document.getElementById(
            "ckeditor"
          );

        if (
          window.ClassicEditor &&
          editorElement
        ) {
          const editor =
            await window.ClassicEditor.create(
              editorElement
            );

          editor.setData(data);

          editorRef.current = editor;
        }
      } catch (error) {
        console.log(
          "Init editor error:",
          error
        );
      }
    }, 100);
  };

  /* ================= CLEANUP ================= */
  useEffect(() => {
    return () => {
      destroyEditor();
    };
  }, []);

  /* ================= THUMBNAIL PREVIEW ================= */
  useEffect(() => {
    if (
      thumbnailWatch &&
      thumbnailWatch.length > 0
    ) {
      const file = thumbnailWatch[0];

      if (file) {
        const previewUrl =
          URL.createObjectURL(file);

        setPreviewThumbnail(
          previewUrl
        );

        return () =>
          URL.revokeObjectURL(
            previewUrl
          );
      }
    }
  }, [thumbnailWatch]);

  /* ================= OPEN MODAL ================= */
  const handleOpenModal = () => {
    reset();

    setEditBlog(null);

    setPreviewThumbnail("");

    setGalleryInputs([
      {
        file: null,
        label: "",
        preview: "",
      },
    ]);

    setOpenModal(true);

    initEditor("");
  };

  /* ================= CLOSE MODAL ================= */
  const handleCloseModal = async () => {
    setOpenModal(false);

    await destroyEditor();

    reset();

    setEditBlog(null);

    setPreviewThumbnail("");

    setGalleryInputs([
      {
        file: null,
        label: "",
        preview: "",
      },
    ]);
  };

  /* ================= EDIT BLOG ================= */
  const handleEdit = (
    item: Blog
  ) => {
    setEditBlog(item);

    setValue("judul", item.judul);

    setValue(
      "deskripsi",
      item.deskripsi
    );

    /* ================= FIX KATEGORI ================= */
    setValue(
      "kategori",
      item.kategori || ""
    );

    setValue(
      "tags",
      item.tags?.join(", ") || ""
    );

    /* ================= FIX THUMBNAIL ================= */
    if (item.thumbnail) {
      setPreviewThumbnail(
        `http://localhost:5000/uploads/Blog/${item.thumbnail}`
      );
    } else {
      setPreviewThumbnail(
        "/images/no-image.jpg"
      );
    }

    /* ================= FIX GALLERY ================= */
    if (
      item.images &&
      item.images.length > 0
    ) {
      setGalleryInputs(
        item.images.map((img) => ({
          file: null,
          label: img.label || "",
          preview: `http://localhost:5000/uploads/Blog/${img.url}`,
        }))
      );
    } else {
      setGalleryInputs([
        {
          file: null,
          label: "",
          preview: "",
        },
      ]);
    }

    setOpenModal(true);

    initEditor(item.konten || "");
  };

  /* ================= DELETE BLOG ================= */
  const handleDelete = async (
    item: Blog
  ) => {
    const confirmDelete =
      window.confirm(
        `Yakin ingin menghapus "${item.judul}" ?`
      );

    if (!confirmDelete) return;

    try {
      await axios.delete(
        `${API}/Blog/deleteblog/${item._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      toast.success(
        "Blog berhasil dihapus"
      );

      fetchBlog();
    } catch (error) {
      console.log(error);

      toast.error(
        "Gagal menghapus blog"
      );
    }
  };

  /* ================= ADD CATEGORY ================= */
  const handleAddCategory = () => {
    if (!newCategory.trim()) {
      toast.error(
        "Kategori tidak boleh kosong"
      );

      return;
    }

    if (
      categories.includes(
        newCategory.trim()
      )
    ) {
      toast.error(
        "Kategori sudah ada"
      );

      return;
    }

    setCategories([
      ...categories,
      newCategory.trim(),
    ]);

    toast.success(
      "Kategori berhasil ditambahkan"
    );

    setNewCategory("");
  };

  /* ================= DELETE CATEGORY ================= */
  const handleDeleteCategory = (
    category: string
  ) => {
    setCategories(
      categories.filter(
        (item) => item !== category
      )
    );
  };

  /* ================= GALLERY ================= */
  const addGalleryInput = () => {
    setGalleryInputs([
      ...galleryInputs,
      {
        file: null,
        label: "",
        preview: "",
      },
    ]);
  };

  const removeGalleryInput = (
    index: number
  ) => {
    const updated = [
      ...galleryInputs,
    ];

    updated.splice(index, 1);

    setGalleryInputs(updated);
  };

  const handleGalleryFile = (
    index: number,
    file: File | null
  ) => {
    const updated = [
      ...galleryInputs,
    ];

    updated[index].file = file;

    if (file) {
      updated[index].preview =
        URL.createObjectURL(file);
    }

    setGalleryInputs(updated);
  };

  const handleGalleryLabel = (
    index: number,
    value: string
  ) => {
    const updated = [
      ...galleryInputs,
    ];

    updated[index].label = value;

    setGalleryInputs(updated);
  };

  /* ================= SUBMIT ================= */
  const onSubmit = async (
    data: FormInput
  ) => {
    try {
      const konten =
        editorRef.current?.getData() ||
        "";

      if (!data.judul) {
        toast.error(
          "Judul wajib diisi"
        );

        return;
      }

      if (!data.kategori) {
        toast.error(
          "Kategori wajib dipilih"
        );

        return;
      }

      if (!konten) {
        toast.error(
          "Konten wajib diisi"
        );

        return;
      }

      const formData =
        new FormData();

      /* ================= DATA ================= */
      formData.append(
        "judul",
        data.judul
      );

      formData.append(
        "deskripsi",
        data.deskripsi || ""
      );

      /* ================= FIX KATEGORI ================= */
      formData.append(
        "kategori",
        data.kategori
      );

      formData.append(
        "konten",
        konten
      );

      /* ================= TAGS ================= */
      const tagsArray = data.tags
        ? data.tags
            .split(",")
            .map((t) => t.trim())
            .filter(Boolean)
        : [];

      formData.append(
        "tags",
        JSON.stringify(tagsArray)
      );

      /* ================= THUMBNAIL ================= */
      if (
        data.thumbnail &&
        data.thumbnail[0]
      ) {
        formData.append(
          "thumbnail",
          data.thumbnail[0]
        );
      }

      /* ================= GALLERY ================= */
      const imageLabels: string[] =
        [];

      galleryInputs.forEach(
        (item) => {
          imageLabels.push(
            item.label || ""
          );

          if (item.file) {
            formData.append(
              "images",
              item.file
            );
          }
        }
      );

      formData.append(
        "imageLabels",
        JSON.stringify(
          imageLabels
        )
      );

      /* ================= DEBUG ================= */
      for (const pair of formData.entries()) {
        console.log(
          pair[0],
          pair[1]
        );
      }

      setLoading(true);

      /* ================= UPDATE ================= */
      if (editBlog) {
        await axios.put(
          `${API}/Blog/updateblog/${editBlog._id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type":
                "multipart/form-data",
            },
          }
        );

        toast.success(
          "Blog berhasil diupdate"
        );
      }

      /* ================= CREATE ================= */
      else {
        await axios.post(
          `${API}/Blog/addblog`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type":
                "multipart/form-data",
            },
          }
        );

        toast.success(
          "Blog berhasil ditambahkan"
        );
      }

      await fetchBlog();

      handleCloseModal();
    } catch (error: any) {
      console.log(
        "SUBMIT BLOG ERROR:",
        error
      );

      toast.error(
        error?.response?.data
          ?.message ||
          "Gagal menyimpan blog"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= TABLE ================= */
  const headers = [
    "No",
    "Thumbnail",
    "Judul",
    "Kategori",
  ];

  const renderRow = (
    item: Blog,
    index: number
  ) => (
    <>
      <TableCell>
        {index + 1}
      </TableCell>

      {/* ================= FIX IMAGE ================= */}
      <TableCell>
        <img
          src={
            item.thumbnail
              ? `http://localhost:5000/uploads/Blog/${item.thumbnail}`
              : "/images/no-image.jpg"
          }
          alt={item.judul}
          onError={(e) => {
            (
              e.target as HTMLImageElement
            ).src =
              "/images/no-image.jpg";
          }}
          className="w-16 h-16 object-cover rounded-xl border"
        />
      </TableCell>

      <TableCell>
        {item.judul}
      </TableCell>

      {/* ================= FIX KATEGORI ================= */}
      <TableCell>
        <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
          {item.kategori ||
            "-"}
        </span>
      </TableCell>
    </>
  );

  return (
    <>
      <PageMeta
        title="Kelola Blog"
        description="CMS Blog"
      />

      <PageBreadcrumb pageTitle="Kelola Blog" />

      <ComponentCard
        title="📚 Data Blog"
        action={
          <button
            onClick={
              handleOpenModal
            }
            className="bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-2 rounded-xl font-medium"
          >
            + Tambah Blog
          </button>
        }
      >
        <BasicTableOne
          headers={headers}
          data={blogList}
          renderRow={renderRow}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </ComponentCard>

      {/* ================= MODAL ================= */}
      {openModal && (
        <div className="fixed inset-0 z-[9999] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl overflow-hidden">
            {/* HEADER */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-700 px-8 py-6">
              <h2 className="text-2xl font-bold text-white">
                {editBlog
                  ? "✏️ Edit Blog"
                  : "➕ Tambah Blog"}
              </h2>

              <p className="text-blue-100 mt-1 text-sm">
                Kelola artikel
                blog dengan
                tampilan modern
                dan profesional
              </p>
            </div>

            {/* BODY */}
            <div className="p-8 overflow-y-auto max-h-[85vh]">
              <form
                onSubmit={handleSubmit(
                  onSubmit
                )}
                className="space-y-8"
              >
                {/* ================= JUDUL ================= */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Judul Blog
                  </label>

                  <input
                    type="text"
                    {...register(
                      "judul"
                    )}
                    placeholder="Masukkan judul blog..."
                    className="w-full border border-gray-300 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* ================= DESKRIPSI ================= */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Deskripsi Blog
                  </label>

                  <textarea
                    rows={4}
                    {...register(
                      "deskripsi"
                    )}
                    placeholder="Masukkan deskripsi blog..."
                    className="w-full border border-gray-300 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* ================= KATEGORI ================= */}
                <div className="border rounded-2xl p-5 bg-gray-50">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Kategori
                        Blog
                      </h3>

                      <p className="text-sm text-gray-500">
                        Pilih atau
                        tambah kategori
                        baru
                      </p>
                    </div>
                  </div>

                  {/* SELECT */}
                  <div className="mb-5">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Pilih
                      Kategori
                    </label>

                    <select
                      {...register(
                        "kategori"
                      )}
                      className="w-full border border-gray-300 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                    >
                      <option value="">
                        -- Pilih
                        Kategori --
                      </option>

                      {categories.map(
                        (
                          category,
                          index
                        ) => (
                          <option
                            key={
                              index
                            }
                            value={
                              category
                            }
                          >
                            {
                              category
                            }
                          </option>
                        )
                      )}
                    </select>
                  </div>

                  {/* ADD CATEGORY */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        Tambah
                        Kategori Baru
                      </label>

                      <input
                        type="text"
                        value={
                          newCategory
                        }
                        onChange={(
                          e
                        ) =>
                          setNewCategory(
                            e.target
                              .value
                          )
                        }
                        placeholder="Contoh: Teknologi Medis"
                        className="w-full border border-gray-300 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>

                    <div className="flex items-end">
                      <button
                        type="button"
                        onClick={
                          handleAddCategory
                        }
                        className="w-full bg-green-600 hover:bg-green-700 text-white rounded-2xl py-3 font-medium"
                      >
                        +
                        Tambah
                      </button>
                    </div>
                  </div>

                  {/* CATEGORY LIST */}
                  <div className="flex flex-wrap gap-3 mt-5">
                    {categories.map(
                      (
                        category,
                        index
                      ) => (
                        <div
                          key={
                            index
                          }
                          className="flex items-center gap-2 bg-white border px-4 py-2 rounded-full"
                        >
                          <span className="text-sm font-medium">
                            {
                              category
                            }
                          </span>

                          <button
                            type="button"
                            onClick={() =>
                              handleDeleteCategory(
                                category
                              )
                            }
                            className="text-red-500 text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* ================= TAGS ================= */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Tags
                  </label>

                  <input
                    type="text"
                    {...register(
                      "tags"
                    )}
                    placeholder="contoh: lambung, sehat, gerd"
                    className="w-full border border-gray-300 rounded-2xl px-5 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                {/* ================= THUMBNAIL ================= */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Thumbnail
                    Blog
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    {...register(
                      "thumbnail"
                    )}
                    className="w-full border border-gray-300 rounded-2xl px-5 py-3"
                  />

                  {previewThumbnail && (
                    <img
                      src={
                        previewThumbnail
                      }
                      alt="Preview"
                      className="w-52 h-32 object-cover rounded-2xl border mt-4"
                    />
                  )}
                </div>

                {/* ================= GALLERY ================= */}
                <div className="border rounded-2xl p-5 bg-gray-50">
                  <div className="flex justify-between items-center mb-5">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        Gallery
                        Images
                      </h3>

                      <p className="text-sm text-gray-500">
                        Tambahkan
                        banyak gambar
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={
                        addGalleryInput
                      }
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm"
                    >
                      + Tambah
                      Foto
                    </button>
                  </div>

                  <div className="space-y-5">
                    {galleryInputs.map(
                      (
                        item,
                        index
                      ) => (
                        <div
                          key={
                            index
                          }
                          className="bg-white border rounded-2xl p-5"
                        >
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Label
                                Foto
                              </label>

                              <input
                                type="text"
                                value={
                                  item.label
                                }
                                onChange={(
                                  e
                                ) =>
                                  handleGalleryLabel(
                                    index,
                                    e.target
                                      .value
                                  )
                                }
                                className="w-full border border-gray-300 rounded-2xl px-5 py-3"
                              />
                            </div>

                            <div>
                              <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Upload
                                Foto
                              </label>

                              <input
                                type="file"
                                accept="image/*"
                                onChange={(
                                  e
                                ) =>
                                  handleGalleryFile(
                                    index,
                                    e.target
                                      .files
                                      ? e
                                          .target
                                          .files[0]
                                      : null
                                  )
                                }
                                className="w-full border border-gray-300 rounded-2xl px-5 py-3"
                              />
                            </div>
                          </div>

                          {item.preview && (
                            <div className="mt-5">
                              <img
                                src={
                                  item.preview
                                }
                                alt="Preview"
                                className="w-60 h-36 object-cover rounded-2xl border"
                              />
                            </div>
                          )}

                          {galleryInputs.length >
                            1 && (
                            <button
                              type="button"
                              onClick={() =>
                                removeGalleryInput(
                                  index
                                )
                              }
                              className="mt-4 text-red-500 text-sm font-medium"
                            >
                              Hapus
                            </button>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* ================= CKEDITOR ================= */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Konten Blog
                  </label>

                  <div
                    id="ckeditor"
                    className="border border-gray-300 rounded-2xl overflow-hidden min-h-[300px]"
                  />
                </div>

                {/* ================= BUTTON ================= */}
                <div className="flex justify-end gap-4 pt-4">
                  <button
                    type="button"
                    onClick={
                      handleCloseModal
                    }
                    className="px-6 py-3 rounded-2xl border border-gray-300 hover:bg-gray-100 transition"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 hover:bg-blue-700 transition text-white px-7 py-3 rounded-2xl font-semibold disabled:opacity-50"
                  >
                    {loading
                      ? "Loading..."
                      : editBlog
                      ? "Update Blog"
                      : "Simpan Blog"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}