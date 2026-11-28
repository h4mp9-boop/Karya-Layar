import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getSettings } from "@/lib/data";
import SettingsForm from "@/components/admin/SettingsForm";
import { deleteMessage } from "@/app/admin/actions";
import { dateTimeId } from "@/lib/format";
import { paymentConfigured } from "@/lib/midtrans";

export const metadata: Metadata = { title: "Pengaturan" };
export const revalidate = 0;

export default async function Page() {
  const supabase = await createClient();
  const [settings, { data: messages }] = await Promise.all([
    getSettings(),
    supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(30),
  ]);
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";

  return (
    <>
      <h1 className="h1">Pengaturan</h1>

      <h2 className="h2 mt-8">Kontak dan sosial media</h2>
      <div className="mt-4"><SettingsForm values={settings} /></div>

      <h2 className="h2 mt-14">Pembayaran</h2>
      <div className="box mt-4 max-w-lg space-y-2 p-5 text-sm">
        <p>Midtrans: {paymentConfigured() ? <span className="badge-ok">Terhubung</span> : <span className="badge-bad">Belum dikonfigurasi</span>}</p>
        <p className="text-mute">Mode: {process.env.MIDTRANS_IS_PRODUCTION === "true" ? "Production" : "Sandbox"}</p>
        <p className="text-mute">Notification URL untuk dashboard Midtrans:<br /><code className="break-all text-fg">{site}/api/midtrans/notification</code></p>
      </div>

      <h2 className="h2 mt-14">Pesan masuk</h2>
      <div className="mt-4 divide-y divide-line border border-line">
        {(messages ?? []).length === 0 && <p className="p-4 text-mute">Belum ada pesan.</p>}
        {(messages ?? []).map((m) => (
          <article key={m.id} className="p-4 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p><span className="font-medium">{m.name}</span> <a href={`mailto:${m.email}`} className="text-mute underline">{m.email}</a></p>
              <p className="text-xs text-mute">{dateTimeId(m.created_at)}</p>
            </div>
            <p className="mt-2 whitespace-pre-line text-mute">{m.message}</p>
            <form action={deleteMessage} className="mt-2"><input type="hidden" name="id" value={m.id} /><button className="text-xs text-red-400 underline">Hapus</button></form>
          </article>
        ))}
      </div>
    </>
  );
}
