import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { ScrollToTop } from "@/components/ScrollToTop";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
});

export const metadata: Metadata = {
  title: "Gumiho — Watch K-Dramas & Shows",
  description:
    "A calm, easy place to find and watch Korean dramas and American shows.",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
    ],
    apple: "/apple-icon.png",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#19191b] text-[#f5f4f0] font-sans antialiased selection:bg-[#d6b27e]/30 selection:text-white">
        <Navbar />
        <main className="flex-1">{children}</main>
        <ScrollToTop />
        <footer className="mt-20 border-t border-white/[0.07] py-10 text-center text-xs text-white/45">
          <p className="font-serif text-sm text-white/70">Gumiho</p>
          <p className="mt-1.5 text-[11px] text-white/35">
            © {new Date().getFullYear()} Gumiho • Show details come from public TV guides.
          </p>
        </footer>
      </body>
    </html>
  );
}
