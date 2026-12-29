import type { Metadata } from "next";
import { Montserrat, Lato } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import WebVitalsReporter from "@/components/WebVitalsReporter";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-lato",
  display: "swap",
});

export const metadata: Metadata = {
  title: "FindSeat: Temukan Tempat Dudukmu",
  description:
    "Cari dan pilih tempat duduk yang tersedia di perpustakaan, ruang belajar, dan coworking space.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${montserrat.variable} ${lato.variable}`}>
      <body className="bg-[#fafafa] text-[#272727] antialiased">
        <WebVitalsReporter />
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#c6ef2e] focus:px-5 focus:py-3 focus:font-bold focus:text-[#1a1a1a]"
        >
          Lewati ke konten utama
        </a>

        <SiteHeader />

        <main id="konten-utama" className="min-h-[70vh]">
          {children}
        </main>

        <SiteFooter />
      </body>
    </html>
  );
}