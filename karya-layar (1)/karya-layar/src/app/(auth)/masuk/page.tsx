import type { Metadata } from "next";
import AuthShell from "@/components/AuthShell";
import { LoginForm } from "@/components/AuthForm";

export const metadata: Metadata = { title: "Masuk" };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && sp.next.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/akun";
  return (
    <AuthShell title="Masuk" lead="Akses template yang sudah kamu beli dan riwayat pesanan.">
      {sp.error === "link" && <p className="mb-5 border border-red-500/50 p-3 text-sm text-red-400">Tautan sudah kedaluwarsa. Minta tautan baru.</p>}
      <LoginForm next={next} />
    </AuthShell>
  );
}
