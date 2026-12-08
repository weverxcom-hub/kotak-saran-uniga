import { describe, expect, it } from "vitest";
import { formatWibTimestamp, generateCaseId } from "@/lib/waktu";

describe("waktu WIB", () => {
  it("23.30 UTC tercatat sebagai 06.30 hari berikutnya", () => {
    const d = new Date("2026-11-18T23:30:05Z");
    expect(formatWibTimestamp(d)).toBe("19/11/2026 06:30:05");
  });

  it("tanggal Case ID mengikuti WIB", () => {
    const d = new Date("2026-11-18T23:30:05Z");
    expect(generateCaseId(d)).toMatch(/^WB-20261119-[2-9A-HJKMNP-Z]{8}$/);
  });

  it("Case ID tidak berulang", () => {
    const d = new Date();
    const ids = new Set(Array.from({ length: 2000 }, () => generateCaseId(d)));
    expect(ids.size).toBe(2000);
  });
});

import { parseWibTimestamp } from "@/lib/waktu";

describe("baca waktu Sheet (WIB)", () => {
  it("jam WIB menjadi UTC yang benar, tidak tergantung zona server", () => {
    expect(parseWibTimestamp("08/12/2026 10:46:32")).toBe("2026-12-08T03:46:32.000Z");
    expect(parseWibTimestamp("9/5/2026 5:43:58")).toBe("2026-05-08T22:43:58.000Z");
    expect(parseWibTimestamp("01/01/2027 00:00:00")).toBe("2026-12-31T17:00:00.000Z");
  });
  it("kosong / format lain", () => {
    expect(parseWibTimestamp("")).toBe("");
    expect(parseWibTimestamp("2026-12-08T03:00:00Z")).toBe("2026-12-08T03:00:00.000Z");
  });
});
