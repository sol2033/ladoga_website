import type { Metadata } from "next";
import { Oswald, Roboto_Condensed, PT_Mono } from "next/font/google";
import "./globals.css";

const oswald = Oswald({
  subsets: ["latin", "cyrillic"],
  weight: ["500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const robotoCondensed = Roboto_Condensed({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto-condensed",
  display: "swap",
});

const ptMono = PT_Mono({
  subsets: ["latin", "cyrillic"],
  weight: "400",
  variable: "--font-pt-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://ladoga72.ru"),
  alternates: { canonical: "/" },
  title: "Ладога 7.2 — глубокая диагностика ВАЗ с телефона",
  description:
    "Бесплатное приложение для диагностики Lada через ELM327: заводские блоки данных Mode 21/22, нормы АВТОВАЗ и платный ИИ-разбор.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="ru"
      className={`${oswald.variable} ${robotoCondensed.variable} ${ptMono.variable}`}
      suppressHydrationWarning
    >
      <body
        className="bg-paper font-sans text-ink antialiased"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
