import type { ReactNode } from "react";
import { PageHeader } from "./page-header";

/** Shared layout for policy pages: header plus readable sections. */
export function LegalPage({ title, updated, intro, sections }: { title: string; updated: string; intro: ReactNode; sections: { heading: string; body: ReactNode }[] }) {
  return (
    <>
      <PageHeader eyebrow="Policies" title={title} crumbs={[{ label: title }]} />
      <div className="container-page py-14 lg:py-20">
        <div className="max-w-prose space-y-10 leading-relaxed text-charcoal/90">
          <div>
            <p className="text-sm text-muted">Last updated: {updated}</p>
            <div className="mt-4">{intro}</div>
          </div>
          {sections.map((s) => (
            <section key={s.heading}>
              <h2 className="text-2xl text-teal">{s.heading}</h2>
              <div className="mt-3 space-y-3">{s.body}</div>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
