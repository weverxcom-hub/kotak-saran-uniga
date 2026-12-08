import { afterEach, describe, expect, it, vi } from "vitest";
import { turnstileAktif, verifikasiTurnstile } from "@/lib/turnstile";

describe("captcha Turnstile", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("nonaktif tanpa kunci → formulir tetap jalan", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    expect(turnstileAktif()).toBe(false);
    expect(await verifikasiTurnstile(undefined)).toBe(true);
  });

  it("aktif: token kosong ditolak, jawaban Cloudflare dipakai", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "rahasia");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "situs");
    expect(await verifikasiTurnstile("")).toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ success: false }))));
    expect(await verifikasiTurnstile("token-palsu-panjang")).toBe(false);
    vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ success: true }))));
    expect(await verifikasiTurnstile("token-asli-panjang")).toBe(true);
  });

  it("Cloudflare tidak terjangkau → tidak memblokir warga", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "rahasia");
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "situs");
    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("timeout"); }));
    expect(await verifikasiTurnstile("token-apa-saja-panjang")).toBe(true);
  });
});
