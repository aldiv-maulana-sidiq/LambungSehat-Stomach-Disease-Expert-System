import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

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

/* ================= TYPES ================= */
interface GejalaItem {
  _id: string;
  kode_gejala: string;
  nama_gejala: string;
}

interface PenyakitItem {
  _id: string;
  nama_penyakit: string;
  gejala: (string | GejalaItem)[];
}

export default function KelolaBasisPakar() {
  const [dataPakar, setDataPakar] = useState<PenyakitItem[]>([]);
  const [dataGejala, setDataGejala] = useState<GejalaItem[]>([]);

  const [openModal, setOpenModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<PenyakitItem | null>(null);
  const [selectedGejala, setSelectedGejala] = useState<string[]>([]);

  // PAGINATION
  const [itemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = dataPakar.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(dataPakar.length / itemsPerPage);

  const getAuthHeader = () => {
    const token = localStorage.getItem("token");
    return { headers: { Authorization: `Bearer ${token}` } };
  };

  // ================= GET =================
  const fetchData = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/penyakit/get-all`
      );
      setDataPakar(res.data);
    } catch {
      toast.error("Gagal ambil data penyakit");
    }
  };

  const fetchGejala = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/gejala/getallgejala`
      );
      setDataGejala(res.data);
    } catch {
      toast.error("Gagal ambil data gejala");
    }
  };

  useEffect(() => {
    fetchData();
    fetchGejala();
  }, []);

  // ================= EDIT =================
  const handleEdit = (item: PenyakitItem) => {
    setSelectedItem(item);

    const gejalaIds = Array.isArray(item.gejala)
      ? item.gejala.map((g) => (typeof g === "object" ? g._id : g))
      : [];

    setSelectedGejala(gejalaIds);
    setOpenModal(true);
  };

  const toggleGejala = (id: string) => {
    setSelectedGejala((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const handleSave = async () => {
    if (!selectedItem) return;

    try {
      await axios.put(
        `${import.meta.env.VITE_API_URL}/penyakit/editrelasi/${selectedItem._id}`,
        { gejalaIds: selectedGejala },
        getAuthHeader()
      );

      toast.success("Relasi berhasil diupdate");
      setOpenModal(false);
      fetchData();
    } catch {
      toast.error("Gagal update relasi");
    }
  };

  // ================= DELETE =================
  const handleDelete = async (item: PenyakitItem) => {
    if (confirm(`Hapus relasi ${item.nama_penyakit}?`)) {
      try {
        await axios.delete(
          `${import.meta.env.VITE_API_URL}/penyakit/hapusrelasi/${item._id}`,
          getAuthHeader()
        );

        toast.success("Relasi dihapus");
        fetchData();
      } catch {
        toast.error("Gagal hapus relasi");
      }
    }
  };

  // ================= HELPER =================
  const getNamaGejala = (kode: string) => {
    const g = dataGejala.find((item) => item.kode_gejala === kode);
    return g ? g.nama_gejala : kode;
  };

  // ================= TABLE =================
  const headers = ["No", "Nama Penyakit", "Gejala"];

  const renderRow = (item: PenyakitItem, index: number) => (
    <>
      <TableCell className="text-center w-[60px] text-gray-800 dark:text-gray-200">
        {startIndex + index + 1}
      </TableCell>

      <TableCell className="text-gray-800 dark:text-gray-200">
        {item.nama_penyakit}
      </TableCell>

      <TableCell className="text-gray-800 dark:text-gray-200">
        {Array.isArray(item.gejala) && item.gejala.length > 0 ? (
          <ol className="list-decimal ml-4">
            {item.gejala.map((g, i) => {
              const nama =
                typeof g === "object"
                  ? g.nama_gejala || g.kode_gejala
                  : getNamaGejala(g);

              return <li key={i}>{nama}</li>;
            })}
          </ol>
        ) : (
          "-"
        )}
      </TableCell>
    </>
  );

  return (
    <>
      <PageMeta title="Kelola Basis Pakar" 
      description="Halama Kelola Basis Pakar"/>
      <PageBreadcrumb pageTitle="Kelola Basis Pakar" />

      <ComponentCard title="Tabel Basis Pakar">
        <BasicTableOne
          headers={headers}
          data={currentData}
          onEdit={handleEdit}
          onDelete={handleDelete}
          renderRow={renderRow}
        />

        {/* PAGINATION */}
        <div className="flex justify-end gap-2 mt-4 text-gray-800 dark:text-gray-200">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="px-3 py-1 rounded bg-gray-300 dark:bg-slate-700 dark:text-gray-200 disabled:opacity-50"
          >
            Prev
          </button>

          <span className="px-2">
            {currentPage} / {totalPages}
          </span>

          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="px-3 py-1 rounded bg-gray-300 dark:bg-slate-700 dark:text-gray-200 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </ComponentCard>

      {/* ================= MODAL ================= */}
      {openModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-100 rounded-xl p-6 w-[90%] max-w-md shadow-lg border border-gray-200 dark:border-gray-700">

            <h2 className="text-xl font-bold mb-4 text-gray-800 dark:text-white">
              Edit Relasi Gejala
            </h2>

            {/* NAMA PENYAKIT */}
            <div className="mb-4 p-3 border rounded bg-gray-100 dark:bg-slate-800">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Nama Penyakit
              </p>
              <p className="font-semibold text-lg">
                {selectedItem?.nama_penyakit}
              </p>
            </div>

            {/* LIST GEJALA */}
            <div className="max-h-[300px] overflow-auto border p-3 rounded space-y-2 bg-gray-50 dark:bg-slate-800">
              {dataGejala.map((g) => (
                <label
                  key={g._id}
                  className="flex items-center gap-2 text-gray-800 dark:text-gray-200"
                >
                  <input
                    type="checkbox"
                    checked={selectedGejala.includes(g._id)}
                    onChange={() => toggleGejala(g._id)}
                    className="accent-blue-600 dark:accent-blue-500"
                  />
                  {g.nama_gejala}
                </label>
              ))}
            </div>

            {/* BUTTON */}
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="secondary" onClick={() => setOpenModal(false)}>
                Batal
              </Button>

              <Button onClick={handleSave}>Update</Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}