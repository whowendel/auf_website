import type { College } from "@/data/colleges";
import { SectionShell } from "./section-shell";

export function MicrositeDirectory({ college }: { college: College }) {
  if (!college.directory?.length) return null;

  return (
    <SectionShell
      id="directory"
      eyebrow="Our people"
      title="College Directory"
      brandColor={college.brandColor}
      tone="tint"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {college.directory.map((person) => (
          <div
            key={person.id}
            className="rounded-2xl border bg-white p-6"
            style={{ borderColor: `${college.brandColor}20` }}
          >
            <p className="font-display text-lg font-semibold text-[var(--auf-navy)]">
              {person.name}
            </p>
            <p
              className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em]"
              style={{ color: college.brandColor }}
            >
              {person.title}
            </p>
            {person.details?.map((line, i) => (
              <p key={i} className="mt-3 text-sm leading-relaxed text-[var(--auf-text)]">
                {line}
              </p>
            ))}
          </div>
        ))}
      </div>
    </SectionShell>
  );
}
