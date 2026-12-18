import { NextResponse } from "next/server";
import { aksesSekarang } from "@/lib/akses";
import { isTindakLanjutStatus } from "@/lib/saran-config";
import {
  fetchSubmissions,
  SaranRowNotFoundError,
  updateSaranTindakLanjut,
} from "@/lib/sheets";
import { serverError } from "@/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Status & catatan tindak lanjut — admin/pimpinan, hanya masukan terverifikasi. */
export async function PATCH(req: Request, props: { params: Promise<{ id: string }> }) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  if (!akses.admin && !akses.pimpinan) {
    return NextResponse.json({ error: "Hanya pimpinan/admin yang mengisi tindak lanjut." }, { status: 403 });
  }
  const id = decodeURIComponent((await props.params).id ?? "").trim().toUpperCase();
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON tidak valid." }, { status: 400 });
  }
  const status = typeof body.status === "string" ? body.status.trim() : "";
  const catatan = typeof body.catatan === "string" ? body.catatan.trim() : "";
  if (!isTindakLanjutStatus(status)) {
    return NextResponse.json({ error: "Status tindak lanjut tidak valid." }, { status: 400 });
  }
  if (catatan.length > 2000) {
    return NextResponse.json({ error: "Catatan maksimal 2000 karakter." }, { status: 400 });
  }
  try {
    const row = (await fetchSubmissions()).find((r) => r.id.toUpperCase() === id);
    if (!row) throw new SaranRowNotFoundError(id);
    if (row.hasil !== "Terverifikasi") {
      return NextResponse.json(
        { error: "Tindak lanjut hanya untuk masukan yang sudah terverifikasi." },
        { status: 409 },
      );
    }
    const r = await updateSaranTindakLanjut(id, { status, catatan });
    return NextResponse.json({ ok: true, status, catatan, statusUpdatedAt: r.statusUpdatedAt });
  } catch (e) {
    if (e instanceof SaranRowNotFoundError) {
      return NextResponse.json({ error: "Masukan tidak ditemukan. Muat ulang panel." }, { status: 404 });
    }
    return serverError(e, "admin/saran/tindak-lanjut", "Tindak lanjut belum tersimpan. Coba lagi.");
  }
}
