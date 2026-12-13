import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import ComponentCard from "../../components/common/ComponentCard";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

/* ================== TYPE ================== */
type User = {
  nama_lengkap: string;
};

type Penyakit = {
  nama_penyakit: string;
};

type Diagnosa = {
  id_penyakit: Penyakit;
  hasil: number;
};

type Riwayat = {
  _id: string;
  user_id: User;
  diagnosa: Diagnosa[];
  createdAt: string;
};

type JwtPayload = {
  id: string;
};

export default function RiwayatUser() {
  const [data, setData] = useState<Riwayat[]>([]);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      if (!token) {
        toast.error("User belum login");
        return;
      }

      const decoded = jwtDecode<JwtPayload>(token);
      const userId = decoded.id;

      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/konsultasi/get_All_hasil_konsultasi/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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

  /* ================== ACTION ================== */
  const handleView = (item: Riwayat) => {
    if (!item?._id) {
      toast.error("ID tidak ditemukan");
      return;
    }

    navigate(`/user/riwayat/${item._id}`);
  };

  /* ================== HELPER ================== */
  const getTopDiagnosa = (diagnosa: Diagnosa[]) => {
    if (!diagnosa || diagnosa.length === 0) return null;

    return diagnosa.reduce((max, item) =>
      item.hasil > max.hasil ? item : max
    );
  };

  const formatDate = (date: string) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <>
      <PageMeta
        title="Riwayat Pasien"
        description="Halaman riwayat pasien pengguna"
      />
      <PageBreadcrumb pageTitle="Riwayat Pasien" />

      <ComponentCard title="Riwayat Diagnosa Pasien">
        {loading ? (
          <p className="text-center py-6 text-gray-500 dark:text-gray-400">
            Loading...
          </p>
        ) : data.length === 0 ? (
          <p className="text-center py-6 text-gray-500 dark:text-gray-400">
            Belum ada riwayat konsultasi
          </p>
        ) : (
          <BasicTableOne
            headers={[
              "No",
              "Nama",
              "Penyakit",
              "Persentase",
              "Tanggal",
              "Aksi",
            ]}
            data={data}
            renderRow={(item: Riwayat, index: number) => {
              const top = getTopDiagnosa(item.diagnosa);

              return (
                <>
                  <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-200">
                    {index + 1}
                  </TableCell>

                  <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-200">
                    {item.user_id?.nama_lengkap || "-"}
                  </TableCell>

                  <TableCell className="px-5 py-4 text-gray-800 dark:text-gray-200">
                    {top?.id_penyakit?.nama_penyakit || "-"}
                  </TableCell>

                  <TableCell className="px-5 py-4 text-blue-600 dark:text-blue-400 font-semibold">
                    {top ? `${top.hasil.toFixed(2)}%` : "-"}
                  </TableCell>

                  <TableCell className="px-5 py-4 text-gray-700 dark:text-gray-300">
                    {formatDate(item.createdAt)}
                  </TableCell>

                  <TableCell className="px-5 py-4">
                    <button
                      onClick={() => handleView(item)}
                      className="text-green-600 dark:text-green-400 hover:underline"
                    >
                      View
                    </button>
                  </TableCell>
                </>
              );
            }}
          />
        )}
      </ComponentCard>
    </>
  );
}