"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Search,
  Filter,
  Download,
  RefreshCw,
  Loader2,
  AlertCircle,
  Inbox,
  ShieldCheck,
  EyeOff,
  Users,
  Building2,
  ChevronLeft,
  ChevronRight,
  X,
  LogOut,
  Calendar,
  MessageSquareText,
  ChevronDown,
  CheckCircle2,
  Clock,
  Loader2 as Spinner,
  Save,
  ThumbsDown,
  ThumbsUp,
  MinusCircle,
  XCircle,
  Hourglass,
} from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import {
  KONDISI,
  TINDAK_LANJUT_STATUSES,
  type KeputusanVerifikator,
  type Kondisi,
  type TindakLanjutStatus,
} from "@/lib/saran-config";
import type { RingkasanTersembunyi } from "@/lib/rekap-saran";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { StatCard } from "@/components/report/stat-card";
import { BreakdownList } from "@/components/report/breakdown-list";
import { ROLE_OPTIONS } from "@/lib/form-config";
import type { SubmissionRow, Stats } from "@/lib/sheets";
import { cn } from "@/lib/utils";

const LOCALE_TAG: Record<string, string> = { id: "id-ID", en: "en-US" };

type UnitGroup = {
  fakultas: string;
  hasFacultyLevel: boolean;
  prodi: string[];
};

/** Flatten daftar unit ke string label gabungan untuk filter dropdown. */
function flattenUnitOptions(groups: UnitGroup[]): string[] {
  const out: string[] = [];
  for (const g of groups) {
    if (g.hasFacultyLevel) out.push(g.fakultas);
    for (const p of g.prodi) out.push(`${g.fakultas} — ${p}`);
  }
  return out;
}

type Filters = {
  q: string;
  role: string;
  unit: string;
  mode: "all" | "Ya" | "Tidak";
  dateFrom: string;
  dateTo: string;
  kondisi: "all" | Kondisi;
  bulan: string; // "" = semua, "YYYY-MM"
};

const DEFAULT_FILTERS: Filters = {
  q: "",
  role: "all",
  unit: "all",
  mode: "all",
  dateFrom: "",
  dateTo: "",
  kondisi: "all",
  bulan: "",
};

type AksesInfo = {
  email: string;
  admin: boolean;
  dalamPanel: boolean;
  pimpinan: boolean;
  panel: string[];
};

/** 24 bulan terakhir (WIB), terbaru dulu, untuk filter bulanan. */
function daftarBulan(): string[] {
  const now = new Date(Date.now() + 7 * 3600 * 1000);
  const out: string[] = [];
  for (let i = 0; i < 24; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    out.push(`${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`);
  }
  return out;
}

const KONDISI_VISUAL: Record<Kondisi, { cls: string; Icon: React.ComponentType<{ className?: string }> }> = {
  "Menunggu verifikasi": {
    cls: "border border-amber-300/50 bg-amber-100/70 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-100",
    Icon: Hourglass,
  },
  "Ditolak verifikator": {
    cls: "border border-rose-300/50 bg-rose-100/70 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-100",
    Icon: XCircle,
  },
  "Belum ditindaklanjuti": {
    cls: "border border-sky-300/50 bg-sky-100/70 text-sky-900 dark:border-sky-500/40 dark:bg-sky-500/15 dark:text-sky-100",
    Icon: Clock,
  },
  "Sedang ditindaklanjuti": {
    cls: "border border-primary/40 bg-primary/10 text-primary dark:bg-primary/20",
    Icon: Spinner,
  },
  Selesai: {
    cls: "border border-emerald-300/50 bg-emerald-100/70 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-100",
    Icon: CheckCircle2,
  },
  "Tidak dapat ditindaklanjuti": {
    cls: "border border-border bg-muted text-foreground",
    Icon: MinusCircle,
  },
};

function KondisiBadge({ kondisi }: { kondisi: Kondisi }) {
  const v = KONDISI_VISUAL[kondisi];
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium", v.cls)}>
      <v.Icon className="h-3 w-3" />
      {kondisi}
    </span>
  );
}

const PAGE_SIZE = 20;

