import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import {
  ROLE_DESCR_KEY,
  ROLE_EKSTERNAL,
  ROLE_INTERNAL,
  ROLE_OPTIONS,
  isPeranEksternal,
  nimUntukPeran,
} from "@/lib/form-config";

const pesan = (l: string) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, "..", "messages", `${l}.json`), "utf8"));

describe("peran pengirim (PR #19: masyarakat umum)", () => {
  it("daftar tetap pendek: 3 warga kampus + 1 pihak luar", () => {
    expect(ROLE_OPTIONS).toEqual(["DOSEN", "MAHASISWA", "TENDIK", "MASYARAKAT UMUM"]);
    expect(ROLE_OPTIONS.length).toBe(ROLE_INTERNAL.length + ROLE_EKSTERNAL.length);
  });

  it("isPeranEksternal hanya benar untuk pihak luar (persis, peka huruf)", () => {
    expect(isPeranEksternal("MASYARAKAT UMUM")).toBe(true);
    for (const r of ROLE_INTERNAL) expect(isPeranEksternal(r)).toBe(false);
    expect(isPeranEksternal("masyarakat umum")).toBe(false);
    expect(isPeranEksternal("")).toBe(false);
    expect(isPeranEksternal("Orang tua")).toBe(false); // isian "Lainnya"
  });

  it("NIM dibuang untuk pihak luar, dipertahankan untuk warga kampus & Lainnya", () => {
    expect(nimUntukPeran("MASYARAKAT UMUM", "12345")).toBe("");
    expect(nimUntukPeran("MAHASISWA", "12345")).toBe("12345");
    expect(nimUntukPeran("Alumni FEB", "12345")).toBe("12345");
  });

  it("setiap peran punya deskripsi di kedua bahasa", () => {
    for (const l of ["id", "en"]) {
      const sf = pesan(l).saranForm;
      for (const r of ROLE_OPTIONS) {
        const k = ROLE_DESCR_KEY[r];
        expect(typeof sf[k], `${l}:${k}`).toBe("string");
        expect(sf[k].length).toBeGreaterThan(5);
      }
    }
  });

  it("teks petunjuk unit pihak luar ada di kedua bahasa", () => {
    for (const l of ["id", "en"]) {
      const m = pesan(l);
      for (const k of ["unitLabelLuar", "unitHintLuar"]) expect(m.saranForm[k]).toBeTruthy();
      for (const k of ["unitProdiLuar", "unitHintLuar"]) expect(m.whistleblowerForm[k]).toBeTruthy();
    }
  });
});
