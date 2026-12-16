import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";
import { LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

type Props = {
  params: { adminSlug: string };
};

export default function AdminSlugPage({ params }: Props) {
  const configured = (process.env.ADMIN_SLUG || "showroom-console").trim();
  const slug = params.adminSlug;

  // Never expose the default /admin path.
  if (slug === "admin" && configured !== "admin") {
    notFound();
  }

  if (!configured || slug !== configured) {
    notFound();
  }

  const locale = normalizeLocale(cookies().get(LOCALE_COOKIE)?.value);
  return <AdminDashboard locale={locale} />;
}
