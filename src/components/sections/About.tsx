import type { Dictionary } from "@/content";
import { profile } from "@/content/profile";
import { LocalTime } from "@/components/ui/Bits";
import { SectionIntro } from "@/components/ui/Reveal";
import type { Locale } from "@/lib/i18n";
import { fill } from "@/lib/utils";

export function About({ locale, t }: { locale: Locale; t: Pick<Dictionary, "about"> }) {
  const { about } = t;
  const facts = [
    { term: about.facts.based, value: profile.location[locale] },
    { term: about.facts.collaboration, value: about.facts.collaborationValue },
    { term: about.facts.languages, value: profile.languages.join(", ") },
  ];

  return (
    <section id="about" aria-labelledby="about-title" className="section-y border-t border-line">
      <div className="shell">
        <SectionIntro id="about-title" label={about.title} heading={about.heading} />

        <div className="layout-grid gap-y-14">
          <dl className="col-span-4 grid gap-6 self-start text-sm md:sticky md:top-28 md:col-span-3">
            {facts.map((fact) => (
              <div key={fact.term}>
                <dt className="text-paper-faint">{fact.term}</dt>
                <dd className="mt-1 text-paper">{fact.value}</dd>
              </div>
            ))}
            <div>
              <dt className="text-paper-faint">{about.facts.timeZone}</dt>
              <dd className="mt-1 text-paper">
                <LocalTime timeZone={profile.timeZone} locale={locale} />
              </dd>
            </div>
          </dl>

          <div className="col-span-4 md:col-span-9 md:col-start-4">
            <p className="max-w-[34ch] font-display text-subtitle font-light leading-[1.4] tracking-[-0.02em] text-paper">
              {fill(about.lead, { name: profile.name })}
            </p>

            <div className="mt-16 grid gap-x-12 gap-y-12 sm:grid-cols-2">
              {about.blocks.map((block, index) => (
                <div key={block.title}>
                  <h3 className="font-sans text-base font-medium text-paper">{block.title}</h3>
                  <p className="mt-3 max-w-[44ch] text-paper-dim">{block.text}</p>
                  {index === 2 ? (
                    <a href="#stack" className="link-line mt-4 inline-block text-sm text-paper">
                      {about.stackLink}
                    </a>
                  ) : null}
                </div>
              ))}
            </div>

            <div className="mt-20 border-t border-line pt-10">
              <h3 className="font-sans text-sm text-paper-faint">{about.principlesTitle}</h3>
              <ul className="mt-8 grid gap-x-12 gap-y-10 sm:grid-cols-2">
                {about.principles.map((principle) => (
                  <li key={principle.title}>
                    <p className="font-display text-subtitle font-light tracking-[-0.02em] text-paper">{principle.title}</p>
                    <p className="mt-2 max-w-[40ch] text-paper-dim">{principle.text}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
