"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Sun, X } from "lucide-react";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/simulator", label: "Simulator" },
  { href: "/components", label: "Components" },
  { href: "/projects", label: "Projects" },
  { href: "/tutorials", label: "Tutorials" },
  { href: "/documentation", label: "Documentation" },
  { href: "/about", label: "About" },
];

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="relative flex h-8 w-8 items-center justify-center rounded-md border border-rf/30 bg-rf/10">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" aria-hidden="true">
          <circle cx="12" cy="16" r="1.6" fill="#6d28d9" />
          <path d="M8.4 12.4a5.1 5.1 0 0 1 7.2 0" stroke="#6d28d9" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M5.8 9.6a8.8 8.8 0 0 1 12.4 0" stroke="#0d9488" strokeWidth="1.4" strokeLinecap="round" opacity="0.9" />
          <path d="M12 16V6.5" stroke="#6d28d9" strokeWidth="1.2" strokeLinecap="round" opacity="0.55" />
        </svg>
      </span>
      {!compact && (
        <span className="leading-none">
          <span className="block text-[13px] font-bold tracking-[0.16em] text-ink">AMBIENT LAB</span>
          <span className="mt-0.5 block text-[9px] tracking-[0.08em] text-muted">
            3D Electronics &amp; Backscatter Simulation
          </span>
        </span>
      )}
    </div>
  );
}

export function TopNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const toggleTheme = () => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    try {
      window.localStorage.setItem("ambient-lab.theme", next ? "dark" : "light");
    } catch {
      /* storage may be unavailable */
    }
    setDark(next);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-4 px-4">
        <Link href="/" className="shrink-0" aria-label="Ambient Lab home">
          <Logo />
        </Link>

        <nav className="ml-4 hidden flex-1 items-center gap-0.5 lg:flex">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded px-2.5 py-1.5 text-[12.5px] transition-colors ${
                  active ? "text-ink" : "text-muted hover:text-ink"
                }`}
              >
                {link.label}
                {active && <span className="absolute inset-x-2 -bottom-[9px] h-[2px] rounded bg-rf" />}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            className="btn-icon"
            onClick={toggleTheme}
            aria-label={dark ? "Switch to white theme" : "Switch to dark theme"}
            title={dark ? "White theme" : "Dark theme"}
          >
            {dark ? <Sun size={15} /> : <Moon size={15} />}
          </button>
          <Link href="/simulator" className="btn btn-primary hidden sm:inline-flex">
            Open Simulator
          </Link>
          <button
            className="btn-icon lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle navigation"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-panel px-4 py-2 lg:hidden">
          {LINKS.map((link) => {
            const active = link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`block rounded px-2 py-2 text-[13px] ${active ? "bg-panel2 text-rf" : "text-muted"}`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
