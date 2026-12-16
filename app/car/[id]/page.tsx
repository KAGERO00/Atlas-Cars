import Link from "next/link";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getCarById } from "@/lib/cars";
import { formatPrice, formatMileage, showroomName } from "@/lib/format";
import ImageGallery from "@/components/ImageGallery";
import { ArrowRight, Calendar, Fuel, Gauge, GitBranch, MessageCircle, BadgeCheck, Info, MapPin } from "lucide-react";
import { getDictionary, getDir, LOCALE_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const fuelLabels: Record<string, Record<Locale, string>> = {
  "بنزين": { ar: "بنزين", fr: "Essence", en: "Petrol" },
  "ديزل": { ar: "ديزل", fr: "Diesel", en: "Diesel" },
  "هايبرد": { ar: "هايبرد", fr: "Hybride", en: "Hybrid" },
};

const transmissionLabels: Record<string, Record<Locale, string>> = {
  "أوتوماتيك": { ar: "أوتوماتيك", fr: "Automatique", en: "Automatic" },
  "يدوي": { ar: "يدوي", fr: "Manuelle", en: "Manual" },
};

function label(map: Record<string, Record<Locale, string>>, value: string, locale: Locale) {
  return map[value]?.[locale] || value;
}

export default async function CarPage({ params }: { params: { id: string } }) {
  const car = await getCarById(params.id);
  if (!car) notFound();

  const locale = normalizeLocale(cookies().get(LOCALE_COOKIE)?.value);
  const t = getDictionary(locale);
  const dir = getDir(locale);

  const isAvailable = car.status === "available";
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "212600000000").replace(/[^0-9]/g, "");
  const wa = `https://wa.me/${number}?text=${encodeURIComponent(t.detail.whatsappPrefill(car.title, car.year))}`;
  const name = showroomName();

  const specs = [
    { label: t.detail.year, value: String(car.year), icon: Calendar },
    { label: t.detail.fuel, value: label(fuelLabels, car.fuel, locale), icon: Fuel },
    { label: t.detail.transmission, value: label(transmissionLabels, car.transmission, locale), icon: GitBranch },
    { label: t.detail.mileage, value: `${formatMileage(car.mileage)} ${t.detail.km}`, icon: Gauge },
  ];

  return (
    <main className="min-h-screen bg-[#FAF6F1] text-[#2A211C]" dir={dir}>
      <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 lg:px-8 lg:pb-16">
        <header className="mb-6 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-medium text-[#5F564F] ring-1 ring-[#E8DDD0] transition hover:bg-[#FBF7F2] hover:text-[#2A211C]"
          >
            <ArrowRight className="h-4 w-4" />
            <span>{t.detail.back}</span>
          </Link>
          <Link href="/" className="text-sm font-bold text-[#2A211C]">
            {name}
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-7">
            <ImageGallery images={car.images} title={car.title} locale={locale} />
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-6">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                    isAvailable
                      ? "bg-[#EEF8F2] text-[#1F7A57] ring-1 ring-[#D3E8DB]"
                      : "bg-[#F5F0EA] text-[#7A7068] ring-1 ring-[#E3DAD1]"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${isAvailable ? "bg-[#2E9B6D]" : "bg-[#B8AEA5]"}`} />
                  {isAvailable ? t.detail.available : t.detail.sold}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E655D] ring-1 ring-[#E8DDD0]">
                  <MapPin className="h-3.5 w-3.5 text-[#B45309]" />
                  {car.location || "مراكش"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-medium text-[#6E655D] ring-1 ring-[#E8DDD0]">
                  <BadgeCheck className="h-3.5 w-3.5 text-[#D97706]" />
                  {t.detail.verified}
                </span>
              </div>

              <p className="mb-1 text-sm text-[#8A7F75]">{t.detail.modelLabel} {car.year}</p>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#2A211C] sm:text-4xl">{car.title}</h1>

              <div className="mt-5 flex items-end gap-2 border-b border-[#E8DDD0] pb-6">
                <span className="text-4xl font-extrabold tracking-tight text-[#2A211C]">{formatPrice(car.price)}</span>
                <span className="mb-1.5 text-base font-medium text-[#7A7068]">{t.detail.currency}</span>
              </div>

              <div className="mt-6">
                <h2 className="mb-3 text-sm font-semibold text-[#2A211C]">{t.detail.specs}</h2>
                <div className="grid grid-cols-2 gap-3">
                  {specs.map((spec) => {
                    const Icon = spec.icon;
                    return (
                      <div key={spec.label} className="rounded-2xl bg-white p-4 ring-1 ring-[#E8DDD0]">
                        <div className="mb-2 flex items-center gap-2 text-[#8A7F75]">
                          <Icon className="h-4 w-4 text-[#B45309]" />
                          <span className="text-xs">{spec.label}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#2A211C]">{spec.value}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {car.note && (
                <div className="mt-6 rounded-2xl bg-white p-5 ring-1 ring-[#E8DDD0]">
                  <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#2A211C]">
                    <Info className="h-4 w-4 text-[#B45309]" />
                    <span>{t.detail.sellerNote}</span>
                  </div>
                  <p className="text-sm leading-7 text-[#5F564F]">{car.note}</p>
                </div>
              )}

              <div className="mt-6 hidden lg:block">
                <a
                  href={wa}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2.5 rounded-2xl bg-[#9A3412] px-6 py-4 text-base font-semibold text-white shadow-lg shadow-[#9A3412]/15 transition hover:bg-[#7C2D12]"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>{t.detail.whatsappCta}</span>
                </a>
                <p className="mt-3 text-center text-xs text-[#8A7F75]">{t.detail.whatsappHint}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating mobile CTA */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E8DDD0] bg-[#FBF7F2]/96 p-4 backdrop-blur lg:hidden">
        <div className="mx-auto flex max-w-7xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-[#2A211C]">{car.title}</p>
            <p className="text-xs text-[#6E655D]">{formatPrice(car.price)} {t.detail.currency}</p>
          </div>
          <a
            href={wa}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#9A3412] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#9A3412]/15 transition hover:bg-[#7C2D12]"
          >
            <MessageCircle className="h-4 w-4" />
            <span>{t.detail.whatsappCta}</span>
          </a>
        </div>
      </div>
    </main>
  );
}