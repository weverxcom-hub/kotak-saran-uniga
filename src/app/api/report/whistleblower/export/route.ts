import { NextResponse } from "next/server";
import { safeCell } from "@/lib/safe-cell";
import { SheetsConfigError, type WhistleblowerRow } from "@/lib/sheets";
import { aksesSekarang, bolehWb } from "@/lib/akses";
import { rekapWbUntuk, wbFiltersFromParams } from "@/lib/rekap-wb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const COLUMNS: Array<[string, (r: WhistleblowerRow) => string]> = [
  ["Waktu", (r) => r.timestamp],
  ["Case ID", (r) => r.caseId],
  ["Kategori", (r) => r.kategori],
  ["Peran", (r) => r.saudaraAdalah],
  ["Unit/Prodi", (r) => r.unitKerja],
  ["Pihak Terlibat", (r) => r.pihakTerlibat],
  ["Anonim?", (r) => (/ya|anonim/i.test(r.isAnonim) ? "Ya" : "Tidak")],
  ["Nama", (r) => r.nama],
  ["NIM/NIP", (r) => r.nim],
  ["Kontak", (r) => r.kontak],
  ["Detail Pelaporan", (r) => r.detail],
  ["Kronologi & Bukti", (r) => r.kronologi],
  ["Hasil verifikasi", (r) => (r.satgas ? `Ditangani Satgas PPKPT (${r.hasil})` : r.hasil)],
  ["Suara (layak/tidak/abstain)", (r) =>
    r.verifikasi ? `${r.verifikasi.layak}/${r.verifikasi.tidakLayak}/${r.verifikasi.abstain}` : ""],
  ["Status", (r) => r.status],
  ["Catatan publik", (r) => r.catatanPublik],
  ["Status diperbarui", (r) => r.statusUpdatedAt],
];

function csvEscape(value: string): string {
  if (value == null) return "";
  // safeCell: cegah rumus berjalan saat CSV dibuka di Excel/Sheets.
  const safe = safeCell(value);
  const needsQuote = /[",\n\r]/.test(safe);
  const escaped = safe.replace(/"/g, '""');
  return needsQuote ? `"${escaped}"` : escaped;
}

function toCSV(rows: WhistleblowerRow[]): string {
  const header = COLUMNS.map((c) => csvEscape(c[0])).join(",");
  const body = rows
    .map((r) => COLUMNS.map(([, fn]) => csvEscape(fn(r))).join(","))
    .join("\r\n");
  return "\ufeff" + header + "\r\n" + body + "\r\n";
}

export async function GET(req: Request) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses || !bolehWb(akses)) {
    return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  }
  const url = new URL(req.url);
  try {
    const rekap = await rekapWbUntuk(akses, wbFiltersFromParams(url.searchParams));
    const csv = toCSV(rekap.rows);
    const fileName = `whistleblower-uniga-malang-${new Date().toISOString().slice(0, 10)}.csv`;
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (e) {
    if (e instanceof SheetsConfigError) {
      return NextResponse.json({ error: e.message }, { status: 500 });
    }
    const message = e instanceof Error ? e.message : "Gagal mengekspor data.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
