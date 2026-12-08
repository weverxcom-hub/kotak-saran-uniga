import type { Akses } from "@/lib/akses";
import { bolehLihatSemua } from "@/lib/akses";
import { hitungVerifikasi } from "@/lib/saran-config";
import {
  applyFilters,
  assignMissingSaranIds,
  computeStats,
  fetchSubmissions,
  fetchSuara,
  type Filters,
  type Stats,
  type SubmissionRow,
} from "@/lib/sheets";

export type RingkasanTersembunyi = {
  menunggu: number;
  ditolak: number;
  /** Alasan "Tidak layak" dari masukan yang ditolak (tanpa isi masukan). */
  alasanDitolak: string[];
};

export type Rekap = {
  rows: SubmissionRow[];
  total: number;
  totalAll: number;
  stats: Stats;
  /** Untuk pimpinan: yang tidak boleh dibuka hanya diringkas. */
  tersembunyi: RingkasanTersembunyi | null;
};

/** Semua masukan (dengan ID) + hasil hitung suara, sesuai hak lihat. */
export async function rekapUntuk(akses: Akses, filters: Filters): Promise<Rekap> {
  let all = await fetchSubmissions();
  if (await assignMissingSaranIds(all)) all = await fetchSubmissions();
  const suara = await fetchSuara("saran");
  const withVotes: SubmissionRow[] = all.map((r) => ({
    ...r,
    verifikasi: hitungVerifikasi(suara.get(r.id.toUpperCase()) ?? [], akses.panel),
  }));

  let visible = withVotes;
  let tersembunyi: RingkasanTersembunyi | null = null;
  if (!bolehLihatSemua(akses)) {
    visible = withVotes.filter((r) => r.hasil === "Terverifikasi");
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
    // Pimpinan tidak perlu tahu siapa verifikator memilih apa.
    visible = visible.map((r) => ({ ...r, verifikasi: undefined }));
  }
  const filtered = applyFilters(visible, filters);
  return {
    rows: filtered,
    total: filtered.length,
    totalAll: visible.length,
    stats: computeStats(filtered),
    tersembunyi,
  };
}

export function filtersFromParams(sp: URLSearchParams): Filters {
  const get = (k: string) => sp.get(k) ?? undefined;
  const mode = get("mode");
  return {
    q: get("q"),
    role: get("role"),
    unit: get("unit"),
    mode: mode === "Ya" || mode === "Tidak" || mode === "all" ? mode : undefined,
    dateFrom: get("dateFrom"),
    dateTo: get("dateTo"),
    kondisi: (get("kondisi") as Filters["kondisi"]) ?? undefined,
    bulan: get("bulan"),
  };
}
