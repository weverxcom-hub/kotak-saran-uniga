import { NextResponse } from "next/server";
import {
  CaseNotFoundError,
  fetchWhistleblowerReports,
  isWhistleblowerStatus,
  setWbHasil,
  updateWhistleblowerStatus,
} from "@/lib/sheets";
import { serverError } from "@/lib/api-response";
import { aksesSekarang, bolehLihatSatgas } from "@/lib/akses";
import { isKategoriSatgas } from "@/lib/whistleblower-config";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Update status & catatan publik untuk satu baris laporan whistleblower.
 *
 * - Identifikasi baris pakai `rowIndex` (1-indexed termasuk header) yang
 *   admin sudah dapat dari `/api/report/whistleblower/list`. Pendekatan
 *   ini sengaja dipilih agar admin tidak perlu mengirim Case ID lewat
 *   URL (Case ID bisa cukup unik tapi rowIndex lebih cocok untuk
 *   identifier internal Sheets).
 * - Hanya admin yang sudah login (`SESSION_COOKIE_NAME` valid) yang
 *   boleh memanggil endpoint ini.
 * - Kategori Satgas (kekerasan seksual): hanya satgas (atau admin selama
 *   belum ada satgas), tanpa menunggu verifikasi. Kolom hasil ikut
 *   disesuaikan (Terverifikasi / Ditolak) supaya pengingat berhenti.
 * - Body wajib berisi { status, catatanPublik }. Kedua field selalu
 *   ditulis sekaligus supaya server bisa juga update kolom O
 *   (statusUpdatedAt) dengan timestamp sekarang.
 */
export async function PATCH(
  req: Request,
  props: { params: Promise<{ rowIndex: string }> },
) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) {
    return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  }
  if (!akses.admin && !akses.pimpinan && !akses.satgas) {
    return NextResponse.json(
      { error: "Hanya pimpinan/admin yang mengubah status tindak lanjut." },
      { status: 403 },
    );
  }

  const rowIndex = Number.parseInt((await props.params).rowIndex ?? "", 10);
  if (!Number.isInteger(rowIndex) || rowIndex < 2) {
    return NextResponse.json(
      { error: "rowIndex tidak valid." },
      { status: 400 },
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON tidak valid." }, { status: 400 });
  }
  if (!body || typeof body !== "object") {
    return NextResponse.json(
      { error: "Body harus berupa objek." },
      { status: 400 },
    );
  }

  const {
    status: rawStatus,
    catatanPublik: rawCatatan,
    caseId: rawCaseId,
  } = body as Record<string, unknown>;
  const caseId = typeof rawCaseId === "string" ? rawCaseId.trim() : "";
  const status = typeof rawStatus === "string" ? rawStatus.trim() : "";
  if (!isWhistleblowerStatus(status)) {
    return NextResponse.json(
      {
        error:
          "Status tidak valid. Pilih salah satu: Diterima / Sedang ditindaklanjuti / Selesai / Ditolak / Tidak relevan.",
      },
      { status: 400 },
    );
  }
  const catatanPublik =
    typeof rawCatatan === "string" ? rawCatatan.trim() : "";
  if (catatanPublik.length > 2000) {
    return NextResponse.json(
      { error: "Catatan publik maksimal 2000 karakter." },
      { status: 400 },
    );
  }

  try {
    // Status tindak lanjut hanya untuk laporan yang sudah terverifikasi tim.
    const target = (await fetchWhistleblowerReports()).find(
      (r) => r.caseId.toUpperCase() === caseId.toUpperCase(),
    );
    if (!target) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan lagi di spreadsheet. Muat ulang dashboard." },
        { status: 409 },
      );
    }
    const ks = isKategoriSatgas(target.kategori);
    if (ks && !bolehLihatSatgas(akses)) {
      return NextResponse.json(
        { error: "Laporan kategori ini hanya ditangani Satgas PPKPT." },
        { status: 403 },
      );
    }
    if (!ks && !akses.admin && !akses.pimpinan) {
      return NextResponse.json(
        { error: "Hanya pimpinan/admin yang mengubah status tindak lanjut." },
        { status: 403 },
      );
    }
    if (!ks && target.hasil !== "Terverifikasi") {
      return NextResponse.json(
        { error: "Status hanya bisa diubah setelah laporan terverifikasi tim verifikator." },
        { status: 409 },
      );
    }
    const result = await updateWhistleblowerStatus(rowIndex, {
      status,
      catatanPublik,
      caseId: target.caseId,
    });
    if (ks) {
      const hasil = status === "Ditolak / Tidak relevan" ? "Ditolak" : "Terverifikasi";
      if (target.hasil !== hasil) await setWbHasil(target.caseId, hasil);
    }
    return NextResponse.json({
      ok: true,
      rowIndex: result.rowIndex,
      statusUpdatedAt: result.statusUpdatedAt,
      status,
      catatanPublik,
    });
  } catch (err) {
    if (err instanceof CaseNotFoundError) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan lagi di spreadsheet. Muat ulang dashboard." },
        { status: 409 },
      );
    }
    return serverError(err, "admin/whistleblower", "Status belum tersimpan. Coba lagi.");
  }
}
