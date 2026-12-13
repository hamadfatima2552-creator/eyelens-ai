import Link from "next/link";
import type { Metadata } from "next";
import { AuthFormPreview } from "@/components/auth/auth-form-preview";

export const metadata: Metadata = { title: "Register – EyeLens AI" };

export default function RegisterPage() {
  return (
    <AuthFormPreview
      title="Create your account"
      description="Use a name or nickname, not patient information."
      submitLabel="Create account"
      fields={[
        { id: "name", label: "Display name", type: "text", autoComplete: "nickname" },
        { id: "email", label: "Email", type: "email", autoComplete: "email" },
        { id: "password", label: "Password", type: "password", autoComplete: "new-password" },
        { id: "confirm", label: "Confirm password", type: "password", autoComplete: "new-password" },
      ]}
      footer={<span>Already registered? <Link href="/login" className="font-medium text-teal-dark underline">Log in</Link></span>}
    />
  );
}
