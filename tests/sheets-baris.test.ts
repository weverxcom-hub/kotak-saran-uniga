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
