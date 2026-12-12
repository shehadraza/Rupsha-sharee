
import AuthForm from "@/components/auth/auth-form";

export const metadata = {
  title: "Create Account | RUPSHA",
  description: "Create your RUPSHA customer account.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
