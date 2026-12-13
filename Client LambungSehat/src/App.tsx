import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ScrollToTop } from "./components/common/ScrollToTop";
import ProtectedRoute from "./auth/ProtectedRoute";

// Layouts
import AdminAppLayout from "./layout/adminlayout/AppLayout";
import UserAppLayout from "./layout/userlayout/AppLayout";

// Auth Pages
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import MasukanAkun from "./pages/AuthPages/MasukanAku";
import MasukanToken from "./pages/AuthPages/MasukanToken";
import UbahPassword from "./pages/AuthPages/UbahPassword";
import LihatpenyakitHomeUtama from "./pages/TampilanUtama/LihatPenyakithomeutama";

// Admin Pages
import AdminProfiles from "./pages/AdminDashboard/UserProfiles";
import Calendar from "./pages/Calendar";
import Blank from "./pages/Blank";
import FormElements from "./pages/Forms/FormElements";
import RiwayatPasien from "./pages/AdminDashboard/RiwayatPasien";
import KelolaAkun from "./pages/AdminDashboard/KelolaAkun";
import KelolaGejala from "./pages/AdminDashboard/KelolaGejala";
import KelolaBasisPakar from "./pages/AdminDashboard/KelolaBasisPakar";
import KelolaPenyakit from "./pages/AdminDashboard/KelolaPenyakit";
import KelolaBlog from "./pages/AdminDashboard/KelolaBlog";
import HomeAdmin from "./pages/Dashboard/HomeAdmin";
import HomeUtama from "./pages/TampilanUtama/HomeUtama";

// User Pages
import UserProfiles from "./pages/UserDashboard/UserProfiles";
import RiwayatUser from "./pages/UserDashboard/RiwayatPasien";
import Diagnosis from "./pages/UserDashboard/Konsultasi";
import DiagnosisBaru from "./pages/UserDashboard/HasilDiagnosiUser";
import HomeUser from "./pages/Dashboard/HomeUser";
import Lihatpenyakit from "./pages/UserDashboard/LihatPenyakit";
import Lihatdetailriwayat from "./pages/UserDashboard/Lihatdetailriwayat";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import RouteLoader from "./components/common/RouteLoader";

export default function App() {
  return (
    <Router>
              <ToastContainer
          position="top-center"
          autoClose={1000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="light"
        />
      <ScrollToTop />
      <RouteLoader/>
      <Routes>
        {/* Auth Routes */}
        <Route path="/" element={<HomeUtama />} />
        <Route path="/signin" element={<SignIn />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/masukan_akun" element={<MasukanAkun/>} />
        <Route path="/verifikasi_token" element={<MasukanToken />} />
        <Route path="/perubahan_katasandi" element={<UbahPassword />} />
        <Route path="lihat_penyakit_homeutama/:id" element={<LihatpenyakitHomeUtama />} />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AdminAppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<HomeAdmin />} />
          <Route path="profile_admin" element={<AdminProfiles />} />
          <Route path="calendar_admin" element={<Calendar />} />
          <Route path="blank" element={<Blank />} />
          <Route path="form-elements_admin" element={<FormElements />} />
          <Route path="riwayat_Pasien_admin" element={<RiwayatPasien />} />
          <Route path="Kelola_Akun_admin" element={<KelolaAkun />} />
          <Route path="kelola_basis_pakar_admin" element={<KelolaBasisPakar />} />
          <Route path="kelola_gejala_admin" element={<KelolaGejala />} />
          <Route path="kelola_penyakit_admin" element={<KelolaPenyakit />} />
          <Route path="kelola_blog" element={<KelolaBlog />} />
        </Route>

        {/* User Routes */}
        <Route
          path="/user"
          element={
            <ProtectedRoute role="pasien">
              <UserAppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="home" replace />} />
          <Route path="home" element={<HomeUser />} />
          <Route path="profile_user" element={<UserProfiles />} />
          <Route path="konsultasi_lambung" element={<Diagnosis />} />
          <Route path="riwayat_pasien" element={<RiwayatUser />} />
          <Route path="hasil-diagnosa" element={<DiagnosisBaru />} />
          <Route path="lihat_penyakit/:id" element={<Lihatpenyakit />} />
          <Route path="riwayat/:id" element={<Lihatdetailriwayat />} />
        </Route>

        {/* Catch All */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
