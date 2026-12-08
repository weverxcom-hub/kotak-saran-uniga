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
 */
export type Akses = {
  email: string;
  admin: boolean;
  verifikator: boolean;
  pimpinan: boolean;
  /** Anggota panel verifikasi saat ini (termasuk admin bila perlu). */
  panel: string[];
  /** Apakah orang ini anggota panel. */
  dalamPanel: boolean;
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
  const pimpinan = pengguna.some((p) => p.peran === "pimpinan" && p.email === e);
  if (!admin && !verifikator && !pimpinan) return null;
  const panel = panelVerifikator(verifikatorList, adminEmails());
  return { email: e, admin, verifikator, pimpinan, panel, dalamPanel: panel.includes(e) };
}

/** Akses dari cookie sesi saat ini (null = belum login / tidak berhak). */
export async function aksesSekarang(): Promise<Akses | null> {
  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  return aksesUntuk(readSessionEmail(token));
}

/** Boleh melihat isi masukan yang belum/ tidak terverifikasi. */
export function bolehLihatSemua(a: Akses): boolean {
  return a.admin || a.dalamPanel;
}
