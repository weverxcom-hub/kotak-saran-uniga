import { NextResponse } from "next/server";
import { adminEmails } from "@/lib/admin-access";
import { aksesSekarang } from "@/lib/akses";
import { fetchPengguna, hapusPengguna, tambahPengguna } from "@/lib/pengguna";
import { isPeran } from "@/lib/saran-config";
import { serverError } from "@/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function hanyaAdmin() {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) return { error: NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 }) };
  if (!akses.admin) {
    return { error: NextResponse.json({ error: "Hanya admin." }, { status: 403 }) };
  }
  return { akses };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  const g = await hanyaAdmin();
  if (g.error) return g.error;
  try {
    const rows = await fetchPengguna(true);
    return NextResponse.json({ admin: adminEmails(), pengguna: rows });
  } catch (e) {
    return serverError(e, "admin/pengguna", "Gagal memuat daftar pengguna.");
  }
}

async function baca(req: Request) {
  try {
    const b = (await req.json()) as Record<string, unknown>;
    const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
    const peran = typeof b.peran === "string" ? b.peran.trim() : "";
    return { email, peran };
  } catch {
    return { email: "", peran: "" };
  }
}

export async function POST(req: Request) {
  const g = await hanyaAdmin();
  if (g.error) return g.error;
  const { email, peran } = await baca(req);
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return NextResponse.json({ error: "Email tidak valid." }, { status: 400 });
  }
  if (!isPeran(peran)) return NextResponse.json({ error: "Peran tidak valid." }, { status: 400 });
  try {
    await tambahPengguna(email, peran, g.akses.email);
    return NextResponse.json({ ok: true, pengguna: await fetchPengguna(true) });
  } catch (e) {
    return serverError(e, "admin/pengguna", "Pengguna belum tersimpan. Coba lagi.");
  }
}

export async function DELETE(req: Request) {
  const g = await hanyaAdmin();
  if (g.error) return g.error;
  const { email, peran } = await baca(req);
  if (!isPeran(peran)) return NextResponse.json({ error: "Peran tidak valid." }, { status: 400 });
  try {
    await hapusPengguna(email, peran);
    return NextResponse.json({ ok: true, pengguna: await fetchPengguna(true) });
  } catch (e) {
    return serverError(e, "admin/pengguna", "Pengguna belum terhapus. Coba lagi.");
  }
}
