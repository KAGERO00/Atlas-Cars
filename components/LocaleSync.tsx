"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, normalizeLocale, type Locale } from "@/lib/i18n";

function getCookie(name: string) {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export default function LocaleSync({ serverLocale }: { serverLocale: Locale }) {
  const router = useRouter();

  useEffect(() => {
    try {
      const cookieLocale = getCookie(LOCALE_COOKIE);
      const stored = localStorage.getItem(LOCALE_COOKIE);
      const preferred = normalizeLocale(cookieLocale || stored);

      // Persist both ways
      if (stored !== preferred) localStorage.setItem(LOCALE_COOKIE, preferred);
      if (cookieLocale !== preferred) {
        document.cookie = `${LOCALE_COOKIE}=${preferred}; path=/; max-age=31536000; samesite=lax`;
      }

      // If server rendered with a different locale (e.g. no cookie yet but localStorage had one), refresh once.
      if (preferred !== serverLocale) {
        router.refresh();
      }
    } catch {
      // ignore
    }
  }, [router, serverLocale]);

  return null;
}
