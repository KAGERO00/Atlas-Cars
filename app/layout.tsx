import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import LocaleSync from "@/components/LocaleSync";
import { getDir, normalizeLocale, LOCALE_COOKIE } from "@/lib/i18n";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "أطلس كارز | Atlas Cars - سيارات مختارة في مراكش",
  description: "أطلس كارز في مراكش: سيارات مستعملة مختارة بعناية، أسعار واضحة، وتواصل مباشر عبر واتساب.",
  icons: {
    icon: "/logo.png",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieLocale = cookies().get(LOCALE_COOKIE)?.value;
  const locale = normalizeLocale(cookieLocale);
  const dir = getDir(locale);

  return (
    <html lang={locale} dir={dir}>
      <body className={`${cairo.variable} font-sans antialiased`}>
        <LocaleSync serverLocale={locale} />
        {children}
      </body>
    </html>
  );
}
