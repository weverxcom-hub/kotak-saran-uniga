import { bolehLihatSatgas, type Akses } from "@/lib/akses";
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
import { isKategoriSatgas, isWhistleblowerStatus } from "@/lib/whistleblower-config";

export type RekapWb = {
  rows: WhistleblowerRow[];
  total: number;
  totalAll: number;
  stats: WhistleblowerStats;
  tersembunyi: RingkasanTersembunyi | null;
  /** Jumlah per hasil verifikasi dari baris yang terlihat. */
  perHasil: Record<string, number>;
  /** Jumlah laporan kategori Satgas yang tidak boleh dibuka (null = boleh). */
  satgasTersembunyi: number | null;
};

/**
 * Laporan WB sesuai hak lihat:
 * - admin / panel WB: semua laporan + identitas pelapor + suara.
 * - pimpinan: hanya yang TERVERIFIKASI, identitas pelapor dikosongkan;
 *   yang menunggu/ditolak hanya jumlah (+ alasan penolakan).
 * - kategori Satgas (kekerasan seksual): HANYA satgas (atau admin selama
 *   belum ada satgas), lengkap dengan identitas, tanpa voting. Yang lain
 *   hanya melihat jumlahnya.
 */
export async function rekapWbUntuk(akses: Akses, filters: WhistleblowerFilters): Promise<RekapWb> {
  const all = await fetchWhistleblowerReports();
  const suara = await fetchSuara("wb");
  const lihatKs = bolehLihatSatgas(akses);
  const ks = all.filter((r) => isKategoriSatgas(r.kategori));
  const umum: WhistleblowerRow[] = all
    .filter((r) => !isKategoriSatgas(r.kategori))
    .map((r) => ({
      ...r,
      verifikasi: hitungVerifikasi(suara.get(r.caseId.toUpperCase()) ?? [], akses.panelWb),
    }));
  let visibleUmum: WhistleblowerRow[] = umum;
  let tersembunyi: RingkasanTersembunyi | null = null;
  if (!(akses.admin || akses.dalamPanelWb)) {
    if (akses.pimpinan) {
      const ditolak = umum.filter((r) => r.hasil === "Ditolak");
      tersembunyi = {
        menunggu: umum.filter((r) => r.hasil === "Menunggu").length,
        ditolak: ditolak.length,
        alasanDitolak: ditolak.flatMap((r) =>
          (r.verifikasi?.suara ?? [])
            .filter((s) => s.keputusan === "Tidak layak" && s.alasan)
            .map((s) => s.alasan),
        ),
      };
      visibleUmum = umum
        .filter((r) => r.hasil === "Terverifikasi")
        .map((r) => ({ ...r, nama: "", nim: "", kontak: "", verifikasi: undefined }));
    } else {
      // Hanya satgas: tidak melihat laporan WB umum sama sekali.
      visibleUmum = [];
    }
  }
  const tampil = new Map<string, WhistleblowerRow>();
  for (const r of visibleUmum) tampil.set(r.caseId, r);
  if (lihatKs) for (const r of ks) tampil.set(r.caseId, { ...r, verifikasi: undefined, satgas: true });
  // Urutan asli (Sheet) dipertahankan.
  const visible = all.map((r) => tampil.get(r.caseId)).filter((r): r is WhistleblowerRow => !!r);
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
    satgasTersembunyi: lihatKs ? null : ks.length,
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
