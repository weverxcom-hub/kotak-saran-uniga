import { NextResponse } from "next/server";
import { aksesSekarang } from "@/lib/akses";
import { hitungVerifikasi, isKeputusan } from "@/lib/saran-config";
import {
  appendSuara,
  fetchSubmissions,
  fetchSuara,
  SaranRowNotFoundError,
  setSaranHasil,
} from "@/lib/sheets";
import { serverError } from "@/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Suara verifikator untuk satu masukan saran.
 * Body: { keputusan: "Layak" | "Tidak layak" | "Abstain", alasan }
 * - Hanya anggota panel. Alasan wajib untuk "Tidak layak" & "Abstain".
 * - Boleh mengubah suara selama masukan belum diputus.
 * - Begitu mayoritas tercapai, hasil dikunci di Sheet (kolom Q–R).
 */
export async function POST(req: Request, props: { params: Promise<{ id: string }> }) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  if (!akses.dalamPanel) {
    return NextResponse.json({ error: "Anda bukan anggota panel verifikator." }, { status: 403 });
  }
  const id = decodeURIComponent((await props.params).id ?? "").trim().toUpperCase();
  let body: Record<string, unknown> = {};
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON tidak valid." }, { status: 400 });
  }
  const keputusan = typeof body.keputusan === "string" ? body.keputusan.trim() : "";
  const alasan = typeof body.alasan === "string" ? body.alasan.trim() : "";
  if (!isKeputusan(keputusan)) {
    return NextResponse.json({ error: "Pilih Layak, Tidak layak, atau Abstain." }, { status: 400 });
  }
  if (keputusan !== "Layak" && alasan.length < 5) {
    return NextResponse.json({ error: "Tulis alasan singkat (minimal 5 karakter)." }, { status: 400 });
  }
  if (alasan.length > 1000) {
    return NextResponse.json({ error: "Alasan maksimal 1000 karakter." }, { status: 400 });
  }
  try {
    const row = (await fetchSubmissions()).find((r) => r.id.toUpperCase() === id);
    if (!row) throw new SaranRowNotFoundError(id);
    if (row.hasil !== "Menunggu") {
      return NextResponse.json(
        { error: `Masukan ini sudah diputus (${row.hasil}). Muat ulang panel.` },
        { status: 409 },
      );
    }
    const baru = await appendSuara({ id, saluran: "saran", email: akses.email, keputusan, alasan });
    const semua = [...((await fetchSuara("saran")).get(id) ?? [])];
    // Sheet bisa belum memuat suara barusan; pastikan ikut dihitung.
    if (!semua.some((s) => s.email === baru.email && s.waktu === baru.waktu)) semua.push(baru);
    const hitung = hitungVerifikasi(semua, akses.panel);
    if (hitung.hasil !== "Menunggu") await setSaranHasil(id, hitung.hasil);
    return NextResponse.json({ ok: true, verifikasi: hitung, hasil: hitung.hasil });
  } catch (e) {
    if (e instanceof SaranRowNotFoundError) {
      return NextResponse.json({ error: "Masukan tidak ditemukan. Muat ulang panel." }, { status: 404 });
    }
    return serverError(e, "admin/saran/suara", "Suara belum tersimpan. Coba lagi.");
  }
}
