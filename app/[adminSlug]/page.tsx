import { notFound } from "next/navigation";
import AdminDashboard from "@/components/AdminDashboard";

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

  return <AdminDashboard />;
}