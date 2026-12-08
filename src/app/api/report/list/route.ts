import { NextResponse } from "next/server";
import { aksesSekarang } from "@/lib/akses";
import { filtersFromParams, rekapUntuk } from "@/lib/rekap-saran";
import { SheetsConfigError } from "@/lib/sheets";
import { serverError } from "@/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) {
    return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  }
  try {
    const rekap = await rekapUntuk(akses, filtersFromParams(new URL(req.url).searchParams));
    return NextResponse.json({
      ...rekap,
      akses: {
        email: akses.email,
        admin: akses.admin,
        dalamPanel: akses.dalamPanel,
        pimpinan: akses.pimpinan,
        panel: akses.panel,
      },
    });
  } catch (e) {
    if (e instanceof SheetsConfigError) {
      return NextResponse.json(
        { error: `${e.message} Silakan hubungi pengelola sistem.` },
        { status: 500 },
      );
    }
    return serverError(e, "report/list", "Gagal memuat data dari Spreadsheet.");
  }
}
