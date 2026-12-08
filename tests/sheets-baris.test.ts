import { describe, expect, it } from "vitest";
import { isSaranHeaderRow, SARAN_HEADERS, toRowData } from "@/lib/sheets";

describe("baris Sheet rekap saran", () => {
  it("mengenali baris judul", () => {
    expect(isSaranHeaderRow(["Timestamp", "Saudara adalah"])).toBe(true);
    expect(isSaranHeaderRow(["Stempel waktu"])).toBe(true);
  });

  it("baris data atau kosong bukan judul (kejadian 04-12-2026)", () => {
    expect(isSaranHeaderRow(["09/05/2026 5:43:58", "MAHASISWA"])).toBe(false);
    expect(isSaranHeaderRow(undefined)).toBe(false);
    expect(isSaranHeaderRow([])).toBe(false);
  });

  it("judul berisi 18 kolom A–R", () => {
    expect(SARAN_HEADERS).toHaveLength(18);
  });

  it("semua sel ditulis sebagai teks, termasuk yang mirip rumus", () => {
    const r = toRowData(["=1+1", "", "Ya"]);
    expect(r.values).toEqual([
      { userEnteredValue: { stringValue: "=1+1" } },
      { userEnteredValue: { stringValue: "" } },
      { userEnteredValue: { stringValue: "Ya" } },
    ]);
  });
});

import { applyWhistleblowerFilters, type WhistleblowerRow } from "@/lib/sheets";

describe("filter laporan WB", () => {
  const row = (o: Partial<WhistleblowerRow>): WhistleblowerRow => ({
    rowIndex: 2, timestamp: "2026-11-30T18:30:00.000Z", caseId: "WB-1", kategori: "Lainnya",
    saudaraAdalah: "", unitKerja: "", pihakTerlibat: "", isAnonim: "Ya", nama: "", nim: "", kontak: "",
    detail: "", kronologi: "", status: "Diterima", catatanPublik: "", statusUpdatedAt: "",
    hasil: "Menunggu", waktuVerifikasi: "", ...o,
  });
  it("hasil verifikasi", () => {
    const rows = [row({}), row({ caseId: "WB-2", hasil: "Terverifikasi" })];
    expect(applyWhistleblowerFilters(rows, { hasil: "Terverifikasi" }).map((r) => r.caseId)).toEqual(["WB-2"]);
  });
  it("bulan memakai WIB (30 Nov 18.30 UTC = 1 Des WIB)", () => {
    expect(applyWhistleblowerFilters([row({})], { bulan: "2026-12" })).toHaveLength(1);
    expect(applyWhistleblowerFilters([row({})], { bulan: "2026-11" })).toHaveLength(0);
  });
});
