import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Inbox, ShieldAlert, Building2 } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { ReportDashboard } from "@/components/report/report-dashboard";
import { aksesSekarang, bolehSaran, bolehWb } from "@/lib/akses";
import { SITE_CONFIG } from "@/lib/site-config";
import { ReportNav } from "@/components/report/report-nav";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("reportTitle"),
    description: t("reportDesc", {
      site: SITE_CONFIG.siteName,
      university: SITE_CONFIG.universityName,
    }),
  };
}

export default async function ReportPage() {
  const akses = await aksesSekarang().catch(() => null);
  if (!akses) {
    redirect("/report/login");
  }
  if (!bolehSaran(akses)) {
    // Verifikator khusus WB.
    redirect("/report/whistleblower");
  }
  const t = await getTranslations("adminCommon");
  return (
    <div className="relative min-h-screen overflow-x-clip">

      <header className="container flex items-center justify-between py-5 sm:py-6">
        <div className="flex items-center gap-3">
          <BrandMark size={42} />
          <div className="flex flex-col leading-tight">
            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {SITE_CONFIG.universityName}
            </span>
            <span className="text-sm font-semibold text-foreground sm:text-base">
              {t("rekapMasukan")}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="hidden items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("halamanUtama")}
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="container pb-16 pt-2">
        <ReportNav active="saran" admin={akses.admin} wb={bolehWb(akses)} />

        <ReportDashboard />
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
