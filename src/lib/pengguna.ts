import {
  appendRowFromColumnA,
  ensureTab,
  formatIndonesianTimestamp,
  getConfig,
  getSheetsClient,
} from "@/lib/sheets";
import { isPeran, type Peran } from "@/lib/saran-config";

/**
 * Daftar verifikator & pimpinan, dikelola admin dari panel
 * (/report/pengguna) dan disimpan di tab "Pengguna":
 *   A Email · B Peran · C Ditambahkan · D Oleh
 * Admin utama tetap dari env REPORT_ADMIN_EMAILS (tidak bisa dihapus dari panel).
 */
export const PENGGUNA_SHEET_NAME = "Pengguna";
const HEADERS = ["Email", "Peran", "Ditambahkan", "Oleh"];

export type Pengguna = { rowIndex: number; email: string; peran: Peran; ditambahkan: string; oleh: string };

let cache: { ts: number; rows: Pengguna[] } | null = null;
const TTL_MS = 30_000;

export function invalidatePenggunaCache() {
  cache = null;
}

export async function fetchPengguna(skipCache = false): Promise<Pengguna[]> {
  if (!skipCache && cache && Date.now() - cache.ts < TTL_MS) return cache.rows;
  const { sheetId } = getConfig();
  const sheets = getSheetsClient("read");
  let values: string[][] = [];
  try {
    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range: `'${PENGGUNA_SHEET_NAME}'!A2:D`,
    });
    values = (res.data.values as string[][] | undefined) ?? [];
  } catch (e) {
    const msg = e instanceof Error ? e.message.toLowerCase() : "";
    if (!(msg.includes("unable to parse range") || msg.includes("not found"))) throw e;
  }
  const rows: Pengguna[] = [];
  values.forEach((r, i) => {
    const email = String(r[0] ?? "").trim().toLowerCase();
    const peran = String(r[1] ?? "").trim();
    if (!email.includes("@") || !isPeran(peran)) return;
    rows.push({ rowIndex: i + 2, email, peran, ditambahkan: String(r[2] ?? ""), oleh: String(r[3] ?? "") });
  });
  cache = { ts: Date.now(), rows };
  return rows;
}

export async function tambahPengguna(email: string, peran: Peran, oleh: string): Promise<void> {
  const e = email.trim().toLowerCase();
  const existing = await fetchPengguna(true);
  if (existing.some((p) => p.email === e && p.peran === peran)) return;
  const { sheetId } = getConfig();
  const sheets = getSheetsClient("write");
  const tabId = await ensureTab(sheets, sheetId, PENGGUNA_SHEET_NAME, HEADERS);
  await appendRowFromColumnA(sheets, sheetId, tabId, [
    e,
    peran,
    formatIndonesianTimestamp(new Date()),
    oleh.toLowerCase(),
  ]);
  invalidatePenggunaCache();
}

export async function hapusPengguna(email: string, peran: Peran): Promise<boolean> {
  const e = email.trim().toLowerCase();
  const rows = await fetchPengguna(true);
  const target = rows.filter((p) => p.email === e && p.peran === peran);
  if (target.length === 0) return false;
  const { sheetId } = getConfig();
  const sheets = getSheetsClient("write");
  const tabId = await ensureTab(sheets, sheetId, PENGGUNA_SHEET_NAME, HEADERS);
  // Hapus dari baris paling bawah supaya nomor baris lain tidak bergeser.
  await sheets.spreadsheets.batchUpdate({
    spreadsheetId: sheetId,
    requestBody: {
      requests: target
        .map((p) => p.rowIndex)
        .sort((a, b) => b - a)
        .map((row) => ({
          deleteDimension: {
            range: { sheetId: tabId, dimension: "ROWS", startIndex: row - 1, endIndex: row },
          },
        })),
    },
  });
  invalidatePenggunaCache();
  return true;
}
