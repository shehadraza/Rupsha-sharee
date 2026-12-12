
import AuthForm from "@/components/auth/auth-form";

export const metadata = {
  title: "Customer Login | RUPSHA",
  description: "Sign in to your RUPSHA customer account.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
