// Uji ujung-ke-ujung (black box) formulir untuk peran MASYARAKAT UMUM (PR #19).
//
// Menjalankan `next start` lokal, membuka /saran dan /whistleblower di
// Chromium (HP 390x844 dan desktop), memalsukan /api/units, lalu MENCEGAT
// POST /api/saran & /api/whistleblower: payload diperiksa, tidak ada yang
// dikirim ke Google Sheets.
//
// Pakai:
//   npm run build && node scripts/uji-pengirim-umum.mjs
//   UJI_BASE=https://suara.unigamalang.ac.id UJI_CDP=http://127.0.0.1:9223 \
//     node scripts/uji-pengirim-umum.mjs     # produksi lewat Chrome asli (captcha asli)
// Hasil JSON: UJI_OUT (bawaan: tidak ditulis).
import { spawn } from "node:child_process";
import fs from "node:fs";
import { chromium } from "playwright";

const PORT = process.env.UJI_PORT ?? "3996";
const BASE = process.env.UJI_BASE ?? `http://127.0.0.1:${PORT}`;
const CDP = process.env.UJI_CDP;
const PRODUKSI = Boolean(process.env.UJI_BASE);

const UNITS = {
  groups: [
    { fakultas: "FAKULTAS EKONOMI DAN BISNIS", hasFacultyLevel: true, prodi: ["MANAJEMEN"] },
    { fakultas: "REKTORAT & UNIT PUSAT", hasFacultyLevel: true, prodi: ["PERPUSTAKAAN"] },
  ],
  units: [],
};

const hasil = [];
function tc(id, nama, lulus, detail = "") {
  hasil.push({ id, nama, lulus, detail });
  console.log(`${lulus ? "LULUS" : "GAGAL"}  ${id}  ${nama}${detail ? `  — ${detail}` : ""}`);
}

