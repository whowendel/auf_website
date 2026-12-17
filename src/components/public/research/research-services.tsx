import type { ResearchServices } from "@/data/research";
import { DownloadableFormList } from "@/components/public/page-layout/downloadable-form-list";

export function ResearchServices({ services }: { services: ResearchServices }) {
  return (
    <section id="services-support" className="scroll-mt-32 border-b border-auf-border py-14">
      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-gold">
        {services.eyebrow}
      </p>
      <h2 className="mb-4 font-display text-2xl font-light text-navy md:text-3xl">{services.title}</h2>
      <p className="mb-10 text-sm leading-relaxed text-auf-muted">{services.description}</p>

      {services.programs && services.programs.length > 0 && (
        <div className="mb-12 grid gap-6 md:grid-cols-2">
          {services.programs.map((prog) => (
            <div key={prog.id} className="rounded-xl border border-auf-border bg-off-white p-5">
              <h3 className="font-display text-base font-semibold text-navy">{prog.title}</h3>
              <p className="mt-2 text-xs leading-relaxed text-auf-muted">{prog.description}</p>
              {prog.bullets && prog.bullets.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {prog.bullets.map((b, bi) => (
                    <li key={bi} className="flex items-start gap-2 text-xs text-auf-muted">
                      <span aria-hidden className="mt-1.5 inline-block h-1 w-1 shrink-0 rounded-full bg-gold" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
              {prog.link && (
                <a
                  href={prog.link.href}
                  target={prog.link.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel={prog.link.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-navy underline underline-offset-2 hover:text-gold"
                >
                  {prog.link.label} ↗
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {services.categories.map((cat) => (
          <div key={cat.id}>
            <div className="mb-3 flex items-center gap-2.5">
              <span className="h-0.5 w-5 bg-navy/30" aria-hidden />
              <h3 className="font-display text-base font-semibold text-navy">{cat.title}</h3>
            </div>
            <p className="mb-4 text-xs leading-relaxed text-auf-muted">{cat.description}</p>
            <DownloadableFormList forms={cat.forms} accentColor="var(--auf-navy)" />
          </div>
        ))}
      </div>
    </section>
  );
}
