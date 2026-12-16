"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/lib/i18n";

const labels: Record<Locale, string> = { ar: "AR", fr: "FR", en: "EN" };

export default function LanguageSwitcher({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const setLocale = (next: Locale) => {
    if (next === locale) return;
    try {
      localStorage.setItem(LOCALE_COOKIE, next);
    } catch {
      // ignore
    }
    // Cookie for server-rendered locale (1 year)
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => {
      router.refresh();
    });
  };

  return (
    <div
      className="inline-flex items-center rounded-full bg-white/90 p-1 ring-1 ring-[#E8DDD0] shadow-sm backdrop-blur"
      aria-label="Language switcher"
    >
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <button
            key={l}
            type="button"
            onClick={() => setLocale(l)}
            disabled={pending}
            className={`min-w-[2.5rem] rounded-full px-2.5 py-1.5 text-[11px] font-semibold tracking-wide transition ${
              active
                ? "bg-[#9A3412] text-white shadow-sm"
                : "text-[#6E655D] hover:text-[#2A211C]"
            }`}
            aria-pressed={active}
          >
            {labels[l]}
          </button>
        );
      })}
    </div>
  );
}
