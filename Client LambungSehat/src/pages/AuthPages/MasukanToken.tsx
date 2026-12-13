import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import KonfirmasiToken from "../../components/auth/KonfirmasiToken";

export default function SignIn() {
  return (
    <>
    {/* <!-- ===== Untuk Ganti Title pada tab ===== --> */}
      <PageMeta
        title="Konfirmasi Tokern"
        description="Konfirmasi"
      />
      <AuthLayout>
        <KonfirmasiToken />
      </AuthLayout>
    </>
  );
}
