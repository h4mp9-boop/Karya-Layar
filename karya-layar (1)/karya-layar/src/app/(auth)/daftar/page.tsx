import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { RegisterForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Daftar" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/akun";
  return (
    <AuthShell title="Buat akun" lead="Satu akun untuk membeli, mengunduh, dan mengelola semua template kamu.">
      <RegisterForm next={next} />
    </AuthShell>
  );
}
