/**
 * Alur masukan Saran & Kritik (modul aman untuk komponen "use client").
 *
 * 1. Verifikasi (usulan Rektor, 07-12-2026): setiap masukan dinilai panel
 *    verifikator — Layak / Tidak layak / Abstain. Mayoritas panel
 *    (2 dari 3) memutuskan. Hasil disimpan di Sheet supaya tidak berubah
 *    lagi setelah diputus.
 * 2. Tindak lanjut: hanya untuk masukan TERVERIFIKASI, diisi pimpinan/admin.
 *
 * "Kondisi" = gabungan keduanya, dipakai untuk filter dan rekap.
 */

export const TINDAK_LANJUT_STATUSES = [
  "Belum ditindaklanjuti",
  "Sedang ditindaklanjuti",
  "Selesai",
  "Tidak dapat ditindaklanjuti",
] as const;
export type TindakLanjutStatus = (typeof TINDAK_LANJUT_STATUSES)[number];

export const HASIL_VERIFIKASI = ["Menunggu", "Terverifikasi", "Ditolak"] as const;
export type HasilVerifikasi = (typeof HASIL_VERIFIKASI)[number];

export const KEPUTUSAN_VERIFIKATOR = ["Layak", "Tidak layak", "Abstain"] as const;
export type KeputusanVerifikator = (typeof KEPUTUSAN_VERIFIKATOR)[number];

export const KONDISI = [
  "Menunggu verifikasi",
  "Ditolak verifikator",
  ...TINDAK_LANJUT_STATUSES,
] as const;
export type Kondisi = (typeof KONDISI)[number];

/**
 * satgas-ppkpt: Satgas Pencegahan & Penanganan Kekerasan. Satu-satunya peran
 * yang membuka laporan WB kategori kekerasan/pelecehan seksual (tanpa voting).
 */
export const PERAN = ["verifikator-saran", "verifikator-wb", "pimpinan", "satgas-ppkpt"] as const;
export type Peran = (typeof PERAN)[number];

export function isTindakLanjutStatus(v: unknown): v is TindakLanjutStatus {
  return typeof v === "string" && (TINDAK_LANJUT_STATUSES as readonly string[]).includes(v);
}
export function isKeputusan(v: unknown): v is KeputusanVerifikator {
  return typeof v === "string" && (KEPUTUSAN_VERIFIKATOR as readonly string[]).includes(v);
}
export function isKondisi(v: unknown): v is Kondisi {
  return typeof v === "string" && (KONDISI as readonly string[]).includes(v);
}
export function isPeran(v: unknown): v is Peran {
  return typeof v === "string" && (PERAN as readonly string[]).includes(v);
}

/** Isi sel status tindak lanjut dibaca longgar (kosong → belum). */
export function normalizeTindakLanjut(raw: string | undefined): TindakLanjutStatus {
  const s = (raw ?? "").trim();
  if (isTindakLanjutStatus(s)) return s;
  const l = s.toLowerCase();
  if (l.includes("selesai")) return "Selesai";
  if (l.includes("tidak dapat") || l.includes("tolak")) return "Tidak dapat ditindaklanjuti";
  if (l.includes("sedang") || l.includes("proses")) return "Sedang ditindaklanjuti";
  return "Belum ditindaklanjuti";
}

export function normalizeHasil(raw: string | undefined): HasilVerifikasi {
  const s = (raw ?? "").trim().toLowerCase();
  if (s.startsWith("terverifikasi")) return "Terverifikasi";
  if (s.startsWith("ditolak")) return "Ditolak";
  return "Menunggu";
}

export function kondisiOf(hasil: HasilVerifikasi, tl: TindakLanjutStatus): Kondisi {
  if (hasil === "Menunggu") return "Menunggu verifikasi";
  if (hasil === "Ditolak") return "Ditolak verifikator";
  return tl;
}

export type Suara = {
  email: string;
  keputusan: KeputusanVerifikator;
  alasan: string;
  waktu: string; // ISO
};

export type HitungVerifikasi = {
  /** Anggota panel untuk masukan ini (email huruf kecil). */
  panel: string[];
  /** Suara terakhir tiap anggota panel. */
  suara: Suara[];
  layak: number;
  tidakLayak: number;
  abstain: number;
  /** Jumlah suara searah yang dibutuhkan untuk memutus. */
  dibutuhkan: number;
  hasil: HasilVerifikasi;
};

/**
 * Panel = verifikator aktif. Selama verifikator < 3 orang, admin ikut jadi
 * anggota panel supaya masukan tidak macet.
 */
export function panelVerifikator(verifikator: string[], admin: string[]): string[] {
  const v = Array.from(new Set(verifikator.map((e) => e.toLowerCase())));
  if (v.length >= 3) return v;
  return Array.from(new Set([...v, ...admin.map((e) => e.toLowerCase())]));
}

/**
 * Hitung hasil dari suara. Suara terakhir tiap orang yang berlaku; suara
 * orang di luar panel diabaikan. Abstain mengecilkan panel (mis. 3 orang,
 * 1 abstain → 2 sisanya harus sepakat). Mayoritas = floor(n/2)+1.
 */
export function hitungVerifikasi(semuaSuara: Suara[], panel: string[]): HitungVerifikasi {
  const anggota = new Set(panel.map((e) => e.toLowerCase()));
  const terakhir = new Map<string, Suara>();
  for (const s of [...semuaSuara].sort((a, b) => a.waktu.localeCompare(b.waktu))) {
    const e = s.email.toLowerCase();
    if (anggota.has(e)) terakhir.set(e, { ...s, email: e });
  }
  const suara = Array.from(terakhir.values());
  const layak = suara.filter((s) => s.keputusan === "Layak").length;
  const tidakLayak = suara.filter((s) => s.keputusan === "Tidak layak").length;
  const abstain = suara.filter((s) => s.keputusan === "Abstain").length;
  const efektif = Math.max(0, anggota.size - abstain);
  const dibutuhkan = efektif === 0 ? Infinity : Math.floor(efektif / 2) + 1;
  const hasil: HasilVerifikasi =
    layak >= dibutuhkan ? "Terverifikasi" : tidakLayak >= dibutuhkan ? "Ditolak" : "Menunggu";
  return {
    panel: Array.from(anggota),
    suara,
    layak,
    tidakLayak,
    abstain,
    dibutuhkan: Number.isFinite(dibutuhkan) ? dibutuhkan : 0,
    hasil,
  };
}

/** Kunci bulan "YYYY-MM" dari teks timestamp Sheet (WIB "DD/MM/YYYY ..."). */
export function monthKeyFromSheet(raw: string | undefined): string {
  const m = (raw ?? "").trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${m[2].padStart(2, "0")}`;
  }
  const iso = (raw ?? "").match(/^(\d{4})-(\d{2})/);
  return iso ? `${iso[1]}-${iso[2]}` : "";
}
