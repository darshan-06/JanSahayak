import type { Metadata } from "next";
import {
  Noto_Sans_Devanagari,
  Noto_Sans_Kannada,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

const notoSansKannada = Noto_Sans_Kannada({
  variable: "--font-kannada",
  subsets: ["kannada", "latin"],
  weight: ["400", "500", "600", "700"],
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "JanSahayak — ಜನಸಹಾಯಕ | Karnataka Government Scheme Assistant",
  description:
    "ನಿಮ್ಮ ಸರ್ಕಾರಿ ಸೌಲಭ್ಯಗಳನ್ನು ತಿಳಿಯಿರಿ, ಅರ್ಹತೆ ಪರಿಶೀಲಿಸಿ, ಅರ್ಜಿಗೆ ಸಿದ್ಧರಾಗಿ. Understand your government benefits. Check eligibility. Get application-ready.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="kn"
      suppressHydrationWarning
      className={`${notoSansKannada.variable} ${notoSansDevanagari.variable} ${plusJakartaSans.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#f7faf8] text-slate-900 dark:bg-[#0a100d] dark:text-slate-100 transition-colors">
        {children}
      </body>
    </html>
  );
}
