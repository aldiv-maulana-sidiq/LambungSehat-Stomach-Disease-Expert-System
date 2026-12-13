import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import BasicTableOne from "../../components/tables/BasicTables/BasicTableOne";
import { TableCell } from "../../components/ui/table";

/* ================= TYPE ================= */
type Admin = {
  _id: string;
  nama_lengkap: string;
  nama_panggilan: string;
  email: string;
  negara: string;
  nomor_telepon: string;
  foto?: string;
};

type FormDataType = {
  nama_lengkap: string;
  nama_panggilan: string;
  email: string;
  negara: string;
  nomor_telepon: string;
  password: string;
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
      "bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600",
  };

  return (
    <button type={type} onClick={onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}

export default function KelolaAkun() {
  const [dataAdmin, setDataAdmin] = useState<Admin[]>([]);
  const [editData, setEditData] = useState<Admin | null>(null);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [isAdd, setIsAdd] = useState<boolean>(false);
  const [showPassword, setShowPassword] = useState<boolean>(false);

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 5;

  const [formData, setFormData] = useState<FormDataType>({
    nama_lengkap: "",
    nama_panggilan: "",
    email: "",
    negara: "",
    nomor_telepon: "",
    password: "",
  });

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin/all-admin`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setDataAdmin(res.data);
    } catch (err) {
      console.error("Gagal mengambil data admin:", err);
      toast.error("Gagal mengambil data admin");
    }
  };

  const handleEdit = (item: Admin) => {
    setIsAdd(false);
    setEditData(item);
    setFormData({
      nama_lengkap: item.nama_lengkap,
      nama_panggilan: item.nama_panggilan,
      email: item.email,
      negara: item.negara,
      nomor_telepon: item.nomor_telepon,
      password: "",
    });
    setModalOpen(true);
  };

  const handleDelete = async (item: Admin) => {
    if (confirm(`Yakin ingin menghapus ${item.nama_lengkap}?`)) {
      try {
        const token = localStorage.getItem("token");
        await axios.delete(
          `${import.meta.env.VITE_API_URL}/admin/delete/${item._id}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setDataAdmin((prev) => prev.filter((admin) => admin._id !== item._id));
        toast.success("Admin berhasil dihapus");
      } catch (err) {
        console.error("Gagal menghapus admin:", err);
        toast.error("Gagal menghapus admin");
      }
    }
  };

  const handleAddAdmin = () => {
    setIsAdd(true);
    setFormData({
      nama_lengkap: "",
      nama_panggilan: "",
      email: "",
      negara: "",
      nomor_telepon: "",
      password: "",
    });
    setModalOpen(true);
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    try {
      if (isAdd) {
        await axios.post(
          `${import.meta.env.VITE_API_URL}/admin/register`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        toast.success("Admin berhasil ditambahkan");
      } else {
        await axios.put(
          `${import.meta.env.VITE_API_URL}/admin/updateprofileadmin/${editData?._id}`,
          formData,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        toast.success("Data admin berhasil diperbarui");
      }

      fetchAdmins();
      setModalOpen(false);
    } catch (err) {
      console.error("Gagal menyimpan data admin:", err);
      toast.error("Gagal menyimpan data admin");
    }
  };

  const headers = ["Nama", "User Name", "Email"];

  const renderRow = (item: Admin) => (
    <>
      <TableCell className="px-5 py-4 sm:px-6 text-start">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 overflow-hidden rounded-full">
            <img
              width={40}
              height={40}
              src={
                item.foto
                  ? `http://localhost:5000/uploads/admin/${item.foto}`
                  : "/images/user/user-18.jpg"
              }
              alt={item.nama_lengkap}
            />
          </div>
          <div>
            <span className="block font-medium text-gray-800 text-theme-sm dark:text-white/90">
              {item.nama_lengkap}
            </span>
          </div>
        </div>
      </TableCell>

      <TableCell className="px-5 py-4 text-start text-gray-600 text-theme-sm dark:text-gray-400">
        {item.nama_panggilan}
      </TableCell>

      <TableCell className="px-5 py-4 text-start text-gray-600 text-theme-sm dark:text-gray-400">
        {item.email}
      </TableCell>
    </>
  );

  const totalPages = Math.ceil(dataAdmin.length / itemsPerPage);

  const paginatedData = dataAdmin.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  return (
    <>
      <PageMeta
        title="Kelola Akun Admin"
        description="Halaman tabel kelola akun admin"
      />
      <PageBreadcrumb pageTitle="Kelola Akun Admin" />

      <div className="space-y-6">
        <div className="rounded-md border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-slate-800 shadow">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
              Tabel Kelola Akun
            </h2>
            <button
              onClick={handleAddAdmin}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
            >
              + Tambah Admin
            </button>
          </div>

          <BasicTableOne
            headers={headers}
            data={paginatedData}
            onEdit={handleEdit}
            onDelete={handleDelete}
            renderRow={renderRow}
          />
          <div className="flex justify-end gap-2 mt-4">
            <Button
              onClick={() => setCurrentPage((prev) => prev - 1)}
            >
              Prev
            </Button>

            <span className="px-2 py-1">
              Halaman {currentPage} dari {totalPages}
            </span>

            <Button
              onClick={() => setCurrentPage((prev) => prev + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/40 backdrop-blur-sm pt-5">
          <div className="flex min-h-screen items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl p-6 w-[90%] max-w-md shadow-lg">
              <h2 className="text-xl font-semibold mb-4">
                {isAdd ? "Tambah Admin" : "Edit Admin"}
              </h2>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                {[
                  "nama_lengkap",
                  "nama_panggilan",
                  "email",
                  "negara",
                  "nomor_telepon",
                ].map((field) => (
                  <div key={field}>
                    <label className="block mb-1 text-sm font-medium capitalize">
                      {field.replace("_", " ")}
                    </label>
                    <input
                      type="text"
                      name={field}
                      value={(formData as any)[field]}
                      onChange={handleFormChange}
                      className="w-full border px-3 py-2 rounded-md"
                      required
                    />
                  </div>
                ))}

                {isAdd && (
                  <div>
                    <label className="block mb-1 text-sm font-medium">
                      Password
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleFormChange}
                        className="w-full border px-3 py-2 rounded-md pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-2 flex items-center text-sm text-gray-600"
                      >
                        {showPassword ? "🙈" : "👁️"}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="bg-gray-300 px-4 py-2 rounded-md"
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="bg-blue-600 text-white px-4 py-2 rounded-md"
                  >
                    Simpan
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