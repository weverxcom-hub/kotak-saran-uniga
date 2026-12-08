import { describe, expect, it } from "vitest";
import {
  hitungVerifikasi,
  kondisiOf,
  monthKeyFromSheet,
  normalizeHasil,
  normalizeTindakLanjut,
  panelVerifikator,
  type Suara,
} from "@/lib/saran-config";

const s = (email: string, keputusan: Suara["keputusan"], waktu = "2026-12-07T01:00:00Z"): Suara => ({
  email,
  keputusan,
  alasan: "",
  waktu,
});
const V = ["a@u.id", "b@u.id", "c@u.id"];

describe("panel verifikator", () => {
  it("admin ikut selama verifikator < 3", () => {
    expect(panelVerifikator([], ["admin@u.id"])).toEqual(["admin@u.id"]);
    expect(panelVerifikator(["A@u.id"], ["admin@u.id"])).toEqual(["a@u.id", "admin@u.id"]);
    expect(panelVerifikator(V, ["admin@u.id"])).toEqual(V);
  });
});

describe("hitung verifikasi 2 dari 3", () => {
  it("belum cukup suara → menunggu", () => {
    expect(hitungVerifikasi([s("a@u.id", "Layak")], V).hasil).toBe("Menunggu");
  });
  it("2 layak → terverifikasi", () => {
    const r = hitungVerifikasi([s("a@u.id", "Layak"), s("b@u.id", "Layak")], V);
    expect(r.hasil).toBe("Terverifikasi");
    expect(r.dibutuhkan).toBe(2);
  });
  it("2 tidak layak → ditolak", () => {
    const r = hitungVerifikasi([s("a@u.id", "Tidak layak"), s("c@u.id", "Tidak layak"), s("b@u.id", "Layak")], V);
    expect(r.hasil).toBe("Ditolak");
  });
  it("1 abstain → 2 sisanya harus sepakat", () => {
    expect(hitungVerifikasi([s("a@u.id", "Abstain"), s("b@u.id", "Layak")], V).hasil).toBe("Menunggu");
    expect(
      hitungVerifikasi([s("a@u.id", "Abstain"), s("b@u.id", "Layak"), s("c@u.id", "Layak")], V).hasil,
    ).toBe("Terverifikasi");
  });
  it("suara terakhir yang berlaku, orang luar panel diabaikan", () => {
    const r = hitungVerifikasi(
      [
        s("a@u.id", "Tidak layak", "2026-12-07T01:00:00Z"),
        s("A@u.id", "Layak", "2026-12-07T02:00:00Z"),
        s("b@u.id", "Layak"),
        s("luar@u.id", "Tidak layak"),
      ],
      V,
    );
    expect(r.layak).toBe(2);
    expect(r.tidakLayak).toBe(0);
    expect(r.hasil).toBe("Terverifikasi");
  });
  it("admin sendiri (belum ada verifikator) cukup 1 suara", () => {
    expect(hitungVerifikasi([s("admin@u.id", "Layak")], ["admin@u.id"]).hasil).toBe("Terverifikasi");
  });
});

describe("kondisi & sel Sheet", () => {
  it("kondisi gabungan", () => {
    expect(kondisiOf("Menunggu", "Selesai")).toBe("Menunggu verifikasi");
    expect(kondisiOf("Ditolak", "Belum ditindaklanjuti")).toBe("Ditolak verifikator");
    expect(kondisiOf("Terverifikasi", "Selesai")).toBe("Selesai");
  });
  it("sel dibaca longgar", () => {
    expect(normalizeTindakLanjut("")).toBe("Belum ditindaklanjuti");
    expect(normalizeTindakLanjut("selesai")).toBe("Selesai");
    expect(normalizeHasil("Terverifikasi")).toBe("Terverifikasi");
    expect(normalizeHasil("")).toBe("Menunggu");
  });
  it("bulan dari teks WIB", () => {
    expect(monthKeyFromSheet("04/12/2026 12:43:47")).toBe("2026-12");
    expect(monthKeyFromSheet("9/5/2026 5:43:58")).toBe("2026-05");
    expect(monthKeyFromSheet("")).toBe("");
  });
});
