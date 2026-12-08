/**
 * Status tindak lanjut untuk masukan Saran & Kritik. Modul ini aman di-import
 * dari komponen "use client" (tanpa googleapis).
 *
 * Sel status kosong di Sheet (kiriman lama / belum disentuh) dibaca "Baru".
 */
export const SARAN_STATUSES = [
  "Baru",
  "Sedang ditindaklanjuti",
  "Selesai",
  "Ditolak / Tidak relevan",
] as const;

export type SaranStatus = (typeof SARAN_STATUSES)[number];

export function isSaranStatus(v: unknown): v is SaranStatus {
  return (
    typeof v === "string" && (SARAN_STATUSES as readonly string[]).includes(v)
  );
}

/** Baca isi sel status secara longgar (kosong/typo → status terdekat). */
export function normalizeSaranStatus(raw: string | undefined): SaranStatus {
  const s = (raw ?? "").trim();
  if (!s) return "Baru";
  if (isSaranStatus(s)) return s;
  const l = s.toLowerCase();
  if (l.includes("selesai")) return "Selesai";
  if (l.includes("tolak") || l.includes("tidak relevan")) return "Ditolak / Tidak relevan";
  if (l.includes("tindak") || l.includes("proses")) return "Sedang ditindaklanjuti";
  return "Baru";
}

/**
 * Kunci bulan "YYYY-MM" dari timestamp Sheet. Format Sheet = WIB
 * "DD/MM/YYYY HH:mm:ss"; diambil langsung dari teksnya supaya tidak
 * bergeser karena zona waktu server.
 */
export function monthKeyFromSheet(raw: string | undefined): string {
  const m = (raw ?? "").trim().match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
  if (m) {
    const y = m[3].length === 2 ? `20${m[3]}` : m[3];
    return `${y}-${m[2].padStart(2, "0")}`;
  }
  const iso = (raw ?? "").match(/^(\d{4})-(\d{2})/);
  return iso ? `${iso[1]}-${iso[2]}` : "";
}
