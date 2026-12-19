"use client";

import * as React from "react";
import { AlertCircle, Loader2, Plus, ShieldCheck, Trash2, UserCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import type { Peran } from "@/lib/saran-config";

type Pengguna = { email: string; peran: Peran; ditambahkan: string; oleh: string };
/** Pilihan di formulir; "keduanya" = dua baris peran untuk orang yang sama. */
type Pilihan = Peran | "keduanya";

const PERAN_LABEL: Record<Peran, { judul: string; info: string }> = {
  "verifikator-saran": {
    judul: "Verifikator saran",
    info: "Menilai setiap masukan: Layak / Tidak layak / Abstain. Mayoritas (2 dari 3) memutuskan.",
  },
  "verifikator-wb": {
    judul: "Verifikator WB",
    info: "Menilai laporan pelanggaran (Whistleblower), juga 2 dari 3. Hanya tim ini (dan admin) yang melihat identitas pelapor.",
  },
  pimpinan: {
    judul: "Pimpinan",
    info: "Hanya melihat masukan yang sudah terverifikasi dan mengisi tindak lanjutnya. Masukan yang ditolak hanya terlihat jumlah & alasannya.",
  },
  "satgas-ppkpt": {
    judul: "Satgas PPKPT",
    info: "Satu-satunya yang membuka laporan WB kategori Kekerasan/Pelecehan Seksual (lengkap dengan identitas), tanpa voting, dan memperbarui statusnya. Verifikator WB dan pimpinan hanya melihat jumlahnya. Selama belum ada Satgas, admin yang menangani.",
  },
};

export function PenggunaManager() {
  const [admin, setAdmin] = React.useState<string[]>([]);
  const [rows, setRows] = React.useState<Pengguna[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [email, setEmail] = React.useState("");
  const [peran, setPeran] = React.useState<Pilihan>("keduanya");

  const load = React.useCallback(async () => {
    setError(null);
    const res = await fetch("/api/admin/pengguna", { cache: "no-store" });
    const data = (await res.json().catch(() => null)) as
      | { admin?: string[]; pengguna?: Pengguna[]; error?: string }
      | null;
    if (!res.ok) {
      setError(data?.error ?? `Gagal memuat (${res.status}).`);
      return;
    }
    setAdmin(data?.admin ?? []);
    setRows(data?.pengguna ?? []);
  }, []);

  React.useEffect(() => {
    void load();
  }, [load]);

  const kirim = async (method: "POST" | "DELETE", body: { email: string; peran: Peran }) => {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/pengguna", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json().catch(() => null)) as
        | { pengguna?: Pengguna[]; error?: string }
        | null;
      if (!res.ok) {
        setError(data?.error ?? `Gagal (${res.status}).`);
        return false;
      }
      setRows(data?.pengguna ?? []);
      return true;
    } catch {
      setError("Tidak bisa terhubung ke server.");
      return false;
    } finally {
      setBusy(false);
    }
  };

  const onTambah = async (e: React.FormEvent) => {
    e.preventDefault();
    const daftar: Peran[] = peran === "keduanya" ? ["verifikator-saran", "verifikator-wb"] : [peran];
    let ok = true;
    for (const p of daftar) ok = (await kirim("POST", { email, peran: p })) && ok;
    if (ok) setEmail("");
  };

  const verifikator = (rows ?? []).filter((r) => r.peran === "verifikator-saran");
  const verifikatorWb = (rows ?? []).filter((r) => r.peran === "verifikator-wb");
  const satgas = (rows ?? []).filter((r) => r.peran === "satgas-ppkpt");
  const ket = (n: number, nama: string) =>
    n >= 3
      ? `${nama}: ${n} verifikator, diputus mayoritas (${Math.floor(n / 2) + 1} suara searah).`
      : `${nama}: verifikator baru ${n} orang, jadi admin ikut panel sampai ada 3.`;

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="mb-1 flex items-center gap-2 text-sm font-semibold text-foreground">
          <UserCog className="h-4 w-4 text-primary" /> Tambah pengguna
        </h2>
        <p className="mb-4 text-xs text-muted-foreground">
          Pengguna masuk lewat <b>Login dengan Google</b> memakai email ini. Perubahan berlaku dalam
          30 detik, tanpa perlu deploy ulang.
        </p>
        <form onSubmit={onTambah} className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_220px_auto] sm:items-end">
          <div>
            <Label htmlFor="pg-email" className="mb-1.5 block text-xs">
              Email Google
            </Label>
            <Input
              id="pg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@unigamalang.ac.id"
              disabled={busy}
            />
          </div>
          <div>
            <Label htmlFor="pg-peran" className="mb-1.5 block text-xs">
              Peran
            </Label>
            <Select
              id="pg-peran"
              value={peran}
              onChange={(e) => setPeran(e.target.value as Pilihan)}
              disabled={busy}
            >
              <option value="keduanya">Verifikator saran + WB</option>
              {(Object.keys(PERAN_LABEL) as Peran[]).map((p) => (
                <option key={p} value={p}>
                  {PERAN_LABEL[p].judul}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" variant="gradient" size="sm" disabled={busy || !email}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Tambah
          </Button>
        </form>
        <p className="mt-2 text-xs text-muted-foreground">
          {peran === "keduanya"
            ? "Satu orang menjadi verifikator Kotak Saran sekaligus Whistleblower (2 dari 3 di masing-masing). Disarankan bukan pejabat struktural, karena laporan pelanggaran bisa menyangkut pimpinan."
            : PERAN_LABEL[peran].info}
        </p>
        {error ? (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-destructive">
            <AlertCircle className="h-4 w-4" /> {error}
          </p>
        ) : null}
      </section>

      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5">
        <h2 className="mb-3 text-sm font-semibold text-foreground">Panel verifikator saat ini</h2>
        <p className="text-sm text-foreground">{ket(verifikator.length, "Kotak Saran")}</p>
        <p className="mt-1 text-sm text-foreground">{ket(verifikatorWb.length, "Whistleblower")}</p>
        <p className="mt-1 text-sm text-foreground">
          {satgas.length > 0
            ? `Satgas PPKPT: ${satgas.length} orang. Laporan kekerasan/pelecehan seksual hanya terbuka untuk mereka.`
            : "Satgas PPKPT: belum ada, jadi laporan kekerasan/pelecehan seksual ditangani admin."}
        </p>
      </section>

      <section className="rounded-2xl border border-border bg-card">
        <div className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground sm:px-5">
          Daftar pengguna
        </div>
        {rows === null && !error ? (
          <p className="flex items-center gap-2 px-4 py-8 text-sm text-muted-foreground sm:px-5">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat…
          </p>
        ) : (
          <ul className="divide-y divide-border">
            {admin.map((a) => (
              <li key={`admin-${a}`} className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{a}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  <ShieldCheck className="h-3 w-3" /> Admin
                </span>
                <span className="text-xs text-muted-foreground">diatur di Vercel</span>
              </li>
            ))}
            {(rows ?? []).map((r) => (
              <li key={`${r.email}-${r.peran}`} className="flex flex-wrap items-center gap-2 px-4 py-3 sm:px-5">
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{r.email}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-foreground">
                  {PERAN_LABEL[r.peran].judul}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Hapus ${r.email} sebagai ${PERAN_LABEL[r.peran].judul}?`)) {
                      void kirim("DELETE", { email: r.email, peran: r.peran });
                    }
                  }}
                  aria-label={`Hapus ${r.email}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
            {rows && rows.length === 0 ? (
              <li className="px-4 py-6 text-sm text-muted-foreground sm:px-5">
                Belum ada verifikator atau pimpinan.
              </li>
            ) : null}
          </ul>
        )}
      </section>
    </div>
  );
}
