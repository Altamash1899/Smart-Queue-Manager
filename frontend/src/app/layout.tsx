import type { Metadata, Viewport } from "next";
import { Instrument_Serif } from "next/font/google";
import localFont from "next/font/local";
import { AuthProvider } from "@/context/AuthContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { LenisProvider } from "@/context/LenisContext";
import { NoiseOverlay } from "@/components/NoiseOverlay";
import "./globals.css";

const cabinetGrotesk = localFont({
  src: "../fonts/cabinet-grotesk-variable.woff2",
  variable: "--font-ui",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: "Smart Queue Manager — Digital Token Queue System",
  description:
    "A digital queue management system with token generation, real-time queue status, and admin controls.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F5F2ED",
};

const themeScript = `
(function() {
  try {
    var t = localStorage.getItem('theme');
    if (t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.documentElement.classList.add('dark');
    }
  } catch(e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${cabinetGrotesk.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="noise-overlay min-h-screen bg-warm-white dark:bg-[#1a1816] text-charcoal dark:text-[#e8e4de] font-ui antialiased">
        <ThemeProvider>
          <LenisProvider>
            <AuthProvider>
              <NoiseOverlay />
              <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[10000] focus:px-4 focus:py-2 focus:bg-charcoal focus:text-warm-white focus:rounded-[var(--radius-sm)] focus:outline-2 focus:outline-terracotta">
                Skip to main content
              </a>
              {children}
            </AuthProvider>
          </LenisProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
