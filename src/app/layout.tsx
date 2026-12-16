import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { fullName, profile } from "@/content/profile";
import { festiveBoot } from "@/lib/season";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const serif = Instrument_Serif({ variable: "--font-serif", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${fullName} | AI & Full-Stack Engineer`,
  description: profile.intro,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e0e10" },
    { media: "(prefers-color-scheme: light)", color: "#fafaf9" },
  ],
};

// Applies the saved theme + accent before first paint (no flash).
const boot = `try{var t=localStorage.getItem('theme');if(t)document.documentElement.dataset.theme=t;var a=localStorage.getItem('accent');if(a)document.documentElement.style.setProperty('--accent',a)}catch(e){}`;
const bootFestive = `try{${festiveBoot}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-theme="dark" className={`${geistSans.variable} ${geistMono.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: boot + bootFestive }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
