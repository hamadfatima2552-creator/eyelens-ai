import Link from "next/link";
import type { Metadata } from "next";
import { AuthFormPreview } from "@/components/auth/auth-form-preview";

export const metadata: Metadata = { title: "Log in – EyeLens AI" };

export default function LoginPage() {
  return (
    <AuthFormPreview
      title="Welcome back"
      description="Log in to view your analyses."
      submitLabel="Log in"
      fields={[
        { id: "email", label: "Email", type: "email", autoComplete: "email" },
        { id: "password", label: "Password", type: "password", autoComplete: "current-password" },
      ]}
      footer={<span>No account? <Link href="/register" className="font-medium text-teal-dark underline">Register</Link></span>}
    />
  );
}
