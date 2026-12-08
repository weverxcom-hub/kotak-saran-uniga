import Link from "next/link";
import { useTranslations } from "next-intl";
import { Building2, Inbox, ShieldAlert, UserCog } from "lucide-react";

type Tab = "saran" | "whistleblower" | "unit" | "pengguna";

const ACTIVE =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-primary px-3 py-2 font-medium text-primary-foreground";
const IDLE =
  "inline-flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground";

/** Navigasi panel sesuai peran. Unit & Pengguna hanya untuk admin. */
export function ReportNav({
  active,
  admin,
  saran = true,
  wb = admin,
}: {
  active: Tab;
  admin: boolean;
  saran?: boolean;
  wb?: boolean;
}) {
  const t = useTranslations("adminCommon");
  const tabs: Array<{ id: Tab; href: string; label: string; Icon: typeof Inbox; adminOnly: boolean }> = [
    { id: "saran", href: "/report", label: t("tabKotakSaran"), Icon: Inbox, adminOnly: !saran },
    { id: "whistleblower", href: "/report/whistleblower", label: t("tabWhistleblower"), Icon: ShieldAlert, adminOnly: !wb },
    { id: "unit", href: "/report/units", label: t("tabUnit"), Icon: Building2, adminOnly: true },
    { id: "pengguna", href: "/report/pengguna", label: t("tabPengguna"), Icon: UserCog, adminOnly: true },
  ];
  return (
    <nav className="mb-5 flex items-center gap-1 overflow-x-auto rounded-xl border border-border bg-card/60 p-1 text-sm">
      {tabs
        .filter((x) => admin || !x.adminOnly)
        .map(({ id, href, label, Icon }) =>
          id === active ? (
            <span key={id} aria-current="page" className={ACTIVE}>
              <Icon className="h-4 w-4" />
              {label}
            </span>
          ) : (
            <Link key={id} href={href} className={IDLE}>
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ),
        )}
    </nav>
  );
}
