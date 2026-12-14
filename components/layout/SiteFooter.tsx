"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/navigation/TopNav";

export function SiteFooter() {
  const pathname = usePathname();
  if (pathname.startsWith("/simulator")) return null;

  return (
    <footer className="border-t border-line bg-panel/40">
      <div className="mx-auto flex max-w-[1400px] flex-col gap-6 px-4 py-8 sm:flex-row sm:items-start sm:justify-between">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            An educational 3D electronics and ambient backscatter simulation environment. Models are
            simplified link-budget and circuit approximations, not laboratory measurements.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-[12px] sm:grid-cols-3">
          <div className="space-y-1.5">
            <div className="section-title mb-2">Environment</div>
            <Link className="block text-muted hover:text-ink" href="/simulator">
              Simulator
            </Link>
            <Link className="block text-muted hover:text-ink" href="/components">
              Components
            </Link>
            <Link className="block text-muted hover:text-ink" href="/projects">
              Projects
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="section-title mb-2">Learn</div>
            <Link className="block text-muted hover:text-ink" href="/tutorials">
              Tutorials
            </Link>
            <Link className="block text-muted hover:text-ink" href="/documentation">
              Documentation
            </Link>
          </div>
          <div className="space-y-1.5">
            <div className="section-title mb-2">Project</div>
            <Link className="block text-muted hover:text-ink" href="/about">
              About
            </Link>
            <Link className="block text-muted hover:text-ink" href="/documentation#limitations">
              Limitations
            </Link>
          </div>
        </div>
      </div>
      <div className="border-t border-line/70 px-4 py-3 text-center text-[10.5px] text-muted">
        AMBIENT LAB — educational simulator. No external services are required for the core simulation.
      </div>
    </footer>
  );
}
