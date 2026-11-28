import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Akun saya" };

export default async function Page() {
  const { user, profile } = await requireUser();
  const supabase = await createClient();
  const [{ count: paid }, { count: all }] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "paid"),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id),
  ]);
  return (
    <>
      <h1 className="h1">Halo, {profile.full_name || "pelanggan"}</h1>
      <dl className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="box p-5"><dt className="text-sm text-mute">Produk dimiliki</dt><dd className="font-heading text-3xl">{paid ?? 0}</dd></div>
        <div className="box p-5"><dt className="text-sm text-mute">Total pesanan</dt><dd className="font-heading text-3xl">{all ?? 0}</dd></div>
        <div className="box p-5"><dt className="text-sm text-mute">Email</dt><dd className="break-all">{user.email}</dd></div>
      </dl>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/akun/produk" className="btn-accent">Unduh produk saya</Link>
        <Link href="/produk" className="btn-line">Jelajahi produk</Link>
      </div>
      {profile.role === "admin" && (
        <p className="mt-8 text-sm text-mute">Kamu masuk sebagai admin. <Link href="/admin" className="text-fg underline">Buka dashboard admin</Link></p>
      )}
    </>
  );
}