async function tungguServer() {
  for (let i = 0; i < 60; i++) {
    try {
      const r = await fetch(`${BASE}/saran`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error("server tidak siap");
}

async function siapkanHalaman(ctx, tangkap) {
  const p = await ctx.newPage();
  const errKonsol = [];
  p.on("console", (m) => {
    // Turnstile (iframe Cloudflare) kadang menulis peringatan sendiri; abaikan.
    // Pesan dari iframe captcha Cloudflare (mis. trik anti-debug "%c%d") bukan
    // galat aplikasi: saring menurut ASAL pesan, bukan hanya isinya.
    const asal = m.location()?.url ?? "";
    if (m.type() === "error" &&
        !/challenges\.cloudflare|cdn-cgi/i.test(asal) &&
        !/turnstile|challenges\.cloudflare|cdn-cgi|Private Access Token/i.test(m.text()))
      errKonsol.push(`${m.text()} @ ${asal}`);
  });
  p.on("pageerror", (e) => errKonsol.push(String(e)));
  if (!PRODUKSI) {
    await p.route("**/api/units", (r) =>
      r.fulfill({ contentType: "application/json", body: JSON.stringify(UNITS) }),
    );
  }
  await p.route("**/api/saran", async (r) => {
    tangkap.saran = r.request().postDataJSON();
    await r.fulfill({ contentType: "application/json", body: '{"ok":true}' });
  });
  await p.route("**/api/whistleblower", async (r) => {
    tangkap.wb = r.request().postDataJSON();
    await r.fulfill({
      contentType: "application/json",
      body: '{"ok":true,"caseId":"WB-UJI-00000000","timestamp":"-"}',
    });
  });
  return { p, errKonsol };
}

async function tanpaGeserSamping(p) {
  return p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1);
}

async function tungguCaptcha(p) {
  if (!PRODUKSI) return true;
  // Widget Managed: tunggu token terisi (maks 40 dtk).
  try {
    await p.waitForFunction(
      () => {
        const i = document.querySelector('input[name="cf-turnstile-response"]');
        return i && i.value && i.value.length > 20;
      },
      null,
      { timeout: 40_000 },
    );
    return true;
  } catch {
    return false;
  }
}

async function ujiSaran(ctx, label) {
  const tangkap = {};
  const { p, errKonsol } = await siapkanHalaman(ctx, tangkap);
  await p.goto(`${BASE}/saran`, { waitUntil: "networkidle" });

  // E2E-01: urutan & jumlah peran
  // Kartu = <button role="radio">; judul ada di span.font-medium pertama.
  const semua = await p.getByRole("radio").evaluateAll((els) =>
    els.map((e) => e.querySelector("span.font-medium")?.textContent?.trim() ?? ""),
  );
  // Di desktop ada radio lain (pengalih di kepala halaman) sebelum formulir.
  const judul = semua.slice(Math.max(0, semua.indexOf("DOSEN")));
  tc(`E2E-S01${label}`, "5 pilihan peran berurutan (4 + Lainnya)",
    JSON.stringify(judul.slice(0, 5)) ===
      JSON.stringify(["DOSEN", "MAHASISWA", "TENDIK", "MASYARAKAT UMUM", "Lainnya"]),
    judul.slice(0, 5).join(" | "));
  tc(`E2E-S02${label}`, "deskripsi MASYARAKAT UMUM menyebut calon mahasiswa & orang tua",
    (await p.getByText(/Calon mahasiswa, orang tua\/wali, alumni, mitra, atau warga/).count()) === 1);
  tc(`E2E-S03${label}`, "teks pengantar terbuka untuk masyarakat umum",
    (await p.getByText(/Siapa pun boleh menyampaikan masukan/).count()) === 1);

  // E2E-04: validasi tanpa peran
  await p.getByRole("button", { name: /Kirim Masukan/ }).click();
  tc(`E2E-S04${label}`, "kirim tanpa memilih peran → pesan galat, tidak terkirim",
    (await p.getByText("Pilih peran Anda terlebih dulu.").count()) >= 1 && !tangkap.saran);

  // E2E-05: warga kampus → label unit biasa, NIM tampil
  await p.getByText("MAHASISWA", { exact: true }).click();
  await p.getByText("Tetap dengan identitas saya").click();
  tc(`E2E-S05${label}`, "MAHASISWA: label unit biasa & isian NIM tampil",
    (await p.getByText("Unit kerja / Program studi Anda").count()) === 1 && (await p.locator("#nim").count()) === 1);
  await p.locator("#nim").fill("220210020");

  // E2E-06: pindah ke MASYARAKAT UMUM → petunjuk, NIM hilang
  await p.getByText("MASYARAKAT UMUM", { exact: true }).click();
  tc(`E2E-S06${label}`, "MASYARAKAT UMUM: label 'yang Anda maksud' + petunjuk REKTORAT",
    (await p.getByText("Unit / program studi yang Anda maksud").count()) === 1 &&
      (await p.getByText(/pilih REKTORAT & UNIT PUSAT/).count()) === 1);
  tc(`E2E-S07${label}`, "MASYARAKAT UMUM: isian NIM disembunyikan", (await p.locator("#nim").count()) === 0);

  // E2E-08: Lainnya → petunjuk tampil, NIM tampil lagi
  await p.getByText("Lainnya", { exact: true }).click();
  tc(`E2E-S08${label}`, "Lainnya: petunjuk unit tampil & NIM tampil",
    (await p.getByText(/pilih REKTORAT & UNIT PUSAT/).count()) === 1 && (await p.locator("#nim").count()) === 1);
  await p.getByText("MASYARAKAT UMUM", { exact: true }).click();

  // E2E-09: isi & kirim (payload dicegat)
  await p.selectOption("#form-fakultas", "REKTORAT & UNIT PUSAT");
  await p.locator("#nama").fill("UJI- Orang tua calon mahasiswa");
  await p.locator("#masukan").fill("UJI- Mohon info biaya pendaftaran ditaruh di halaman depan.");
  const captcha = await tungguCaptcha(p);
  if (PRODUKSI) tc(`E2E-S09a${label}`, "captcha Turnstile asli menghasilkan token", captcha);
  await p.getByRole("button", { name: /Kirim Masukan/ }).click();
  await p.waitForTimeout(1500);
  const s = tangkap.saran ?? {};
  tc(`E2E-S09${label}`, "payload: peran MASYARAKAT UMUM, tanpa NIM, unit REKTORAT",
    s.saudaraAdalah === "MASYARAKAT UMUM" && s.nim === undefined && s.fakultas === "REKTORAT & UNIT PUSAT",
    JSON.stringify({ saudaraAdalah: s.saudaraAdalah, nim: s.nim, fakultas: s.fakultas, captcha: Boolean(s.turnstileToken) }));
  tc(`E2E-S10${label}`, "layar terima kasih tampil", (await p.getByText("Terima kasih atas masukan Anda!").count()) === 1);
  tc(`E2E-S11${label}`, "tidak ada geser samping", await tanpaGeserSamping(p));
  tc(`E2E-S12${label}`, "tidak ada galat konsol", errKonsol.length === 0, errKonsol.slice(0, 2).join(" / "));
  await p.close();
}

async function ujiWb(ctx, label) {
  const tangkap = {};
  const { p, errKonsol } = await siapkanHalaman(ctx, tangkap);
  await p.goto(`${BASE}/whistleblower`, { waitUntil: "networkidle" });

  const opsi = await p.locator("#wb-role option").allInnerTexts();
  tc(`E2E-W01${label}`, "pilihan peran WB: 4 peran + Lainnya",
    JSON.stringify(opsi.slice(1)) === JSON.stringify(["DOSEN", "MAHASISWA", "TENDIK", "MASYARAKAT UMUM", "Lainnya"]),
    opsi.join(" | "));

  await p.selectOption("#wb-role", "TENDIK");
  await p.getByText("Sertakan identitas").click();
  tc(`E2E-W02${label}`, "TENDIK: isian NIM/NIP tampil, label unit biasa",
    (await p.locator("#wb-nim").count()) === 1 && (await p.getByText(/^Unit kerja \/ Prodi/).count()) === 1);
  await p.locator("#wb-nim").fill("99999");

  await p.selectOption("#wb-role", "MASYARAKAT UMUM");
  tc(`E2E-W03${label}`, "MASYARAKAT UMUM: NIM disembunyikan + label & petunjuk unit",
    (await p.locator("#wb-nim").count()) === 0 &&
      (await p.getByText("Unit / prodi yang berkaitan dengan laporan").count()) === 1 &&
      (await p.getByText(/Jika tidak tahu, pilih REKTORAT/).count()) === 1);

  await p.selectOption("#wb-fakultas", "REKTORAT & UNIT PUSAT");
  await p.locator("#wb-nama").fill("UJI- Warga");
  await p.selectOption("#wb-kategori", "Lainnya");
  await p.locator("#wb-detail").fill("UJI- laporan uji otomatis, bukan laporan sungguhan. Abaikan.");
  await p.locator('input[type="checkbox"]').check();
  const captcha = await tungguCaptcha(p);
  if (PRODUKSI) tc(`E2E-W04a${label}`, "captcha Turnstile asli menghasilkan token", captcha);
  await p.getByRole("button", { name: /Kirim Laporan/ }).click();
  await p.waitForTimeout(1500);
  const w = tangkap.wb ?? {};
  tc(`E2E-W04${label}`, "payload WB: peran MASYARAKAT UMUM, tanpa NIM",
    w.saudaraAdalah === "MASYARAKAT UMUM" && w.nim === undefined,
    JSON.stringify({ saudaraAdalah: w.saudaraAdalah, nim: w.nim, fakultas: w.fakultas }));
  tc(`E2E-W05${label}`, "tidak ada galat konsol", errKonsol.length === 0, errKonsol.slice(0, 2).join(" / "));
  await p.close();
}

async function ujiInggris(browser) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const u = new URL(BASE);
  await ctx.addCookies([{ name: "ksu_locale", value: "en", domain: u.hostname, path: "/" }]);
  const tangkap = {};
  const { p } = await siapkanHalaman(ctx, tangkap);
  await p.goto(`${BASE}/saran`, { waitUntil: "networkidle" });
  await p.getByText("MASYARAKAT UMUM", { exact: true }).click();
  tc("E2E-EN01", "bahasa Inggris: deskripsi & petunjuk unit diterjemahkan",
    (await p.getByText(/Prospective students, parents\/guardians/).count()) === 1 &&
      (await p.getByText(/If it concerns the university in general/).count()) === 1);
  await ctx.close();
}

let server;
try {
  if (!process.env.UJI_BASE) {
    server = spawn("npx", ["next", "start", "-p", PORT], { stdio: "ignore", detached: true });
    await tungguServer();
  }
  const browser = CDP ? await chromium.connectOverCDP(CDP) : await chromium.launch();
  for (const [label, vp] of [["-hp", { width: 390, height: 844 }], ["-pc", { width: 1366, height: 900 }]]) {
    if (PRODUKSI && label === "-pc") continue; // produksi: cukup satu putaran (captcha asli)
    const ctx = await browser.newContext({ viewport: vp });
    await ujiSaran(ctx, label);
    await ujiWb(ctx, label);
    await ctx.close();
  }
  if (!PRODUKSI) await ujiInggris(browser);
  await browser.close();
} finally {
  if (server) process.kill(-server.pid);
}
if (process.env.UJI_OUT) fs.writeFileSync(process.env.UJI_OUT, JSON.stringify(hasil, null, 2));
const gagal = hasil.filter((h) => !h.lulus).length;
console.log(`\n${hasil.length - gagal}/${hasil.length} lulus`);
process.exit(gagal ? 1 : 0);
