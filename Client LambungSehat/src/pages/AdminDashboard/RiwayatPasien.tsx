import { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

/* ================= TYPE ================= */
type RiwayatItem = {
  _id: string;
  user_id?: {
    nama_lengkap?: string;
  };
  diagnosa?: {
    hasil: number;
    id_penyakit?: {
      nama_penyakit?: string;
    };
  }[];
  createdAt: string;
};

/* ================= BUTTON ================= */
type ButtonProps = {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary";
};

function Button({
  children,
  onClick,
  type = "button",
  variant = "primary",
}: ButtonProps) {
  const base = "px-4 py-2 rounded-lg font-medium transition";

  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600",
    secondary:
      "bg-red-500 text-white hover:bg-red-600 dark:bg-red-600 dark:hover:bg-red-700",
  };

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export default function RiwayatUser() {
  const [data, setData] = useState<RiwayatItem[]>([]);
  const [loading, setLoading] = useState(false);

  const [itemsPerPage, setItemsPerPage] = useState<number>(5);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentData = data.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(data.length / itemsPerPage);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/konsultasi/get_All_riwayat_konsultasi`
      );
      setData(res.data.data || []);
    } catch (err: any) {
      console.error(err);
      if (err?.response?.status === 404) {
        setData([]);
      } else {
        toast.error(err?.response?.data?.msg || "Gagal ambil data");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (item: RiwayatItem) => {
    if (!item?._id) {
      toast.error("ID tidak ditemukan");
      return;
    }

    if (!window.confirm("Apakah Anda yakin ingin menghapus riwayat ini?"))
      return;

    try {
      await axios.delete(
        `${import.meta.env.VITE_API_URL}/konsultasi/hapus_riwayat/${item._id}`
      );
      toast.success("Riwayat berhasil dihapus");
      fetchData();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.response?.data?.msg || "Gagal menghapus riwayat");
    }
  };

  const getTopDiagnosa = (diagnosa?: RiwayatItem["diagnosa"]) => {
    if (!diagnosa || diagnosa.length === 0) return null;
    return diagnosa.reduce((max, item) =>
      item.hasil > max.hasil ? item : max
    );
  };

  const formatDate = (date: string): string => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const headers = ["No", "Nama", "Penyakit", "Persentase", "Tanggal", "Aksi"];

  const renderRow = (item: RiwayatItem, index: number) => {
    const top = getTopDiagnosa(item.diagnosa);

    return (
      <>
        <TableCell className="text-center w-[60px] text-gray-800 dark:text-gray-200">
          {startIndex + index + 1}
        </TableCell>

        <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-200">
          {item.user_id?.nama_lengkap || "-"}
        </TableCell>

        <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-200">
          {top?.id_penyakit?.nama_penyakit || "-"}
        </TableCell>

        <TableCell className="px-5 py-4 text-blue-600 dark:text-blue-400 font-semibold">
          {top ? `${top.hasil}%` : "-"}
        </TableCell>

        <TableCell className="px-5 py-4 text-gray-700 dark:text-gray-300">
          {formatDate(item.createdAt)}
        </TableCell>

        <TableCell className="px-5 py-4">
          <Button variant="secondary" onClick={() => handleDelete(item)}>
            Hapus
          </Button>
        </TableCell>
      </>
    );
  };

  return (
    <>
      <PageMeta title="Riwayat Pasien" description="Halaman riwayat pasien pengguna" />
      <PageBreadcrumb pageTitle="Riwayat Pasien" />

      <ComponentCard
        title="Riwayat Diagnosa Pasien"
        className="bg-white dark:bg-slate-900 text-gray-800 dark:text-gray-100"
      >
        <div className="flex justify-between items-center mb-4">
          <div className="text-sm text-gray-600 dark:text-gray-300">
            Total Data: {data.length}
          </div>

          <select
            value={itemsPerPage}
            onChange={(e) => {
              setItemsPerPage(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="border px-2 py-1 rounded bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-800 dark:text-white"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
          </select>
        </div>

        {loading ? (
          <p className="text-center py-6 text-gray-500 dark:text-gray-400">
            Loading...
          </p>
        ) : data.length === 0 ? (
          <p className="text-center py-6 text-gray-500 dark:text-gray-400">
            Belum ada riwayat konsultasi
          </p>
        ) : (
          <>
            <BasicTableOne
              headers={headers}
              data={currentData}
              renderRow={renderRow}
            />

            {data.length > itemsPerPage && (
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
          </>
        )}
      </ComponentCard>
    </>
  );
}