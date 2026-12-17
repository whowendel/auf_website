"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AdmissionsTesting } from "@/data/admissions";

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function AdmissionsTesting({ testing }: { testing: AdmissionsTesting }) {
  const [open, setOpen] = useState<string | null>("aufcat");
  const [activeCategory, setActiveCategory] = useState<string>(
    testing.scheduleCategories[0]?.id ?? "college"
  );

  const selectedCategory =
    testing.scheduleCategories.find((c) => c.id === activeCategory) ??
    testing.scheduleCategories[0];

  return (
    <section id="testing-dates" className="scroll-mt-32 border-b border-auf-border pb-14 pt-2">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
        {testing.eyebrow}
      </p>
      <h2 className="mb-4 font-display text-2xl font-light text-navy md:text-3xl">{testing.title}</h2>
      <p className="mb-6 text-sm leading-relaxed text-auf-muted">{testing.description}</p>

      {/* Important notice & exceptions */}
      <div className="mb-8 space-y-3 rounded-xl border border-gold/30 bg-gold/5 p-5">
        <p className="text-xs font-semibold text-navy">
          <span className="mr-1.5 uppercase tracking-wider text-gold">Important:</span>
          {testing.importantNotice}
        </p>
        <ul className="space-y-1 text-xs text-auf-muted">
          {testing.exceptions.map((ex, i) => (
            <li key={i} className="flex items-start gap-2">
              <span aria-hidden className="mt-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-navy/40" />
              <span>{ex}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Exam type accordion */}
      <div className="mb-10 space-y-3">
        {testing.examTypes.map((exam) => {
          const isOpen = open === exam.id;
          return (
            <div key={exam.id} className="overflow-hidden rounded-2xl border border-auf-border bg-white transition-shadow hover:shadow-sm">
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : exam.id)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-4 px-6 py-4 text-left"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-navy text-[10px] font-bold text-gold text-center leading-tight px-1">
                  {exam.acronym}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-navy md:text-base">{exam.name}</p>
                </div>
                <motion.span
                  animate={{ rotate: isOpen ? 45 : 0 }}
                  transition={{ duration: 0.2, ease: EASE_OUT }}
                  className="shrink-0 text-xl leading-none text-navy/30"
                >+</motion.span>
              </button>

              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: EASE_OUT }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-auf-border px-6 pb-6 pt-5">
                      <p className="mb-5 text-sm leading-relaxed text-auf-muted">{exam.description}</p>
                      <div className="grid gap-6 md:grid-cols-2">
                        <div>
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-navy/50">Eligibility</p>
                          <p className="text-sm text-auf-muted">{exam.eligibility}</p>
                        </div>
                        <div>
                          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-navy/50">Registration Steps</p>
                          <ol className="space-y-1.5">
                            {exam.registrationSteps.map((step, i) => (
                              <li key={i} className="flex items-start gap-2.5 text-xs text-auf-muted">
                                <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-navy/10 text-[9px] font-bold text-navy">
                                  {i + 1}
                                </span>
                                {step}
                              </li>
                            ))}
                          </ol>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      {/* Schedule tables by category */}
      <div>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-navy/40">
            AY 2027–2028 Examination Schedules
          </p>
          <div className="inline-flex rounded-xl border border-auf-border bg-off-white p-1">
            {testing.scheduleCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeCategory === cat.id
                    ? "bg-navy text-white"
                    : "text-auf-muted hover:text-navy"
                }`}
              >
                {cat.title}
              </button>
            ))}
          </div>
        </div>

        {selectedCategory && (
          <div className="space-y-8">
            {selectedCategory.tables.map((tbl) => (
              <div key={tbl.id} className="space-y-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-navy md:text-lg">
                    {tbl.title}
                  </h3>
                  {tbl.subtitle && (
                    <p className="mt-1 text-xs leading-relaxed text-auf-muted">{tbl.subtitle}</p>
                  )}
                </div>

                <div className="overflow-x-auto rounded-xl border border-auf-border">
                  <table className="w-full min-w-[540px] text-sm">
                    <thead className="border-b border-auf-border bg-off-white">
                      <tr>
                        {tbl.headers.map((h) => (
                          <th key={h} className="px-4 py-3 text-left text-[10px] font-bold uppercase tracking-[0.12em] text-navy/50">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={ri} className="border-b border-auf-border last:border-0">
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className={`px-4 py-3 ${ci === 0 ? "font-semibold text-navy" : "text-auf-muted"}`}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {tbl.reminder && (
                  <p className="rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-2.5 text-xs text-amber-900">
                    <span className="font-semibold">Important Reminder: </span>
                    {tbl.reminder}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs text-auf-muted">
          <a
            href={testing.emailDirectoryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-navy underline underline-offset-2 hover:text-gold"
          >
            Admissions Team Email Directory ↗
          </a>
          <span className="text-auf-border">|</span>
          <a
            href={testing.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-navy underline underline-offset-2 hover:text-gold"
          >
            facebook.com/MagingAngelenean ↗
          </a>
        </div>
      </div>
    </section>
  );
}
