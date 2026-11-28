import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { FILES_BUCKET } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ fileId: string }> }) {
  const { fileId } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(fileId)) return new NextResponse("Not found", { status: 404 });

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.redirect(new URL(`/masuk?next=${encodeURIComponent(`/api/download/${fileId}`)}`, _.url));

  // RLS decides: only admins or buyers with a PAID order can see this row.
  const { data: file } = await supabase.from("product_files").select("*").eq("id", fileId).neq("kind", "preview_pdf").maybeSingle();
  if (!file) return new NextResponse("File tidak ditemukan atau belum dibeli.", { status: 404 });

  // Short-lived signed URL; the private bucket is never exposed publicly.
  const { data, error } = await createAdminClient().storage.from(FILES_BUCKET).createSignedUrl(file.path, 60, { download: file.file_name });
  if (error || !data) return new NextResponse("Gagal menyiapkan unduhan.", { status: 500 });

  const res = NextResponse.redirect(data.signedUrl, 302);
  res.headers.set("Cache-Control", "no-store");
  return res;
}
