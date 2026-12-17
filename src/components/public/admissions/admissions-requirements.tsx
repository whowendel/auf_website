import type { AdmissionsRequirements } from "@/data/admissions";

export function AdmissionsRequirementsSection({
  requirements,
}: {
  requirements: AdmissionsRequirements;
}) {
  return (
    <section id="application-requirements" className="scroll-mt-32 border-b border-auf-border py-14">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
        {requirements.eyebrow}
      </p>
      <h2 className="mb-4 font-display text-2xl font-light text-navy md:text-3xl">
        {requirements.title}
      </h2>
      <p className="mb-6 text-sm leading-relaxed text-auf-muted">{requirements.description}</p>

      <div className="rounded-xl border border-auf-border bg-off-white px-5 py-4 text-xs text-auf-muted">
        Detailed application requirements per applicant category (Freshmen, Transferees, Basic Education, and International Applicants) are being finalized and will be published here soon.
      </div>
    </section>
  );
}
