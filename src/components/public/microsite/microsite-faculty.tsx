import type { College } from "@/data/colleges";
import { SectionShell } from "./section-shell";

export function MicrositeFaculty({ college }: { college: College }) {
  if (
    !college.faculty ||
    (!college.faculty.leads.length &&
      !college.faculty.roster.length &&
      !college.faculty.secondaryRoster?.length)
  ) {
    return null;
  }
  const { leads, rosterLabel, roster, secondaryRosterLabel, secondaryRoster } = college.faculty;
  const rosters = [
    { label: rosterLabel, members: roster },
    ...(secondaryRoster?.length
      ? [{ label: secondaryRosterLabel, members: secondaryRoster }]
      : []),
  ].filter((r) => r.members.length > 0);

  return (
    <SectionShell
      id="faculty"
      eyebrow="Our people"
      title="Faculty"
      brandColor={college.brandColor}
      tone="white"
    >
      {leads.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl border bg-white p-6"
              style={{ borderColor: `${college.brandColor}20` }}
            >
              <p className="font-display text-lg font-semibold text-[var(--auf-navy)]">
                {lead.name}
              </p>
              <p
                className="mt-1 text-[10px] font-bold uppercase tracking-[0.16em]"
                style={{ color: college.brandColor }}
              >
                {lead.title}
              </p>
            </div>
          ))}
        </div>
      )}

      {rosters.map((group, idx) => {
        const hasPrev = leads.length > 0 || idx > 0;
        return (
          <div
            key={group.label ?? idx}
            className={hasPrev ? "mt-10 border-t pt-10" : ""}
            style={hasPrev ? { borderColor: `${college.brandColor}15` } : undefined}
          >
            {group.label && (
              <p
                className="mb-5 text-[10px] font-bold uppercase tracking-[0.18em]"
                style={{ color: college.brandColor }}
              >
                {group.label}
              </p>
            )}
            <ul className="grid gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
              {group.members.map((name, i) => (
                <li key={i} className="text-sm leading-relaxed text-[var(--auf-text)]">
                  {name}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </SectionShell>
  );
}
