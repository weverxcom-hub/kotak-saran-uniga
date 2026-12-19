"use client";

import * as React from "react";
import { Loader2, MinusCircle, ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type {
  HasilVerifikasi,
  HitungVerifikasi,
  KeputusanVerifikator,
} from "@/lib/saran-config";

export type AksesInfo = {
  email: string;
  admin: boolean;
  dalamPanel: boolean;
  pimpinan: boolean;
  panel: string[];
  /** Boleh menangani laporan kategori Satgas PPKPT (hanya panel WB). */
  satgas?: boolean;
};

type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "error"; message: string };

/**
 * Kotak verifikasi (dipakai rekap saran & whistleblower): ringkasan suara,
 * dan tombol Layak / Tidak layak / Abstain untuk anggota panel.
 */
export function VerifikasiPanel({
  endpoint,
  inputId,
  verifikasi,
  hasil,
  waktuVerifikasi,
  akses,
  onChanged,
}: {
  /** URL POST suara, mis. /api/admin/saran/<id>/suara */
  endpoint: string;
  inputId: string;
  verifikasi: HitungVerifikasi;
  hasil: HasilVerifikasi;
  waktuVerifikasi: string;
  akses: AksesInfo;
  onChanged: () => void;
}) {
  const v = verifikasi;
  const mine = v.suara.find((s) => s.email === akses.email);
  const [alasan, setAlasan] = React.useState(mine?.alasan ?? "");
  const [save, setSave] = React.useState<SaveState>({ kind: "idle" });
  const bisaPilih = akses.dalamPanel && hasil === "Menunggu";

  const pilih = async (keputusan: KeputusanVerifikator) => {
    if (keputusan !== "Layak" && alasan.trim().length < 5) {
      setSave({ kind: "error", message: "Tulis alasan singkat dulu (minimal 5 karakter)." });
      return;
    }
    setSave({ kind: "saving" });
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ keputusan, alasan }),
      });
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setSave({ kind: "error", message: data?.error ?? `Gagal (${res.status}).` });
        return;
      }
      setSave({ kind: "idle" });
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
          <Label htmlFor={`alasan-${inputId}`} className="block text-xs">
            Alasan <span className="font-normal text-muted-foreground">(wajib untuk Tidak layak / Abstain)</span>
          </Label>
          <Textarea
            id={`alasan-${inputId}`}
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
            {mine ? (
              <span className="text-xs text-muted-foreground">
                Suara Anda: {mine.keputusan} (boleh diubah sebelum diputus)
              </span>
            ) : null}
            {save.kind === "saving" ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : null}
            {save.kind === "error" ? <span className="text-xs font-medium text-destructive">{save.message}</span> : null}
          </div>
        </div>
      ) : hasil !== "Menunggu" ? (
        <p className="mt-3 text-xs font-medium text-foreground">
          Diputus: {hasil}
          {waktuVerifikasi
            ? ` (${new Date(waktuVerifikasi).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })})`
            : ""}
        </p>
      ) : null}
    </section>
  );
}
