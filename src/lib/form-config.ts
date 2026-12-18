/**
 * Konfigurasi opsi form (peran) + tipe payload bersama.
 *
 * Catatan: dulu file ini juga menyimpan UNIT_OPTIONS hardcoded
 * (fakultas/prodi tertentu). Sekarang opsi unit/prodi disimpan secara
 * dinamis di tab "Units" pada Google Spreadsheet — lihat
 * `src/lib/units.ts` dan endpoint `/api/units`. Form publik akan
 * fetch list ini dari server saat load.
 */

/** Warga kampus. */
export const ROLE_INTERNAL = ["DOSEN", "MAHASISWA", "TENDIK"] as const;
/**
 * Pihak luar kampus: masyarakat juga boleh menyampaikan saran / laporan
 * (calon mahasiswa, orang tua, alumni, dll). Ditambah 18-12-2026.
 */
export const ROLE_EKSTERNAL = [
  "CALON MAHASISWA",
  "ORANG TUA / WALI",
  "ALUMNI",
  "MASYARAKAT UMUM",
] as const;
export const ROLE_OPTIONS = [...ROLE_INTERNAL, ...ROLE_EKSTERNAL] as const;
export type Role = (typeof ROLE_OPTIONS)[number];

/** True untuk peran pihak luar kampus (tidak punya NIM/NIDN/NIP). */
export function isPeranEksternal(role: string): boolean {
  return (ROLE_EKSTERNAL as readonly string[]).includes(role);
}

/** Kunci terjemahan deskripsi peran (namespace saranForm). */
export const ROLE_DESCR_KEY: Record<Role, string> = {
  DOSEN: "roleDosenDescr",
  MAHASISWA: "roleMahasiswaDescr",
  TENDIK: "roleTendikDescr",
  "CALON MAHASISWA": "roleCalonDescr",
  "ORANG TUA / WALI": "roleOrtuDescr",
  ALUMNI: "roleAlumniDescr",
  "MASYARAKAT UMUM": "roleUmumDescr",
};

export type AnonimChoice = "Ya" | "Tidak";

export type SuggestionPayload = {
  saudaraAdalah: Role | string;
  /** Fakultas yang dipilih. Untuk masukan tingkat fakultas, prodi boleh kosong. */
  fakultas: string;
  /** Prodi yang dipilih (opsional bila masukan tingkat fakultas saja). */
  prodi?: string;
  isAnonim: AnonimChoice;
  nama?: string;
  nim?: string;
  masukan: string;
  kronologi?: string;
  kontak?: string;
};
