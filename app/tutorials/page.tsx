"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Clock, GraduationCap } from "lucide-react";
import { TUTORIALS } from "@/lib/content/tutorials";
import { getSpec } from "@/lib/component-registry";

export default function TutorialsPage() {
  const [activeId, setActiveId] = useState(TUTORIALS[0].id);
  const index = TUTORIALS.findIndex((t) => t.id === activeId);
  const tutorial = TUTORIALS[index];

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-10">
      <header>
        <span className="section-title">Tutorials</span>
        <h1 className="mt-1 text-[28px] font-semibold tracking-tight text-ink">Learn by building the link</h1>
        <p className="mt-2 max-w-2xl text-[13px] leading-relaxed text-muted">
          Ten short sessions written for a first-year electronics student. Each one explains a concept, shows the
          steps in the simulator, lists the components you need and ends with something to try.
        </p>
      </header>

      <div className="mt-6 grid gap-5 lg:grid-cols-[300px_1fr]">
        <nav className="h-max rounded-lg border border-line bg-panel p-2 lg:sticky lg:top-20">
          <div className="flex items-center gap-1.5 px-2 py-1.5 text-[10.5px] uppercase tracking-wide text-muted">
            <BookOpen size={12} /> Curriculum
          </div>
          <div className="space-y-0.5">
            {TUTORIALS.map((item, i) => (
              <button
                key={item.id}
                onClick={() => setActiveId(item.id)}
                className={`flex w-full items-start gap-2 rounded px-2 py-1.5 text-left transition-colors ${
                  item.id === activeId ? "bg-rf/10 text-ink" : "text-muted hover:bg-panel2 hover:text-ink"
                }`}
              >
                <span className={`mono mt-0.5 text-[9px] ${item.id === activeId ? "text-rf" : "text-muted/60"}`}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[11.5px] leading-snug">{item.title.replace(/^\d+\.\s/, "")}</span>
              </button>
            ))}
          </div>
        </nav>

        <article className="rounded-lg border border-line bg-panel p-5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="chip">
              <GraduationCap size={11} /> {tutorial.level}
            </span>
            <span className="chip">
              <Clock size={11} /> {tutorial.minutes} min
            </span>
            <span className="mono text-[10px] text-muted">
              Lesson {index + 1} of {TUTORIALS.length}
            </span>
          </div>
          <h2 className="mt-3 text-[21px] font-semibold text-ink">{tutorial.title}</h2>
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">{tutorial.summary}</p>

          <div className="mt-5 space-y-4">
            {tutorial.steps.map((step) => (
              <section key={step.title}>
                <h3 className="text-[13px] font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-[12px] leading-relaxed text-muted">{step.body}</p>
              </section>
            ))}
          </div>

          {tutorial.components.length > 0 && (
            <section className="mt-6">
              <div className="section-title mb-1.5">Relevant components</div>
              <div className="flex flex-wrap gap-1.5">
                {tutorial.components.map((id) => {
                  const spec = getSpec(id);
                  if (!spec) return null;
                  return (
                    <Link
                      key={id}
                      href="/components"
                      className="chip hover:border-rf/40 hover:text-ink"
                      title={spec.short}
                    >
                      {spec.name}
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          <section className="mt-5 rounded border border-ok/25 bg-ok/5 p-3">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-ok">
              <CheckCircle2 size={13} /> Practice task
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-muted">{tutorial.practice}</p>
            <Link href="/simulator" className="btn mt-2 text-[11px]">
              Open the simulator
            </Link>
          </section>

          <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
            <button
              className="btn"
              disabled={index === 0}
              onClick={() => setActiveId(TUTORIALS[Math.max(0, index - 1)].id)}
            >
              <ArrowLeft size={13} /> Previous
            </button>
            <button
              className="btn btn-primary"
              disabled={index === TUTORIALS.length - 1}
              onClick={() => setActiveId(TUTORIALS[Math.min(TUTORIALS.length - 1, index + 1)].id)}
            >
              Next lesson <ArrowRight size={13} />
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
