import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignUpForm from "../../components/auth/SignUpForm";

export default function SignUp() {
  return (
    <>
    {/* <!-- ===== Untuk Ganti Title pada tab ===== --> */}
      <PageMeta
        title="SignUp"
        description="SingUp"
      />
      <AuthLayout>
        <SignUpForm />
      </AuthLayout>
    </>
  );
}
