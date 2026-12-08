import type { Akses } from "@/lib/akses";
import { hitungVerifikasi } from "@/lib/saran-config";
import type { RingkasanTersembunyi } from "@/lib/rekap-saran";
import {
  applyWhistleblowerFilters,
  computeWhistleblowerStats,
  fetchSuara,
  fetchWhistleblowerReports,
  type WhistleblowerFilters,
  type WhistleblowerRow,
  type WhistleblowerStats,
} from "@/lib/sheets";
import { isWhistleblowerStatus } from "@/lib/whistleblower-config";

export type RekapWb = {
  rows: WhistleblowerRow[];
  total: number;
  totalAll: number;
  stats: WhistleblowerStats;
  tersembunyi: RingkasanTersembunyi | null;
  /** Jumlah per hasil verifikasi dari baris yang terlihat. */
  perHasil: Record<string, number>;
};

/**
 * Laporan WB sesuai hak lihat:
 * - admin / panel WB: semua laporan + identitas pelapor + suara.
 * - pimpinan: hanya yang TERVERIFIKASI, identitas pelapor dikosongkan;
 *   yang menunggu/ditolak hanya jumlah (+ alasan penolakan).
 */
export async function rekapWbUntuk(akses: Akses, filters: WhistleblowerFilters): Promise<RekapWb> {
  const all = await fetchWhistleblowerReports();
  const suara = await fetchSuara("wb");
  const withVotes: WhistleblowerRow[] = all.map((r) => ({
    ...r,
    verifikasi: hitungVerifikasi(suara.get(r.caseId.toUpperCase()) ?? [], akses.panelWb),
  }));
  let visible = withVotes;
  let tersembunyi: RingkasanTersembunyi | null = null;
  if (!(akses.admin || akses.dalamPanelWb)) {
    const ditolak = withVotes.filter((r) => r.hasil === "Ditolak");
    tersembunyi = {
      menunggu: withVotes.filter((r) => r.hasil === "Menunggu").length,
      ditolak: ditolak.length,
      alasanDitolak: ditolak.flatMap((r) =>
        (r.verifikasi?.suara ?? [])
          .filter((s) => s.keputusan === "Tidak layak" && s.alasan)
          .map((s) => s.alasan),
      ),
    };
    visible = withVotes
      .filter((r) => r.hasil === "Terverifikasi")
      .map((r) => ({ ...r, nama: "", nim: "", kontak: "", verifikasi: undefined }));
  }
  const filtered = applyWhistleblowerFilters(visible, filters);
  const perHasil: Record<string, number> = {};
  for (const r of filtered) perHasil[r.hasil] = (perHasil[r.hasil] ?? 0) + 1;
  return {
    rows: filtered,
    total: filtered.length,
    totalAll: visible.length,
    stats: computeWhistleblowerStats(filtered),
    tersembunyi,
    perHasil,
  };
}

export function wbFiltersFromParams(sp: URLSearchParams): WhistleblowerFilters {
  const get = (k: string) => sp.get(k) ?? undefined;
  const mode = get("mode");
  const status = get("status");
  const hasil = get("hasil");
  return {
    q: get("q"),
    kategori: get("kategori"),
    unit: get("unit"),
    mode: mode === "Ya" || mode === "Tidak" || mode === "all" ? mode : undefined,
    status: status && (status === "all" || isWhistleblowerStatus(status)) ? status : undefined,
    hasil:
      hasil === "Menunggu" || hasil === "Terverifikasi" || hasil === "Ditolak" || hasil === "all"
        ? hasil
        : undefined,
    bulan: get("bulan"),
    dateFrom: get("dateFrom"),
    dateTo: get("dateTo"),
  };
}
