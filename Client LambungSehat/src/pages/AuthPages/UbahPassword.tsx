import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import GantiPassword from "../../components/auth/GantiPassword";

export default function SignIn() {
  return (
    <>
    {/* <!-- ===== Untuk Ganti Title pada tab ===== --> */}
      <PageMeta
        title="Perubahan Katasandi"
        description="Perubahan Katasandi"
      />
      <AuthLayout>
        <GantiPassword />
      </AuthLayout>
    </>
  );
}
