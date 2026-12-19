import { NextResponse } from "next/server";
import { aksesSekarang, bolehLihatSatgas, bolehWb } from "@/lib/akses";
import { rekapWbUntuk, wbFiltersFromParams } from "@/lib/rekap-wb";
import { SheetsConfigError } from "@/lib/sheets";
import { serverError } from "@/lib/api-response";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses || !bolehWb(akses)) {
    return NextResponse.json({ error: "Tidak terotorisasi." }, { status: 401 });
  }
  try {
    const rekap = await rekapWbUntuk(akses, wbFiltersFromParams(new URL(req.url).searchParams));
    return NextResponse.json({
      ...rekap,
      akses: {
        email: akses.email,
        admin: akses.admin,
        dalamPanel: akses.dalamPanelWb,
        pimpinan: akses.pimpinan,
        panel: akses.panelWb,
        satgas: bolehLihatSatgas(akses),
      },
    });
  } catch (e) {
    if (e instanceof SheetsConfigError) {
      return NextResponse.json(
        { error: `${e.message} Silakan hubungi pengelola sistem.` },
        { status: 500 },
      );
    }
    return serverError(e, "report/whistleblower/list", "Gagal memuat data dari Spreadsheet.");
  }
}
