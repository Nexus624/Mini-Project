import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/navigation/TopNav";
import { SiteFooter } from "@/components/layout/SiteFooter";

export const metadata: Metadata = {
  title: "AMBIENT LAB — 3D Electronics & Backscatter Simulation",
  description:
    "An interactive 3D electronics workbench for building circuits and demonstrating ambient backscatter communication with RF energy harvesting and binary decoding.",
};

// Light is the default theme; the dark palette is opt-in and remembered.
const themeScript = `try{var t=localStorage.getItem('ambient-lab.theme');if(t==='dark'){document.documentElement.classList.add('dark')}}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen bg-bg text-ink antialiased">
        <TopNav />
        <main className="min-h-[calc(100vh-56px)]">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
