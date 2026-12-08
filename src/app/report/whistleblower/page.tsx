import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Building2, Inbox, ShieldAlert } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { SiteFooter } from "@/components/site-footer";
import { WhistleblowerDashboard } from "@/components/report/whistleblower-dashboard";
import { readSessionEmail, SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { SITE_CONFIG } from "@/lib/site-config";
import { ReportNav } from "@/components/report/report-nav";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("meta");
  return {
    title: t("reportWhistleblowerTitle"),
    description: t("reportWhistleblowerDesc", {
      university: SITE_CONFIG.universityName,
    }),
  };
}

export default function ReportWhistleblowerPage() {
  const session = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!verifySessionToken(session)) {
    // Verifikator/pimpinan (bukan admin) dikembalikan ke rekap saran.
    redirect(readSessionEmail(session) ? "/report" : "/report/login?next=/report/whistleblower");
  }
  const t = useTranslations("adminCommon");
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
              {t("rekapWhistleblower")}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/report"
            className="hidden items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("rekapMasukan")}
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="container pb-16 pt-2">
        <ReportNav active="whistleblower" admin={true} />

        <WhistleblowerDashboard />
      </main>

      <SiteFooter variant="compact" />
    </div>
  );
}
