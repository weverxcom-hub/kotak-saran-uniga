/**
 * Peran Satgas PPKPT: laporan WB kategori "Kekerasan/Pelecehan Seksual"
 * hanya terbuka untuk satgas (atau admin selama belum ada satgas), tanpa
 * voting. Sheet dipalsukan; tidak ada data asli yang disentuh.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Akses } from "@/lib/akses";
import type { WhistleblowerRow } from "@/lib/sheets";
import { rekapWbUntuk } from "@/lib/rekap-wb";
import { PATCH as patchStatus } from "@/app/api/admin/whistleblower/[rowIndex]/route";
import { POST as postSuara } from "@/app/api/admin/whistleblower/suara/[caseId]/route";
import { isKategoriSatgas } from "@/lib/whistleblower-config";
import { isPeran } from "@/lib/saran-config";

const state: { rows: WhistleblowerRow[]; akses: Akses | null } = { rows: [], akses: null };
const setWbHasil = vi.fn(async (_id: string, _h: string) => {});
const updateWhistleblowerStatus = vi.fn(async (rowIndex: number, _i: unknown) => ({
  rowIndex,
  statusUpdatedAt: "19/12/2026 10:00:00",
}));
const appendSuara = vi.fn(async (_s: unknown) => ({ email: "x", waktu: "y" }));

vi.mock("@/lib/sheets", async () => {
  const asli = await vi.importActual<typeof import("@/lib/sheets")>("@/lib/sheets");
  return {
    ...asli,
    fetchWhistleblowerReports: async () => state.rows,
    fetchSuara: async () => new Map(),
    setWbHasil: (id: string, h: string) => setWbHasil(id, h),
    updateWhistleblowerStatus: (r: number, i: unknown) => updateWhistleblowerStatus(r, i),
    appendSuara: (s: unknown) => appendSuara(s),
  };
});
vi.mock("@/lib/akses", async () => {
  const asli = await vi.importActual<typeof import("@/lib/akses")>("@/lib/akses");
  return { ...asli, aksesSekarang: async () => state.akses };
});

function baris(i: number, kategori: string, hasil: WhistleblowerRow["hasil"]): WhistleblowerRow {
  return {
    rowIndex: i + 1,
    timestamp: `2026-12-1${i}T03:00:00.000Z`,
    caseId: `WB-2026121${i}-UJI0000${i}`,
    kategori,
    saudaraAdalah: "MAHASISWA",
    unitKerja: "MANAJEMEN",
    pihakTerlibat: "",
    isAnonim: "Tidak",
    nama: `UJI Pelapor ${i}`,
    nim: "123",
    kontak: "0812",
    detail: "UJI detail",
    kronologi: "UJI kronologi",
    status: "Diterima",
    catatanPublik: "",
    statusUpdatedAt: "",
    hasil,
    waktuVerifikasi: "",
  };
}

const KS = "Kekerasan/Pelecehan Seksual";
function akses(p: Partial<Akses>): Akses {
  return {
    email: "uji@unigamalang.ac.id",
    admin: false,
    verifikator: false,
    pimpinan: false,
    panel: [],
    dalamPanel: false,
    panelWb: ["a@x", "b@x", "c@x"],
    dalamPanelWb: false,
    satgas: false,
    satgasAda: false,
    ...p,
  };
}
const filterKosong = {};

beforeEach(() => {
  state.rows = [
    baris(1, "Korupsi/Gratifikasi", "Terverifikasi"),
    baris(2, KS, "Menunggu"),
    baris(3, "Lainnya", "Menunggu"),
    baris(4, KS, "Terverifikasi"),
  ];
  state.akses = null;
  setWbHasil.mockClear();
  updateWhistleblowerStatus.mockClear();
  appendSuara.mockClear();
});

describe("konfigurasi", () => {
  it("kategori satgas dikenali longgar, peran satgas-ppkpt sah", () => {
    expect(isKategoriSatgas(KS)).toBe(true);
    expect(isKategoriSatgas(" kekerasan/pelecehan seksual ")).toBe(true);
    expect(isKategoriSatgas("Korupsi/Gratifikasi")).toBe(false);
    expect(isKategoriSatgas("")).toBe(false);
    expect(isPeran("satgas-ppkpt")).toBe(true);
  });
});

describe("rekap WB per peran", () => {
  it("satgas saja: hanya laporan KS, lengkap identitas, tanpa voting", async () => {
    const r = await rekapWbUntuk(akses({ satgas: true, satgasAda: true }), filterKosong);
    expect(r.rows.map((x) => x.kategori)).toEqual([KS, KS]);
    expect(r.rows.every((x) => x.satgas && !x.verifikasi && x.nama.startsWith("UJI"))).toBe(true);
    expect(r.satgasTersembunyi).toBeNull();
  });

  it("verifikator WB: laporan umum saja, KS hanya jumlah", async () => {
    const r = await rekapWbUntuk(akses({ dalamPanelWb: true, satgasAda: true }), filterKosong);
    expect(r.rows.some((x) => isKategoriSatgas(x.kategori))).toBe(false);
    expect(r.rows).toHaveLength(2);
    expect(r.satgasTersembunyi).toBe(2);
  });

  it("pimpinan: KS tidak terlihat dan tidak ikut hitungan menunggu umum", async () => {
    const r = await rekapWbUntuk(akses({ pimpinan: true, satgasAda: true }), filterKosong);
    expect(r.rows.map((x) => x.caseId)).toEqual([state.rows[0].caseId]);
    expect(r.rows[0].nama).toBe("");
    expect(r.tersembunyi?.menunggu).toBe(1);
    expect(r.satgasTersembunyi).toBe(2);
  });

  it("admin saat satgas sudah ada: KS tersembunyi", async () => {
    const r = await rekapWbUntuk(akses({ admin: true, dalamPanelWb: true, satgasAda: true }), filterKosong);
    expect(r.rows).toHaveLength(2);
    expect(r.satgasTersembunyi).toBe(2);
  });

  it("admin saat belum ada satgas: KS tampil (cadangan supaya tidak terlantar)", async () => {
    const r = await rekapWbUntuk(akses({ admin: true, dalamPanelWb: true, satgasAda: false }), filterKosong);
    expect(r.rows).toHaveLength(4);
    expect(r.rows.filter((x) => x.satgas)).toHaveLength(2);
    expect(r.rows.find((x) => x.satgas)?.verifikasi).toBeUndefined();
    expect(r.satgasTersembunyi).toBeNull();
  });

  it("pimpinan yang juga satgas: KS dengan identitas + umum terverifikasi tanpa identitas", async () => {
    const r = await rekapWbUntuk(akses({ pimpinan: true, satgas: true, satgasAda: true }), filterKosong);
    expect(r.rows).toHaveLength(3);
    expect(r.rows.find((x) => !x.satgas)?.nama).toBe("");
    expect(r.rows.filter((x) => x.satgas).every((x) => x.nama !== "")).toBe(true);
  });
});

function patch(row: WhistleblowerRow, status: string) {
  return patchStatus(
    new Request("http://localhost/x", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ status, catatanPublik: "UJI catatan", caseId: row.caseId }),
    }),
    { params: Promise.resolve({ rowIndex: String(row.rowIndex) }) },
  );
}

describe("ubah status", () => {
  it("satgas mengubah status KS yang masih Menunggu → hasil ikut Terverifikasi", async () => {
    state.akses = akses({ satgas: true, satgasAda: true });
    const res = await patch(state.rows[1], "Sedang ditindaklanjuti");
    expect(res.status).toBe(200);
    expect(updateWhistleblowerStatus).toHaveBeenCalledOnce();
    expect(setWbHasil).toHaveBeenCalledWith(state.rows[1].caseId, "Terverifikasi");
  });

  it("satgas menolak KS → hasil Ditolak", async () => {
    state.akses = akses({ satgas: true, satgasAda: true });
    const res = await patch(state.rows[3], "Ditolak / Tidak relevan");
    expect(res.status).toBe(200);
    expect(setWbHasil).toHaveBeenCalledWith(state.rows[3].caseId, "Ditolak");
  });

  it("pimpinan tidak boleh mengubah KS", async () => {
    state.akses = akses({ pimpinan: true, satgasAda: true });
    const res = await patch(state.rows[3], "Selesai");
    expect(res.status).toBe(403);
    expect(updateWhistleblowerStatus).not.toHaveBeenCalled();
  });

  it("admin tidak boleh mengubah KS bila satgas sudah ada, boleh bila belum", async () => {
    state.akses = akses({ admin: true, satgasAda: true });
    expect((await patch(state.rows[1], "Selesai")).status).toBe(403);
    state.akses = akses({ admin: true, satgasAda: false });
    expect((await patch(state.rows[1], "Selesai")).status).toBe(200);
  });

  it("satgas tidak boleh mengubah laporan umum", async () => {
    state.akses = akses({ satgas: true, satgasAda: true });
    const res = await patch(state.rows[0], "Selesai");
    expect(res.status).toBe(403);
  });

  it("aturan lama tetap: laporan umum Menunggu ditolak 409", async () => {
    state.akses = akses({ admin: true });
    expect((await patch(state.rows[2], "Selesai")).status).toBe(409);
    expect((await patch(state.rows[0], "Selesai")).status).toBe(200);
    expect(setWbHasil).not.toHaveBeenCalled();
  });
});

describe("voting", () => {
  it("laporan KS tidak bisa di-voting (409)", async () => {
    state.akses = akses({ dalamPanelWb: true });
    const res = await postSuara(
      new Request("http://localhost/x", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ keputusan: "Layak" }),
      }),
      { params: Promise.resolve({ caseId: state.rows[1].caseId }) },
    );
    expect(res.status).toBe(409);
    expect(appendSuara).not.toHaveBeenCalled();
  });
});
