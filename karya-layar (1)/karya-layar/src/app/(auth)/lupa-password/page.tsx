import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { ForgotForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Lupa kata sandi" };

export default function Page() {
  return (
    <AuthShell title="Atur ulang kata sandi" lead="Masukkan email akunmu. Kami kirim tautan untuk membuat kata sandi baru.">
      <ForgotForm />
    </AuthShell>
  );
}
