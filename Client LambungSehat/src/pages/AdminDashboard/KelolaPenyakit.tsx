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
interface Penyakit {
  _id: string;
  nama_penyakit: string;
  deskripsi: string;
  konten?: string;
  pencegahan?: string;
  pengobatan?: string;
  foto?: string;
}

interface FormInput {
  nama_penyakit: string;
  deskripsi: string;
  foto?: FileList;
}

/* supaya window.ClassicEditor dikenali */
declare global {
  interface Window {
    ClassicEditor: any;
  }
}

export default function KelolaPenyakit() {
  const [penyakitList, setPenyakitList] = useState<Penyakit[]>([]);
  const [editPenyakit, setEditPenyakit] = useState<Penyakit | null>(null);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const [previewFoto, setPreviewFoto] = useState<string | null>(null);

  const editorRef = useRef<any>(null);
  const pencegahanEditorRef = useRef<any>(null);
  const pengobatanEditorRef = useRef<any>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors }, // tetap ada (biar tidak mengurangi kode)
  } = useForm<FormInput>();

  /* supaya errors tidak dianggap unused */
  console.log(errors);

  const token = localStorage.getItem("token");

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = penyakitList.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(penyakitList.length / itemsPerPage);

  const fetchPenyakit = async () => {
    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/penyakit/get-all`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setPenyakitList(res.data);
    } catch {
      toast.error("Gagal ambil data");
    }
  };

  useEffect(() => {
    fetchPenyakit();
  }, []);

  const destroyEditors = () => {
    editorRef.current?.destroy?.();
    pencegahanEditorRef.current?.destroy?.();
    pengobatanEditorRef.current?.destroy?.();
  };

  const initEditor = (data: Partial<Penyakit> = {}) => {
    destroyEditors();

    if (window.ClassicEditor) {
      window.ClassicEditor.create(document.getElementById("ckeditor")).then(
        (editor: any) => {
          editor.setData(data.konten || "");
          editorRef.current = editor;
        }
      );

      window.ClassicEditor.create(
        document.getElementById("ckeditor-pencegahan")
      ).then((editor: any) => {
        editor.setData(data.pencegahan || "");
        pencegahanEditorRef.current = editor;
      });

      window.ClassicEditor.create(
        document.getElementById("ckeditor-pengobatan")
      ).then((editor: any) => {
        editor.setData(data.pengobatan || "");
        pengobatanEditorRef.current = editor;
      });
    }
  };

  const handleOpenModal = () => {
    reset();
    setEditPenyakit(null);
    setPreviewFoto(null);
    setOpenModal(true);
    setTimeout(() => initEditor(), 0);
  };

  const handleEdit = (item: Penyakit) => {
    setEditPenyakit(item);
    setValue("nama_penyakit", item.nama_penyakit);
    setValue("deskripsi", item.deskripsi);

    setPreviewFoto(
      item.foto
        ? `http://localhost:5000/uploads/penyakit/${item.foto}`
        : null
    );

    setOpenModal(true);
    setTimeout(() => initEditor(item), 0);
  };

  const handleDelete = async (item: Penyakit) => {
    if (!confirm("Yakin hapus data?")) return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/penyakit/hapuspenyakit/${item._id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Berhasil dihapus");
      fetchPenyakit();
    } catch {
      toast.error("Gagal hapus");
    }
  };

  const onSubmit = async (data: FormInput) => {
    const formData = new FormData();

    formData.append("nama_penyakit", data.nama_penyakit);
    formData.append("deskripsi", data.deskripsi);
    formData.append("konten", editorRef.current?.getData?.() || "");
    formData.append("pencegahan", pencegahanEditorRef.current?.getData?.() || "");
    formData.append("pengobatan", pengobatanEditorRef.current?.getData?.() || "");

    if (data.foto && data.foto[0]) {
      formData.append("foto", data.foto[0]);
    }

    try {
      setLoading(true);

      if (editPenyakit) {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/penyakit/${editPenyakit._id}`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Update berhasil");
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/penyakit/add-penyakit`,
          formData,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        toast.success("Tambah berhasil");
      }

      setOpenModal(false);
      fetchPenyakit();
    } catch {
      toast.error("Gagal simpan");
    } finally {
      setLoading(false);
    }
  };

  const headers = ["No", "Foto", "Nama", "Deskripsi"];

  const renderRow = (item: Penyakit, index: number) => (
    <>
      <TableCell className="text-center w-[60px] text-gray-900 dark:text-gray-200">
        {startIndex + index + 1}
      </TableCell>

      <TableCell>
        <img
          src={
            item.foto
              ? `http://localhost:5000/uploads/penyakit/${item.foto}`
              : "/images/no-image.jpg"
          }
          className="w-14 h-14 object-cover rounded"
        />
      </TableCell>

      <TableCell className="text-gray-900 dark:text-gray-200">
        {item.nama_penyakit}
      </TableCell>

      <TableCell className="text-gray-700 dark:text-gray-300">
        {item.deskripsi?.slice(0, 80)}...
      </TableCell>
    </>
  );

  return (
    <>
      <PageMeta 
      title="Kelola Penyakit" 
      description="Halaman tabel kelola Penyakit"
      />
      <PageBreadcrumb pageTitle="Kelola Penyakit" />

      <ComponentCard
        title="Data Penyakit"
        className="bg-white dark:bg-slate-900 text-gray-900 dark:text-gray-100"
        action={
          <button
            onClick={handleOpenModal}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
          >
            + Tambah
          </button>
        }
      >
        <div className="flex justify-between mb-4">
          <span>Total: {penyakitList.length}</span>

          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded bg-white dark:bg-slate-800 text-gray-900 dark:text-white"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <div className="rounded-lg overflow-hidden border dark:border-slate-700">
          <div className="bg-white dark:bg-black">
            <BasicTableOne
              headers={headers}
              data={currentData}
              onEdit={handleEdit}
              onDelete={handleDelete}
              renderRow={renderRow}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-1 bg-gray-200 dark:bg-slate-700 text-black dark:text-white rounded"
          >
            Prev
          </button>

          <span>
            {currentPage} / {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 bg-gray-200 dark:bg-slate-700 text-black dark:text-white rounded"
          >
            Next
          </button>
        </div>
      </ComponentCard>

      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 text-gray-900 dark:text-white p-6 rounded-xl w-[95%] max-w-2xl max-h-[90vh] overflow-y-auto">

            <h2 className="text-lg font-bold mb-4">
              {editPenyakit ? "Edit" : "Tambah"} Penyakit
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

              <div>
                <label className="block text-sm font-medium mb-1">
                  Nama Penyakit
                </label>
                <input
                  {...register("nama_penyakit", { required: true })}
                  className="w-full p-2 border rounded bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Deskripsi
                </label>
                <textarea
                  {...register("deskripsi", { required: true })}
                  className="w-full p-2 border rounded bg-white dark:bg-slate-800"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Pencegahan
                </label>
                <div id="ckeditor-pencegahan" className="bg-white text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Pengobatan
                </label>
                <div id="ckeditor-pengobatan" className="bg-white text-black" />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Konten
                </label>
                <div id="ckeditor" className="bg-white text-black" />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium">
                  Upload Foto
                </label>

                <input
                  type="file"
                  {...register("foto")}
                  className="w-full text-sm border rounded p-2 cursor-pointer
                  file:mr-3 file:py-1 file:px-3 file:rounded file:border-0
                  file:bg-blue-600 file:text-white hover:file:bg-blue-700"
                  onChange={(e) => {
                    const files = e.target.files;
                    if (files && files[0]) {
                      setPreviewFoto(URL.createObjectURL(files[0]));
                    }
                  }}
                />

                {previewFoto && (
                  <img
                    src={previewFoto}
                    className="w-28 h-28 object-cover rounded-lg border shadow-sm"
                  />
                )}
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOpenModal(false)}
                  className="px-4 py-2 bg-gray-400 text-white rounded"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded"
                >
                  {loading
                    ? "Loading..."
                    : editPenyakit
                    ? "Update"
                    : "Tambah"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}