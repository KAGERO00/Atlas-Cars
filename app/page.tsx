import Image from "next/image";
import { cookies } from "next/headers";
import { getCars } from "@/lib/cars";
import { showroomName } from "@/lib/format";
import Showroom from "@/components/Showroom";
import SecretAdminTrigger from "@/components/SecretAdminTrigger";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { MessageCircle, Instagram, MapPin, BadgeCheck, Sparkles } from "lucide-react";
import { getDictionary, getDir, LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function HomePage() {
  const locale = normalizeLocale(cookies().get(LOCALE_COOKIE)?.value);
  const t = getDictionary(locale);
  const dir = getDir(locale);

  const cars = await getCars();
  const name = showroomName();
  const adminSlug = (process.env.ADMIN_SLUG || "showroom-console").trim();
  const waNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "212600000000").replace(/[^0-9]/g, "");
  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(t.home.whatsappPrefill)}`;

  const rawInstagram = (process.env.NEXT_PUBLIC_INSTAGRAM_URL || "").trim();
  const instagramUrl = rawInstagram
    ? /^https?:\/\//i.test(rawInstagram)
      ? rawInstagram
      : `https://${rawInstagram}`
    : "";

  return (
    <main className="min-h-screen pattern-morocco text-[#2A211C]" dir={dir}>
      <div className="mx-auto max-w-7xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
        {/* Top bar */}
        <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <SecretAdminTrigger
            name="أطلس كارز"
            tagline={t.brandSub}
            adminPath={`/${adminSlug}`}
          />

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <LanguageSwitcher locale={locale} />
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 text-sm font-medium text-[#9A3412] ring-1 ring-[#E8DDD0] shadow-sm backdrop-blur transition hover:bg-white"
                aria-label={t.home.instagramAria}
                title={t.home.instagramAria}
              >
                <Instagram className="h-4 w-4" />
                <span>{t.home.instagram}</span>
              </a>
            )}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white/90 px-4 py-2.5 text-sm font-medium text-[#1F7A57] ring-1 ring-[#DCEADF] shadow-sm backdrop-blur transition hover:bg-white"
              aria-label={t.home.whatsappAria}
              title={t.home.whatsappAria}
            >
              <MessageCircle className="h-4 w-4" />
              <span>{t.home.whatsapp}</span>
            </a>
          </div>
        </header>

        {/* Hero banner */}
        <section className="relative mb-8 overflow-hidden rounded-[28px] ring-1 ring-[#DCCEBE] shadow-[0_18px_50px_rgba(42,33,28,0.10)]">
          <div className="absolute inset-0" aria-hidden="true">
            <Image
              src="/hero-marrakesh.png"
              alt=""
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover object-[center_45%]"
            />
          </div>
          {/* Warm dark overlays for text legibility while preserving the image */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1411]/72 via-[#2A1A14]/35 to-[#2A1A14]/10" aria-hidden="true" />
          <div className="absolute inset-0 bg-gradient-to-l from-[#2A1A14]/20 via-[#3A2318]/45 to-[#4A2A18]/72" aria-hidden="true" />

          <div className="relative px-5 py-10 sm:px-8 sm:py-14 lg:px-12 lg:py-16">
            <div className="max-w-2xl">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#FFF8F1]/14 px-3.5 py-2 text-xs font-medium text-[#FBEBDD] ring-1 ring-white/20 backdrop-blur-sm">
                <MapPin className="h-3.5 w-3.5 text-[#F3C98A]" />
                <span>{t.home.badgeLocation}</span>
                <span className="text-white/40">•</span>
                <BadgeCheck className="h-3.5 w-3.5 text-[#F3C98A]" />
                <span>{t.home.badgeTrust}</span>
              </div>

              <p className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-[#F2D3B4]">
                <Sparkles className="h-4 w-4 text-[#F3C98A]" />
                <span>{t.home.subtitle}</span>
              </p>

              <h1 className="max-w-3xl text-3xl font-extrabold leading-tight tracking-tight text-[#FFF9F4] sm:text-4xl lg:text-5xl">
                {t.home.title}
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#F6E7D8]/90 sm:text-base">
                {t.home.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#cars"
                  className="inline-flex items-center justify-center rounded-full bg-[#B45309] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#B45309]/20 transition hover:bg-[#9A3412]"
                >
                  {t.home.browseCars}
                </a>
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-medium text-white ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/16"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.home.contactUs}</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <div id="cars" className="scroll-mt-6">
          <Showroom initialCars={cars} locale={locale} />
        </div>
      </div>

      <footer className="border-t border-[#E8DDD0] bg-[#FBF7F2]/80">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-[#746A62] sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt={t.brand}
              width={40}
              height={40}
              className="h-10 w-10 rounded-xl object-contain ring-1 ring-[#E8DDD0]"
            />
            <p>© {new Date().getFullYear()} {name}. {t.home.footerRights}</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 sm:justify-end">
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[#9A3412] hover:underline">
              <MessageCircle className="h-4 w-4" />
              {t.home.footerContact}
            </a>
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-[#9A3412] hover:underline"
                aria-label={t.home.instagramAria}
                title={t.home.instagramAria}
              >
                <Instagram className="h-4 w-4" />
                {t.home.instagram}
              </a>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
