import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { idr, dateId } from "@/lib/format";
import type { Profile } from "@/lib/types";

export const metadata: Metadata = { title: "Pelanggan" };
export const revalidate = 0;

export default async function Page() {
  const supabase = await createClient();
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    supabase.from("profiles").select("*").eq("role", "customer").order("created_at", { ascending: false }).limit(500),
    supabase.from("orders").select("user_id,total,status").limit(10000),
  ]);
  const stats = new Map<string, { orders: number; spent: number }>();
  for (const o of orders ?? []) {
    const s = stats.get(o.user_id) ?? { orders: 0, spent: 0 };
    s.orders += 1;
    if (o.status === "paid") s.spent += o.total;
    stats.set(o.user_id, s);
  }
  const rows = (profiles ?? []) as Profile[];

  return (
    <>
      <h1 className="h1">Pelanggan</h1>
      <p className="mt-2 text-mute">{rows.length} pelanggan terdaftar.</p>
      <div className="mt-6 overflow-x-auto border border-line">
        <table className="w-full text-sm">
          <thead className="border-b border-line bg-surface"><tr><th className="th">Nama</th><th className="th">Email</th><th className="th">Pesanan</th><th className="th">Total belanja</th><th className="th">Bergabung</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.length === 0 && <tr><td colSpan={5} className="td text-mute">Belum ada pelanggan.</td></tr>}
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="td">{p.full_name || "-"}</td>
                <td className="td">{p.email}</td>
                <td className="td">{stats.get(p.id)?.orders ?? 0}</td>
                <td className="td whitespace-nowrap">{idr(stats.get(p.id)?.spent ?? 0)}</td>
                <td className="td whitespace-nowrap">{dateId(p.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
