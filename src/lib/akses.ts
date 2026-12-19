import { cookies } from "next/headers";
import { adminEmails, isAdminEmail } from "@/lib/admin-access";
import { readSessionEmail, SESSION_COOKIE_NAME } from "@/lib/auth";
import { fetchPengguna } from "@/lib/pengguna";
import { panelVerifikator } from "@/lib/saran-config";

/**
 * Hak akses panel:
 * - admin       : REPORT_ADMIN_EMAILS. Semua fitur + kelola pengguna;
 *                 ikut panel verifikator selama verifikator < 3.
 * - verifikator : menilai masukan saran (Layak/Tidak layak/Abstain).
 * - pimpinan    : hanya melihat masukan TERVERIFIKASI & mengisi tindak
 *                 lanjut; masukan ditolak hanya jumlah + alasannya.
 * - satgas      : satu-satunya yang membuka laporan WB kategori kekerasan/
 *                 pelecehan seksual. Selama belum ada satgas, admin yang
 *                 menanganinya supaya laporan tidak terlantar.
 */
export type Akses = {
  email: string;
  admin: boolean;
  verifikator: boolean;
  pimpinan: boolean;
  /** Anggota panel verifikasi SARAN (termasuk admin bila perlu). */
  panel: string[];
  /** Apakah orang ini anggota panel saran. */
  dalamPanel: boolean;
  /** Panel verifikasi WHISTLEBLOWER (peran terpisah, orangnya boleh sama). */
  panelWb: string[];
  dalamPanelWb: boolean;
  /** Pemegang peran satgas-ppkpt. */
  satgas: boolean;
  /** Sudah ada minimal satu satgas terdaftar. */
  satgasAda: boolean;
};

export async function aksesUntuk(email: string | null | undefined): Promise<Akses | null> {
  if (!email) return null;
  const e = email.trim().toLowerCase();
  const admin = isAdminEmail(e);
  let pengguna: Awaited<ReturnType<typeof fetchPengguna>> = [];
  try {
    pengguna = await fetchPengguna();
  } catch (err) {
    // Sheet tidak terbaca: admin tetap bisa masuk, peran lain ditolak.
    if (!admin) throw err;
  }
  const verifikatorList = pengguna.filter((p) => p.peran === "verifikator-saran").map((p) => p.email);
  const verifikator = verifikatorList.includes(e);
  const wbList = pengguna.filter((p) => p.peran === "verifikator-wb").map((p) => p.email);
  const pimpinan = pengguna.some((p) => p.peran === "pimpinan" && p.email === e);
  const satgasList = pengguna.filter((p) => p.peran === "satgas-ppkpt").map((p) => p.email);
  const satgas = satgasList.includes(e);
  if (!admin && !verifikator && !pimpinan && !satgas && !wbList.includes(e)) return null;
  const panel = panelVerifikator(verifikatorList, adminEmails());
  const panelWb = panelVerifikator(wbList, adminEmails());
  return {
    email: e,
    admin,
    verifikator,
    pimpinan,
    panel,
    dalamPanel: panel.includes(e),
    panelWb,
    dalamPanelWb: panelWb.includes(e),
    satgas,
    satgasAda: satgasList.length > 0,
  };
}

/** Akses dari cookie sesi saat ini (null = belum login / tidak berhak). */
export async function aksesSekarang(): Promise<Akses | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  return aksesUntuk(readSessionEmail(token));
}

/** Boleh melihat isi masukan yang belum/ tidak terverifikasi. */
export function bolehLihatSemua(a: Akses): boolean {
  return a.admin || a.dalamPanel;
}

/** Boleh membuka rekap saran / rekap WB. */
export function bolehSaran(a: Akses): boolean {
  return a.admin || a.dalamPanel || a.pimpinan;
}
export function bolehWb(a: Akses): boolean {
  return a.admin || a.dalamPanelWb || a.pimpinan || a.satgas;
}
/** Boleh membuka & menangani laporan kategori Satgas (kekerasan seksual). */
export function bolehLihatSatgas(a: Pick<Akses, "admin" | "satgas" | "satgasAda">): boolean {
  return a.satgas || (a.admin && !a.satgasAda);
}
