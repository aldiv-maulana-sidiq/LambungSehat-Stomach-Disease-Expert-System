import { useState, useEffect } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

/* ================= TYPES ================= */
interface GejalaItem {
  _id: string;
  nama_gejala: string;
}

interface FormData {
  nama_gejala: string;
}

/* ================= BUTTON ================= */
function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "primary" | "secondary";
}) {
  const base = "px-4 py-2 rounded-lg font-medium transition";

  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600",
    secondary:
      "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600",
  };

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export default function KelolaGejala() {
  const [gejalaList, setGejalaList] = useState<GejalaItem[]>([]);
  const [openModal, setOpenModal] = useState(false);
  const [editGejala, setEditGejala] = useState<GejalaItem | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
  } = useForm<FormData>();

  // 🔥 LIMIT DATA
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = gejalaList.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(gejalaList.length / itemsPerPage);

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  useEffect(() => {
    fetchGejala();
  }, []);

  const fetchGejala = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/gejala/getallgejala`
      );
      setGejalaList(res.data);
    } catch {
      toast.error("Gagal mengambil data");
    }
  };

  const onSubmit = async (data: FormData) => {
    try {
      if (editGejala) {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/gejala/updategejala/${editGejala._id}`,
          data,
          getAuthHeader()
        );
        toast.success("Berhasil update");
      } else {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/gejala/tambah`,
          data,
          getAuthHeader()
        );
        toast.success("Berhasil tambah");
      }

      fetchGejala();
      reset();
      setEditGejala(null);
      setOpenModal(false);
    } catch {
      toast.error("Gagal menyimpan");
    }
  };

  const handleEdit = (item: GejalaItem) => {
    setEditGejala(item);
    setValue("nama_gejala", item.nama_gejala);
    setOpenModal(true);
  };

  const handleDelete = async (item: GejalaItem) => {
    if (confirm(`Hapus ${item.nama_gejala}?`)) {
      try {
        await axios.delete(
          `${import.meta.env.VITE_API_URL}/gejala/delete/${item._id}`,
          getAuthHeader()
        );
        fetchGejala();
        toast.success("Berhasil dihapus");
      } catch {
        toast.error("Gagal hapus");
      }
    }
  };

  const headers = ["No", "Nama Gejala"];

  const renderRow = (item: GejalaItem, index: number) => (
    <>
      <TableCell className="text-center w-[60px] text-gray-800 dark:text-gray-200">
        {startIndex + index + 1}
      </TableCell>

      <TableCell className="max-w-[500px] break-words text-gray-800 dark:text-gray-200">
        {item.nama_gejala}
      </TableCell>
    </>
  );

  return (
    <>
      <PageMeta title="Kelola Gejala" description="Halaman Kelola Gejala" />
      <PageBreadcrumb pageTitle="Kelola Gejala" />

      <ComponentCard
        title="Data Gejala"
        className="bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-100"
        action={
          <button
            onClick={() => {
              reset();
              setEditGejala(null);
              setOpenModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md dark:bg-blue-500 dark:hover:bg-blue-600"
          >
            + Tambah
          </button>
        }
      >
        {/* LIMIT DATA */}
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Total Data: {gejalaList.length}
          </div>

          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded 
            bg-white dark:bg-slate-800 
            border-gray-300 dark:border-slate-700 
            text-gray-800 dark:text-white"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        <BasicTableOne
          headers={headers}
          data={currentData}
          onEdit={handleEdit}
          onDelete={handleDelete}
          renderRow={renderRow}
        />

        {/* PAGINATION */}
        {gejalaList.length > itemsPerPage && (
          <div className="flex justify-end gap-2 mt-4 items-center text-gray-700 dark:text-gray-300">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Prev
            </button>

            <span>
              {currentPage} / {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="px-3 py-1 rounded bg-gray-200 hover:bg-gray-300 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Next
            </button>
          </div>
        )}
      </ComponentCard>

      {/* MODAL */}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-100 rounded-xl p-6 w-[90%] max-w-md shadow-lg">
            <h2 className="text-xl font-bold mb-4">
              {editGejala ? "Edit" : "Tambah"} Gejala
            </h2>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <input
                type="text"
                {...register("nama_gejala", { required: true })}
                className="w-full p-2 border rounded 
                bg-white dark:bg-slate-800 
                border-gray-300 dark:border-slate-700 
                text-gray-800 dark:text-white"
              />

              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={() => setOpenModal(false)}>
                  Batal
                </Button>

                <Button type="submit">
                  {editGejala ? "Update" : "Tambah"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}