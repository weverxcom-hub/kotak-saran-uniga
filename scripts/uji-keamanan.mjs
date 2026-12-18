// Uji keamanan black box (hanya permintaan yang harus DITOLAK atau hanya
// membaca; tidak ada data yang ditulis ke Google Sheets).
//
// Pakai: node scripts/uji-keamanan.mjs [BASE]   (bawaan https://suara.unigamalang.ac.id)
// Hasil JSON: UJI_OUT=berkas.json
import fs from "node:fs";

const BASE = process.argv[2] ?? "https://suara.unigamalang.ac.id";
const hasil = [];
function tc(id, nama, lulus, detail = "") {
  hasil.push({ id, nama, lulus, detail });
  console.log(`${lulus ? "LULUS" : "GAGAL"}  ${id}  ${nama}${detail ? `  — ${detail}` : ""}`);
}
async function req(path, init = {}) {
  const t0 = Date.now();
  const r = await fetch(BASE + path, { redirect: "manual", ...init });
  const teks = await r.text();
  return { s: r.status, h: r.headers, teks, ms: Date.now() - t0 };
}
const json = (b) => ({
  method: "POST",
  headers: { "content-type": "application/json", origin: BASE },
  body: typeof b === "string" ? b : JSON.stringify(b),
});
const ditolak = (s) => s === 401 || s === 403;
const bocorJejak = (teks) => /at \w+ \(|node_modules|\.ts:\d+|GOOGLE_|private_key|stack/i.test(teks);

const kirimSah = {
  saudaraAdalah: "MASYARAKAT UMUM",
  fakultas: "REKTORAT & UNIT PUSAT",
  isAnonim: "Ya",
  masukan: "UJI- keamanan, tidak boleh tersimpan.",
};

// K01 header keamanan
for (const path of ["/", "/saran", "/whistleblower", "/report/login"]) {
  const r = await req(path);
  const h = r.h;
  const ok =
    h.get("x-frame-options") === "DENY" &&
    /frame-ancestors 'none'/.test(h.get("content-security-policy") ?? "") &&
    h.get("x-content-type-options") === "nosniff" &&
    /strict-origin/.test(h.get("referrer-policy") ?? "") &&
    /camera=\(\)/.test(h.get("permissions-policy") ?? "") &&
    !h.get("x-powered-by") &&
    (BASE.startsWith("http://") || /max-age=\d{7,}/.test(h.get("strict-transport-security") ?? ""));
  tc(`K01 ${path}`, "header keamanan lengkap (XFO, CSP frame-ancestors, nosniff, referrer, permissions, HSTS, tanpa X-Powered-By)", ok, `HTTP ${r.s}, ${r.ms} ms`);
}

// K02 metode salah
for (const path of ["/api/saran", "/api/whistleblower"]) {
  const r = await req(path);
  tc(`K02 GET ${path}`, "metode GET ditolak (405)", r.s === 405, `HTTP ${r.s}`);
}

// K03 kiriman tanpa captcha (peran baru) ditolak & tidak tersimpan
{
  const r = await req("/api/saran", json(kirimSah));
  tc("K03 saran", "kiriman MASYARAKAT UMUM tanpa token captcha → 400 captcha", r.s === 400 && /"code":"captcha"/.test(r.teks), `HTTP ${r.s}`);
  const r2 = await req("/api/saran", json({ ...kirimSah, turnstileToken: "XXXX.DUMMY.TOKEN" }));
  tc("K03b saran", "token captcha palsu → 400 captcha", r2.s === 400 && /captcha/.test(r2.teks), `HTTP ${r2.s}`);
  const r3 = await req("/api/whistleblower", json({ ...kirimSah, kategori: "Lainnya", detail: "x".repeat(40) }));
  tc("K03c wb", "laporan WB tanpa captcha → 400 captcha", r3.s === 400 && /captcha/.test(r3.teks), `HTTP ${r3.s}`);
}

// K04 JSON rusak / body aneh → 400 tanpa jejak galat
for (const [nama, body] of [["rusak", "{rusak"], ["array", "[]"], ["null", "null"], ["besar", JSON.stringify({ masukan: "x".repeat(200_000) })]]) {
  const r = await req("/api/saran", json(body));
  tc(`K04 ${nama}`, "body tidak sah → 4xx, tidak 500, tanpa jejak galat", r.s >= 400 && r.s < 500 && !bocorJejak(r.teks), `HTTP ${r.s}`);
}

// K05 panel & API pengelola tanpa login
const PALSU = "kotak-saran-session=v2.9999999999.dWppQGV4YW1wbGUuY29t.cGFsc3U";
for (const [m, path] of [
  ["GET", "/api/report/list"],
  ["GET", "/api/report/export"],
  ["GET", "/api/report/whistleblower/list"],
  ["GET", "/api/report/whistleblower/export"],
  ["GET", "/api/admin/pengguna"],
  ["GET", "/api/admin/units"],
  ["POST", "/api/admin/saran/S-20990101-UJIUJIUJ/suara"],
  ["PATCH", "/api/admin/saran/S-20990101-UJIUJIUJ/tindak-lanjut"],
  ["PATCH", "/api/admin/whistleblower/99999"],
  ["POST", "/api/admin/whistleblower/suara/WB-20990101-UJIUJIUJ"],
  ["DELETE", "/api/admin/units/99999"],
  ["POST", "/api/admin/units/seed"],
]) {
  const init = { method: m, headers: { "content-type": "application/json", origin: BASE }, body: m === "GET" ? undefined : "{}" };
  const a = await req(path, init);
  const b = await req(path, { ...init, headers: { ...init.headers, cookie: PALSU } });
  tc(`K05 ${m} ${path}`, "tanpa login & dengan cookie sesi palsu → 401/403",
    ditolak(a.s) && ditolak(b.s) && !/"rows"|"ok":true/.test(a.teks + b.teks), `HTTP ${a.s} / ${b.s}`);
}

// K06 halaman panel tanpa login dialihkan / tidak menampilkan data
for (const path of ["/report", "/report/whistleblower", "/report/pengguna", "/report/units"]) {
  const r = await req(path);
  const ok = (r.s >= 300 && r.s < 400 && /login/.test(r.h.get("location") ?? "")) || (r.s === 200 && !/S-20\d{6}-/.test(r.teks));
  tc(`K06 ${path}`, "panel tanpa login: dialihkan ke login / tanpa data", ok, `HTTP ${r.s} → ${r.h.get("location") ?? "-"}`);
}

// K07 lacak Case ID: masukan jahat tidak menyebabkan 500/bocor
for (const id of ["..%2F..%2Fetc%2Fpasswd", "'%20OR%201%3D1--", "%3Cscript%3Ealert(1)%3C%2Fscript%3E", "A".repeat(500), "WB-20990101-ZZZZZZZZ"]) {
  const r = await req(`/api/lacak/${id}`);
  tc(`K07 ${id.slice(0, 24)}`, "lacak masukan aneh → 400/404, tanpa jejak & tanpa gema mentah",
    (r.s === 400 || r.s === 404) && !bocorJejak(r.teks) && !/<script>/i.test(r.teks), `HTTP ${r.s}`);
}

// K08 CORS: situs asing tidak diberi akses baca
{
  const r = await req("/api/units", { headers: { origin: "https://situs-jahat.example" } });
  const acao = r.h.get("access-control-allow-origin");
  tc("K08 CORS", "tidak ada Access-Control-Allow-Origin untuk origin asing", !acao || acao === BASE, `ACAO=${acao ?? "-"}`);
}

// K09 data publik /api/units hanya nama unit (tanpa kolom internal)
{
  const r = await req("/api/units");
  let ok = r.s === 200;
  try {
    const d = JSON.parse(r.teks);
    const kunci = new Set((d.units ?? []).flatMap((u) => Object.keys(u)));
    ok = ok && [...kunci].every((k) => ["id", "fakultas", "prodi", "label"].includes(k));
  } catch {
    ok = false;
  }
  tc("K09 /api/units", "data publik hanya id/fakultas/prodi/label", ok, `HTTP ${r.s}, ${r.ms} ms`);
}

// K10 pembatas laju kiriman (in-memory per instance: informatif)
{
  const st = [];
  for (let i = 0; i < 22; i++) st.push((await req("/api/saran", json(kirimSah))).s);
  tc("K10 rate limit", "≥1 dari 22 kiriman beruntun ditolak 429 (batas 20/10 menit per instance; informatif)", st.includes(429), st.join(","));
}

if (process.env.UJI_OUT) fs.writeFileSync(process.env.UJI_OUT, JSON.stringify(hasil, null, 2));
const gagal = hasil.filter((h) => !h.lulus).length;
console.log(`\n${hasil.length - gagal}/${hasil.length} lulus`);
process.exit(gagal ? 1 : 0);
