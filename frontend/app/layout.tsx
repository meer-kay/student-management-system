import type { Metadata } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import Script from "next/script";
import { Providers } from "@/components/providers";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
});

const display = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--font-display",
});

export const metadata: Metadata = {
  title: "Registrar · Student Management",
  description: "Create, search, update, and delete student records stored in Supabase.",
};

const themeScript = `
try {
  var stored = localStorage.getItem("registrar-theme");
  var dark = stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (dark) document.documentElement.dataset.theme = "dark";
} catch (error) {}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${sans.variable} ${display.variable}`}>
        <Script id="theme-script" strategy="beforeInteractive">
          {themeScript}
        </Script>
        <a className="sd-skip" href="#records">
          Skip to records
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
