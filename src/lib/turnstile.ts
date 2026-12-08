/**
 * Cloudflare Turnstile (captcha) — penyaring bot sebelum kiriman masuk ke
 * verifikator. Aktif hanya bila DUA env terisi:
 *   - NEXT_PUBLIC_TURNSTILE_SITE_KEY (publik, ikut ke browser; perlu redeploy)
 *   - TURNSTILE_SECRET_KEY (rahasia, hanya server)
 * Tanpa keduanya formulir tetap jalan seperti biasa (honeypot + batas kiriman).
 */
export function turnstileAktif(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY && process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
}

export async function verifikasiTurnstile(token: unknown, ip?: string): Promise<boolean> {
  if (!turnstileAktif()) return true;
  if (typeof token !== "string" || token.length < 10 || token.length > 4096) return false;
  const body = new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY!, response: token });
  if (ip && ip !== "unknown") body.set("remoteip", ip);
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body,
      signal: AbortSignal.timeout(8000),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("[turnstile] ditolak:", data["error-codes"]?.join(",") ?? "-");
    return data.success === true;
  } catch (err) {
    // Cloudflare tidak terjangkau: jangan blokir warga yang sah.
    console.warn("[turnstile] gagal menghubungi Cloudflare:", err instanceof Error ? err.message : err);
    return true;
  }
}
