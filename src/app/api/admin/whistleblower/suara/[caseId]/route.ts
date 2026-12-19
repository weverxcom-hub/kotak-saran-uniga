import { NextResponse } from "next/server";
import { aksesSekarang } from "@/lib/akses";
import { hitungVerifikasi, isKeputusan } from "@/lib/saran-config";
import {
  appendSuara,
  CaseNotFoundError,
  fetchSuara,
  fetchWhistleblowerReports,
  setWbHasil,
} from "@/lib/sheets";
import { serverError } from "@/lib/api-response";
import { isKategoriSatgas } from "@/lib/whistleblower-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Suara verifikator WB untuk satu laporan (lihat rute saran untuk aturan). */
export async function POST(req: Request, props: { params: Promise<{ caseId: string }> }) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  if (!akses.dalamPanelWb) {
    return NextResponse.json({ error: "Anda bukan anggota panel verifikator WB." }, { status: 403 });
  }
  const caseId = decodeURIComponent((await props.params).caseId ?? "").trim().toUpperCase();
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
    const row = (await fetchWhistleblowerReports()).find((r) => r.caseId.toUpperCase() === caseId);
    if (!row) throw new CaseNotFoundError(caseId);
    if (isKategoriSatgas(row.kategori)) {
      return NextResponse.json(
        { error: "Laporan kategori ini ditangani langsung Satgas PPKPT, tanpa voting." },
        { status: 409 },
      );
    }
    if (row.hasil !== "Menunggu") {
      return NextResponse.json(
        { error: `Laporan ini sudah diputus (${row.hasil}). Muat ulang panel.` },
        { status: 409 },
      );
    }
    const baru = await appendSuara({ id: caseId, saluran: "wb", email: akses.email, keputusan, alasan });
    const semua = [...((await fetchSuara("wb")).get(caseId) ?? [])];
    if (!semua.some((s) => s.email === baru.email && s.waktu === baru.waktu)) semua.push(baru);
    const hitung = hitungVerifikasi(semua, akses.panelWb);
    if (hitung.hasil !== "Menunggu") await setWbHasil(caseId, hitung.hasil);
    return NextResponse.json({ ok: true, verifikasi: hitung, hasil: hitung.hasil });
  } catch (e) {
    if (e instanceof CaseNotFoundError) {
      return NextResponse.json({ error: "Laporan tidak ditemukan. Muat ulang panel." }, { status: 404 });
    }
    return serverError(e, "admin/whistleblower/suara", "Suara belum tersimpan. Coba lagi.");
  }
}
