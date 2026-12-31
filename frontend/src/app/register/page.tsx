import AuthForm from "@/components/authform";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sign up" };

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
