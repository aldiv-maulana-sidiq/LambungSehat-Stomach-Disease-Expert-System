import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import LupaAkun from "../../components/auth/LupaAkun";

export default function SignIn() {
  return (
    <>
    {/* <!-- ===== Untuk Ganti Title pada tab ===== --> */}
      <PageMeta
        title="Lupa Katasandi"
        description="Lupa Katasandi"
      />
      <AuthLayout>
        <LupaAkun />
      </AuthLayout>
    </>
  );
}