type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | {
      kind: "ready";
      rows: SubmissionRow[];
      total: number;
      totalAll: number;
      stats: Stats;
      tersembunyi: RingkasanTersembunyi | null;
      akses: AksesInfo;
    };

function buildQuery(f: Filters): string {
  const sp = new URLSearchParams();
  if (f.q) sp.set("q", f.q);
  if (f.role !== "all") sp.set("role", f.role);
  if (f.unit !== "all") sp.set("unit", f.unit);
  if (f.mode !== "all") sp.set("mode", f.mode);
  if (f.dateFrom) sp.set("dateFrom", f.dateFrom);
  if (f.dateTo) sp.set("dateTo", f.dateTo);
  if (f.kondisi !== "all") sp.set("kondisi", f.kondisi);
  if (f.bulan) sp.set("bulan", f.bulan);
  return sp.toString();
}

function formatDateTime(iso: string, locale: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(LOCALE_TAG[locale] ?? "id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

function formatMonth(month: string, locale: string): string {
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return month;
  return new Intl.DateTimeFormat(LOCALE_TAG[locale] ?? "id-ID", {
    year: "numeric",
    month: "short",
  }).format(new Date(Date.UTC(y, m - 1, 1)));
}

export function ReportDashboard() {
  const t = useTranslations("adminReport");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const [filters, setFilters] = React.useState<Filters>(DEFAULT_FILTERS);
  const [pendingQ, setPendingQ] = React.useState("");
  const [load, setLoad] = React.useState<LoadState>({ kind: "idle" });
  const [page, setPage] = React.useState(0);
  const [openRow, setOpenRow] = React.useState<string | null>(null);
  const [unitOptions, setUnitOptions] = React.useState<string[]>([]);

  // Debounce pendingQ → filters.q
  React.useEffect(() => {
    const t = setTimeout(() => {
      setFilters((f) => (f.q === pendingQ ? f : { ...f, q: pendingQ }));
    }, 350);
    return () => clearTimeout(t);
  }, [pendingQ]);

  // Fetch daftar unit untuk filter dropdown.
  React.useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const res = await fetch("/api/units", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as { groups?: UnitGroup[] };
        if (!alive) return;
        setUnitOptions(flattenUnitOptions(data.groups ?? []));
      } catch {
        // diam saja — filter unit tetap menampilkan "Semua".
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const fetchData = React.useCallback(async () => {
    setLoad({ kind: "loading" });
    try {
      const qs = buildQuery(filters);
      const res = await fetch(`/api/report/list${qs ? `?${qs}` : ""}`, {
        cache: "no-store",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as
          | { error?: string }
          | null;
        setLoad({
          kind: "error",
          message: data?.error ?? t("errLoadData", { status: res.status }),
        });
        return;
      }
      const data = (await res.json()) as {
        rows: SubmissionRow[];
        total: number;
        totalAll: number;
        stats: Stats;
        tersembunyi: RingkasanTersembunyi | null;
        akses: AksesInfo;
      };
      setLoad({
        kind: "ready",
        rows: data.rows,
        total: data.total,
        totalAll: data.totalAll,
        stats: data.stats,
        tersembunyi: data.tersembunyi,
        akses: data.akses,
      });
      setPage(0);
    } catch (err) {
      setLoad({
        kind: "error",
        message:
          err instanceof Error ? err.message : tCommon("couldNotConnect"),
      });
    }
  }, [filters, t, tCommon]);

  React.useEffect(() => {
    void fetchData();
  }, [fetchData]);

  const onLogout = async () => {
    await fetch("/api/report/login", { method: "DELETE" });
    window.location.href = "/report/login";
  };

  const onExportCSV = () => {
    const qs = buildQuery(filters);
    window.location.href = `/api/report/export${qs ? `?${qs}` : ""}`;
  };

  const onResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setPendingQ("");
  };

  const hasActiveFilters =
    filters.q !== "" ||
    filters.role !== "all" ||
    filters.unit !== "all" ||
    filters.mode !== "all" ||
    filters.dateFrom !== "" ||
    filters.dateTo !== "" ||
    filters.kondisi !== "all" ||
    filters.bulan !== "";

  const akses = load.kind === "ready" ? load.akses : null;
  const kondisiOptions = KONDISI.filter(
    (k) => !(load.kind === "ready" && load.tersembunyi) || (k !== "Menunggu verifikasi" && k !== "Ditolak verifikator"),
  );
  const hitung = (k: Kondisi) =>
    load.kind === "ready" ? (load.stats.perKondisi[k] ?? 0).toLocaleString(LOCALE_TAG[locale] ?? "id-ID") : "—";

  // Setelah suara / tindak lanjut tersimpan, muat ulang supaya hitungan & kondisi segar.
  const onChanged = React.useCallback(() => {
    void fetchData();
  }, [fetchData]);

  const rows = load.kind === "ready" ? load.rows : [];
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages - 1);
  const pageRows = rows.slice(
    safePage * PAGE_SIZE,
    safePage * PAGE_SIZE + PAGE_SIZE,
  );

  const localeNumber = LOCALE_TAG[locale] ?? "id-ID";

  return (
    <div className="space-y-6">
      {/* Stats */}
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("totalMasukan")}
          value={
            load.kind === "ready"
              ? load.stats.total.toLocaleString(localeNumber)
              : "—"
          }
          hint={
            load.kind === "ready" && load.total !== load.totalAll
              ? t("fromTotal", {
                  total: load.totalAll.toLocaleString(localeNumber),
                })
              : undefined
          }
          icon={<Inbox className="h-5 w-5" />}
          accent="primary"
        />
        <StatCard
          label="Menunggu verifikasi"
          value={
            load.kind === "ready"
              ? (load.tersembunyi ? load.tersembunyi.menunggu : load.stats.perKondisi["Menunggu verifikasi"] ?? 0).toLocaleString(localeNumber)
              : "—"
          }
          hint={load.kind === "ready" && load.tersembunyi ? "hanya jumlah (isi dibuka setelah terverifikasi)" : undefined}
          icon={<Hourglass className="h-5 w-5" />}
          accent="warning"
        />
        <StatCard
          label="Sedang ditindaklanjuti"
          value={hitung("Sedang ditindaklanjuti")}
          hint={load.kind === "ready" ? `belum ditindaklanjuti: ${hitung("Belum ditindaklanjuti")}` : undefined}
          icon={<Spinner className="h-5 w-5" />}
          accent="primary"
        />
        <StatCard
          label="Selesai"
          value={hitung("Selesai")}
          hint={
            load.kind === "ready"
              ? `ditolak verifikator: ${(load.tersembunyi ? load.tersembunyi.ditolak : load.stats.perKondisi["Ditolak verifikator"] ?? 0).toLocaleString(localeNumber)}`
              : undefined
          }
          icon={<CheckCircle2 className="h-5 w-5" />}
          accent="success"
        />
      </section>

      {/* Filters */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-foreground">
          <Filter className="h-4 w-4 text-primary" />
          {t("filterTitle")}
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={onResetFilters}
              className="ml-auto inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
              {t("resetFilter")}
            </button>
          ) : null}
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-2">
            <Label htmlFor="q" className="mb-1.5 block text-xs">
              {t("search")}
            </Label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                id="q"
                value={pendingQ}
                onChange={(e) => setPendingQ(e.target.value)}
                placeholder={t("searchPlaceholderSaran")}
                className="pl-9"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="role" className="mb-1.5 block text-xs">
              {t("peran")}
            </Label>
            <Select
              id="role"
              value={filters.role}
              onChange={(e) =>
                setFilters((f) => ({ ...f, role: e.target.value }))
              }
            >
              <option value="all">{tCommon("all")}</option>
              {ROLE_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="unit" className="mb-1.5 block text-xs">
              {t("unit")}
            </Label>
            <Select
              id="unit"
              value={filters.unit}
              onChange={(e) =>
                setFilters((f) => ({ ...f, unit: e.target.value }))
              }
            >
              <option value="all">{tCommon("all")}</option>
              {unitOptions.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="mode" className="mb-1.5 block text-xs">
              {t("mode")}
            </Label>
            <Select
              id="mode"
              value={filters.mode}
              onChange={(e) =>
                setFilters((f) => ({
                  ...f,
                  mode: e.target.value as Filters["mode"],
                }))
              }
            >
              <option value="all">{tCommon("all")}</option>
              <option value="Tidak">{tCommon("identitas")}</option>
              <option value="Ya">{tCommon("anonim")}</option>
            </Select>
          </div>

          <div>
            <Label htmlFor="bulan" className="mb-1.5 block text-xs">
              Bulan
            </Label>
            <Select
              id="bulan"
              value={filters.bulan}
              onChange={(e) => setFilters((f) => ({ ...f, bulan: e.target.value }))}
            >
              <option value="">{tCommon("all")}</option>
              {daftarBulan().map((m) => (
                <option key={m} value={m}>
                  {new Intl.DateTimeFormat(LOCALE_TAG[locale] ?? "id-ID", { month: "long", year: "numeric" }).format(
                    new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)) - 1, 1)),
                  )}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="kondisi" className="mb-1.5 block text-xs">
              Kondisi
            </Label>
            <Select
              id="kondisi"
              value={filters.kondisi}
              onChange={(e) => setFilters((f) => ({ ...f, kondisi: e.target.value as Filters["kondisi"] }))}
            >
              <option value="all">{tCommon("all")}</option>
              {kondisiOptions.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <Label htmlFor="from" className="mb-1.5 block text-xs">
              {t("dateFrom")}
            </Label>
            <Input
              id="from"
              type="date"
              value={filters.dateFrom}
              onChange={(e) =>
                setFilters((f) => ({ ...f, dateFrom: e.target.value }))
              }
            />
          </div>
          <div>
            <Label htmlFor="to" className="mb-1.5 block text-xs">
              {t("dateTo")}
            </Label>
            <Input
              id="to"
              type="date"
              value={filters.dateTo}
              onChange={(e) =>
                setFilters((f) => ({ ...f, dateTo: e.target.value }))
              }
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={fetchData}
            disabled={load.kind === "loading"}
          >
            <RefreshCw
              className={cn(
                "h-4 w-4",
                load.kind === "loading" && "animate-spin",
              )}
            />
            {t("reload")}
          </Button>
          <Button
            type="button"
            variant="gradient"
            size="sm"
            onClick={onExportCSV}
            disabled={load.kind !== "ready" || load.total === 0}
            className="ml-auto"
          >
            <Download className="h-4 w-4" />
            {t("exportCsv")}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onLogout}
          >
            <LogOut className="h-4 w-4" />
            {t("keluar")}
          </Button>
        </div>
      </section>

      {load.kind === "ready" && load.tersembunyi ? (
        <section className="rounded-2xl border border-border bg-card p-4 text-sm sm:p-5">
          <p className="text-foreground">
            Panel ini hanya menampilkan masukan yang <b>sudah terverifikasi</b>.{" "}
            {load.tersembunyi.menunggu} masukan masih menunggu verifikasi dan{" "}
            {load.tersembunyi.ditolak} ditolak verifikator.
          </p>
          {load.tersembunyi.alasanDitolak.length > 0 ? (
            <details className="mt-2">
              <summary className="cursor-pointer text-xs font-medium text-muted-foreground">
                Alasan penolakan ({load.tersembunyi.alasanDitolak.length})
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-foreground">
                {load.tersembunyi.alasanDitolak.map((a, i) => (
                  <li key={i}>{a}</li>
                ))}
              </ul>
            </details>
          ) : null}
        </section>
      ) : null}

      {akses && akses.dalamPanel ? (
        <p className="rounded-xl border border-amber-300/50 bg-amber-50/60 px-4 py-3 text-xs text-amber-950 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-100">
          Anda anggota panel verifikator ({akses.panel.length} orang). Buka masukan berstatus
          &ldquo;Menunggu verifikasi&rdquo; lalu pilih Layak / Tidak layak / Abstain. Masukan diputus oleh
          mayoritas panel.
        </p>
      ) : null}

      {/* Breakdown */}
      {load.kind === "ready" && load.stats.total > 0 ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <BreakdownList
            title="Per Kondisi"
            items={Object.entries(load.stats.perKondisi)}
            total={load.stats.total}
          />
          <BreakdownList
            title="Per Bulan"
            items={load.stats.perMonth
              .slice()
              .reverse()
              .map(({ month, count }) => [formatMonth(month, locale), count] as [string, number])}
            total={load.stats.total}
          />
          <BreakdownList
            title={t("perRole")}
            items={Object.entries(load.stats.perRole)}
            total={load.stats.total}
          />
          <BreakdownList
            title={t("perUnit")}
            items={Object.entries(load.stats.perUnit)}
            total={load.stats.total}
          />
        </section>
      ) : null}

      {/* Table */}
      <section className="rounded-2xl border border-border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3 sm:px-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MessageSquareText className="h-4 w-4 text-primary" />
            {t("daftarMasukan")}
            {load.kind === "ready" ? (
              <span className="ml-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                {load.total}
              </span>
            ) : null}
          </h2>
          {load.kind === "ready" && rows.length > 0 ? (
            <p className="text-xs text-muted-foreground">
              {t("pageOf", { current: safePage + 1, total: totalPages })}
            </p>
          ) : null}
        </div>

        {load.kind === "loading" ? (
          <div className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            {t("loadingFromSheets")}
          </div>
        ) : load.kind === "error" ? (
          <div className="m-4 flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="space-y-2">
              <p className="font-medium">{t("cantLoadData")}</p>
              <p className="text-destructive/90">{load.message}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={fetchData}
                className="border-destructive/30 text-destructive hover:bg-destructive/10"
              >
                <RefreshCw className="h-4 w-4" />
                {tCommon("tryAgain")}
              </Button>
            </div>
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 px-4 py-16 text-center">
            <Inbox className="h-10 w-10 text-muted-foreground/60" />
            <p className="text-sm font-medium text-foreground">
              {t("saranNoMatch")}
            </p>
            <p className="text-xs text-muted-foreground">
              {hasActiveFilters
                ? t("relaxFilter")
                : t("saranNoneAll")}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/30 text-xs uppercase tracking-wider text-muted-foreground">
                    <th className="px-4 py-3 text-left font-medium">{t("thWaktu")}</th>
                    <th className="px-4 py-3 text-left font-medium">Kondisi</th>
                    <th className="px-4 py-3 text-left font-medium">{t("thPeran")}</th>
                    <th className="px-4 py-3 text-left font-medium">
                      {t("thUnit")}
                    </th>
                    <th className="px-4 py-3 text-left font-medium">{t("thMode")}</th>
                    <th className="px-4 py-3 text-left font-medium">{t("thNama")}</th>
                    <th className="px-4 py-3 text-left font-medium">{t("thMasukan")}</th>
                  </tr>
                </thead>
                <tbody>
                  {pageRows.map((r) => {
                    const isAnonim = /ya|anonim/i.test(r.isAnonim);
                    const key = `${r.rowIndex}`;
                    const open = openRow === key;
                    return (
                      <React.Fragment key={key}>
                        <tr
                          className="cursor-pointer border-b border-border/60 transition hover:bg-muted/30"
                          onClick={() => setOpenRow(open ? null : key)}
                          aria-expanded={open}
                          data-detail-toggle
                        >
                          <td className="px-4 py-3 text-xs tabular-nums text-muted-foreground">
                            {formatDateTime(r.timestamp, locale)}
                          </td>
                          <td className="px-4 py-3">
                            <KondisiBadge kondisi={r.kondisi} />
                          </td>
                          <td className="px-4 py-3">
                            <RoleBadge role={r.saudaraAdalah} />
                          </td>
                          <td className="px-4 py-3 max-w-[16ch] truncate text-foreground">
                            {r.unitKerja || "—"}
                          </td>
                          <td className="px-4 py-3">
                            {isAnonim ? (
                              <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent-ink">
                                <EyeOff className="h-3 w-3" /> {tCommon("anonim")}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                                <ShieldCheck className="h-3 w-3" /> {tCommon("identitas")}
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3 text-foreground">
                            {isAnonim ? (
                              <span className="text-muted-foreground">
                                {t("anonimLabel")}
                              </span>
                            ) : (
                              r.nama || "—"
                            )}
                          </td>
                          <td className="max-w-[40ch] px-4 py-3">
                            <p className="line-clamp-2 text-foreground">
                              {r.masukan || "—"}
                            </p>
                          </td>
                        </tr>
                        {open ? (
                          <tr className="bg-muted/20">
                            <td colSpan={7} className="px-4 py-4">
                              <DetailPanel row={r} akses={akses} onChanged={onChanged} />
                            </td>
                          </tr>
                        ) : null}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <ul className="divide-y divide-border md:hidden">
              {pageRows.map((r) => {
                const isAnonim = /ya|anonim/i.test(r.isAnonim);
                const key = `${r.rowIndex}`;
                const open = openRow === key;
                return (
                  <li key={key} className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => setOpenRow(open ? null : key)}
                      aria-expanded={open}
                      data-detail-toggle
                      className="flex w-full flex-col gap-2 text-left"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <KondisiBadge kondisi={r.kondisi} />
                          <RoleBadge role={r.saudaraAdalah} />
                          {isAnonim ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent-ink">
                              <EyeOff className="h-3 w-3" /> {tCommon("anonim")}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2 py-0.5 text-xs font-medium text-success">
                              <ShieldCheck className="h-3 w-3" /> {tCommon("identitas")}
                            </span>
                          )}
                        </div>
                        <ChevronDown
                          className={cn(
                            "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                            open && "rotate-180",
                          )}
                        />
                      </div>
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-xs text-muted-foreground">
                        <span className="font-medium text-foreground">
                          {isAnonim ? t("anonimLabel") : r.nama || "—"}
                        </span>
                        <span>·</span>
                        <span className="truncate">{r.unitKerja || "—"}</span>
                      </div>
                      <p
                        className={cn(
                          "text-sm text-foreground",
                          !open && "line-clamp-2",
                        )}
                      >
                        {r.masukan || "—"}
                      </p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {formatDateTime(r.timestamp, locale)}
                      </p>
                    </button>
                    {open ? (
                      <div className="mt-3 rounded-lg border border-border bg-background/60 p-3">
                        <DetailPanel row={r} akses={akses} onChanged={onChanged} />
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {/* Pagination */}
            {totalPages > 1 ? (
              <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3 sm:px-5">
                <p className="text-xs text-muted-foreground">
                  {t.rich("showing", {
                    from: safePage * PAGE_SIZE + 1,
                    to: Math.min((safePage + 1) * PAGE_SIZE, rows.length),
                    total: rows.length,
                  })}
                </p>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={safePage === 0}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="hidden sm:inline">{t("prev")}</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      setPage((p) => Math.min(totalPages - 1, p + 1))
                    }
                    disabled={safePage >= totalPages - 1}
                  >
                    <span className="hidden sm:inline">{t("nextPage")}</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ) : null}
          </>
        )}
      </section>
    </div>
  );
}

function RoleBadge({ role }: { role: string }) {
  const t = useTranslations("adminReport");
  if (!role)
    return (
      <span className="text-xs text-muted-foreground">{t("belumDiisi")}</span>
    );
  const palette: Record<string, string> = {
    DOSEN: "bg-primary/10 text-primary",
    MAHASISWA: "bg-accent/10 text-accent-ink",
    TENDIK: "bg-success/10 text-success",
  };
  const cls = palette[role] ?? "bg-muted text-foreground";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
        cls,
      )}
    >
      <Users className="h-3 w-3" />
      {role}
    </span>
  );
}

function DetailPanel({
  row,
  akses,
  onChanged,
}: {
  row: SubmissionRow;
  akses: AksesInfo | null;
  onChanged: () => void;
}) {
  const t = useTranslations("adminReport");
  const tCommon = useTranslations("common");
  const locale = useLocale();
  const isAnonim = /ya|anonim/i.test(row.isAnonim);
  return (
    <div className="space-y-4">
    <dl className="grid gap-3 text-sm sm:grid-cols-2">
      <Field label="ID" value={<span className="font-mono text-xs">{row.id || "—"}</span>} />
      <Field label="Kondisi" value={<KondisiBadge kondisi={row.kondisi} />} />
      <Field label={t("dWaktuMasuk")} value={formatDateTime(row.timestamp, locale)} />
      <Field
        label={t("dMode")}
        value={
          isAnonim ? (
            <span className="text-accent-ink">{tCommon("anonim")}</span>
          ) : (
            <span className="text-success">{tCommon("identitas")}</span>
          )
        }
      />
      <Field label={t("dPeran")} value={row.saudaraAdalah || "—"} />
      <Field
        label={t("dUnit")}
        value={
          <span className="inline-flex items-center gap-1.5">
            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
            {row.unitKerja || "—"}
          </span>
        }
      />
      {!isAnonim ? (
        <>
          <Field label={t("dNama")} value={row.nama || "—"} />
          <Field label={t("dNim")} value={row.nim || "—"} />
        </>
      ) : null}
      <Field
        label={t("dMasukan")}
        value={row.masukan || "—"}
        className="sm:col-span-2"
      />
      {row.kronologi ? (
        <Field
          label={t("dKronologi")}
          value={row.kronologi}
          className="sm:col-span-2"
        />
      ) : null}
      {row.kontak ? (
        <Field
          label={t("dKontak")}
          value={row.kontak}
          className="sm:col-span-2"
        />
      ) : null}
      {row.catatan ? (
        <Field label="Catatan tindak lanjut" value={row.catatan} className="sm:col-span-2" />
      ) : null}
    </dl>
    {row.verifikasi && akses && (akses.admin || akses.dalamPanel) ? (
      <VerifikasiPanel row={row} akses={akses} onChanged={onChanged} />
    ) : null}
    {row.hasil === "Terverifikasi" && akses && (akses.admin || akses.pimpinan) ? (
      <TindakLanjutEditor row={row} onChanged={onChanged} />
    ) : null}
    </div>
  );
}

type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved" } | { kind: "error"; message: string };

function VerifikasiPanel({
  row,
  akses,
  onChanged,
}: {
  row: SubmissionRow;
  akses: AksesInfo;
  onChanged: () => void;
}) {
  const v = row.verifikasi!;
  const mine = v.suara.find((s) => s.email === akses.email);
  const [alasan, setAlasan] = React.useState(mine?.alasan ?? "");
  const [save, setSave] = React.useState<SaveState>({ kind: "idle" });
  const bisaPilih = akses.dalamPanel && row.hasil === "Menunggu";

  const pilih = async (keputusan: KeputusanVerifikator) => {
    if (keputusan !== "Layak" && alasan.trim().length < 5) {
      setSave({ kind: "error", message: "Tulis alasan singkat dulu (minimal 5 karakter)." });
      return;
    }
    setSave({ kind: "saving" });
    try {
      const res = await fetch(`/api/admin/saran/${encodeURIComponent(row.id)}/suara`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keputusan, alasan }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setSave({ kind: "error", message: data?.error ?? `Gagal (${res.status}).` });
        return;
      }
      setSave({ kind: "saved" });
      onChanged();
    } catch {
      setSave({ kind: "error", message: "Tidak bisa terhubung ke server." });
    }
  };

  return (
    <section className="rounded-xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Verifikasi</p>
        <p className="text-xs text-muted-foreground">
          Layak {v.layak} · Tidak layak {v.tidakLayak} · Abstain {v.abstain} · perlu {v.dibutuhkan} suara searah
          dari {v.panel.length} anggota panel
        </p>
      </div>
      {v.suara.length > 0 ? (
        <ul className="mt-3 space-y-1 text-xs text-foreground">
          {v.suara.map((s) => (
            <li key={s.email}>
              <b>{s.email}</b>: {s.keputusan}
              {s.alasan ? ` — ${s.alasan}` : ""}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-xs text-muted-foreground">Belum ada suara.</p>
      )}
      {bisaPilih ? (
        <div className="mt-3 space-y-2">
          <Label htmlFor={`alasan-${row.id}`} className="block text-xs">
            Alasan <span className="font-normal text-muted-foreground">(wajib untuk Tidak layak / Abstain)</span>
          </Label>
          <Textarea
            id={`alasan-${row.id}`}
            value={alasan}
            onChange={(e) => setAlasan(e.target.value)}
            rows={2}
            maxLength={1000}
            placeholder="mis. isi masuk akal dan bisa dicek; atau: spam / tidak terkait kampus; atau: saya disebut dalam laporan"
            disabled={save.kind === "saving"}
          />
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="gradient" onClick={() => void pilih("Layak")} disabled={save.kind === "saving"}>
              <ThumbsUp className="h-4 w-4" /> Layak
            </Button>
            <Button type="button" size="sm" variant="outline" onClick={() => void pilih("Tidak layak")} disabled={save.kind === "saving"}>
              <ThumbsDown className="h-4 w-4" /> Tidak layak
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => void pilih("Abstain")} disabled={save.kind === "saving"}>
              <MinusCircle className="h-4 w-4" /> Abstain
            </Button>
            {mine ? <span className="text-xs text-muted-foreground">Suara Anda: {mine.keputusan} (boleh diubah sebelum diputus)</span> : null}
            {save.kind === "saving" ? <Spinner className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
            {save.kind === "error" ? <span className="text-xs font-medium text-destructive">{save.message}</span> : null}
          </div>
        </div>
      ) : row.hasil !== "Menunggu" ? (
        <p className="mt-3 text-xs font-medium text-foreground">
          Diputus: {row.hasil}
          {row.waktuVerifikasi ? ` (${new Date(row.waktuVerifikasi).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })})` : ""}
        </p>
      ) : null}
    </section>
  );
}

function TindakLanjutEditor({ row, onChanged }: { row: SubmissionRow; onChanged: () => void }) {
  const [status, setStatus] = React.useState<TindakLanjutStatus>(row.tindakLanjut);
  const [catatan, setCatatan] = React.useState(row.catatan);
  const [save, setSave] = React.useState<SaveState>({ kind: "idle" });
  const dirty = status !== row.tindakLanjut || catatan !== row.catatan;

  const simpan = async () => {
    setSave({ kind: "saving" });
    try {
      const res = await fetch(`/api/admin/saran/${encodeURIComponent(row.id)}/tindak-lanjut`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, catatan }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setSave({ kind: "error", message: data?.error ?? `Gagal (${res.status}).` });
        return;
      }
      setSave({ kind: "saved" });
      onChanged();
    } catch {
      setSave({ kind: "error", message: "Tidak bisa terhubung ke server." });
    }
  };

  return (
    <section className="rounded-xl border border-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Tindak lanjut</p>
        <p className="text-xs text-muted-foreground">
          Diperbarui:{" "}
          {row.statusUpdatedAt
            ? new Date(row.statusUpdatedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })
            : "—"}
        </p>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,260px)_minmax(0,1fr)]">
        <div>
          <Label htmlFor={`tl-${row.id}`} className="mb-1.5 block text-xs">
            Status
          </Label>
          <Select
            id={`tl-${row.id}`}
            value={status}
            onChange={(e) => setStatus(e.target.value as TindakLanjutStatus)}
            disabled={save.kind === "saving"}
          >
            {TINDAK_LANJUT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor={`tl-catatan-${row.id}`} className="mb-1.5 block text-xs">
            Catatan tindak lanjut <span className="font-normal text-muted-foreground">(internal)</span>
          </Label>
          <Textarea
            id={`tl-catatan-${row.id}`}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="mis. sudah diteruskan ke Pascasarjana, rapat 10/12, jawaban resmi dikirim …"
            disabled={save.kind === "saving"}
          />
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Button type="button" variant="gradient" size="sm" onClick={() => void simpan()} disabled={!dirty || save.kind === "saving"}>
          {save.kind === "saving" ? <Spinner className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Simpan
        </Button>
        {save.kind === "saved" ? <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">Tersimpan</span> : null}
        {save.kind === "error" ? <span className="text-xs font-medium text-destructive">{save.message}</span> : null}
      </div>
    </section>
  );
}

function Field({
  label,
  value,
  className,
}: {
  label: string;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-0.5", className)}>
      <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </dt>
      <dd className="whitespace-pre-wrap break-words text-foreground">
        {value}
      </dd>
    </div>
  );
}
