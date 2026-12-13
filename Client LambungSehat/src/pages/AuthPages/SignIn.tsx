import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthPageLayout";
import SignInForm from "../../components/auth/SignInForm";

export default function SignIn() {
  return (
    <>
    {/* <!-- ===== Untuk Ganti Title pada tab ===== --> */}
      <PageMeta
        title="Sign In"
        description="Sign UP"
      />
      <AuthLayout>
        <SignInForm />
      </AuthLayout>
    </>
  );
}
