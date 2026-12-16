import { ArrowUpRight } from "lucide-react";
import type { Dictionary } from "@/content";
import { profile } from "@/content/profile";
import { techEdges, techGroups, techNodes } from "@/content/stack";
import { Blueprint } from "@/components/blueprint/Blueprint";
import { ContactForm } from "@/components/contact/ContactForm";
import { NodeGraph } from "@/components/graph/NodeGraph";
import { CopyButton } from "@/components/ui/Bits";
import { RevealText, SectionIntro } from "@/components/ui/Reveal";
import { AvailabilityBadge } from "@/components/ui/Static";
import { localePath, type Locale } from "@/lib/i18n";
import { ProcessTimeline } from "./Process";
import { ServicesBoard } from "./Services";

export function ServicesSection({ locale, t }: { locale: Locale; t: Pick<Dictionary, "services"> }) {
  return (
    <section id="services" aria-labelledby="services-title" className="section-y border-t border-line">
      <div className="shell">
        <SectionIntro id="services-title" label={t.services.title} heading={t.services.heading} intro={t.services.intro} />
        <ServicesBoard t={t.services} contactHref={`${localePath(locale, "/")}#contact`} />
      </div>
    </section>
  );
}

export function StackSection({ t }: { t: Pick<Dictionary, "stack"> }) {
  const { stack } = t;
  return (
    <section id="stack" aria-labelledby="stack-title" className="section-y border-t border-line">
      <div className="shell">
        <SectionIntro id="stack-title" label={stack.title} heading={stack.heading} intro={stack.intro} />
        <NodeGraph
          groups={techGroups.map((id) => ({ id, label: stack.groups[id] }))}
          nodes={techNodes.map((node) => ({ ...node, note: stack.notes[node.id] }))}
          edges={techEdges}
          initial="nextjs"
          filterable
          monoLabels
          labels={{ graph: stack.graphLabel, connects: stack.connects, all: stack.all, filter: stack.filterLabel }}
        />
      </div>
    </section>
  );
}

export function ProcessSection({ t }: { t: Pick<Dictionary, "process"> }) {
  return (
    <section id="process" aria-labelledby="process-title" className="section-y border-t border-line">
      <div className="shell">
        <SectionIntro id="process-title" label={t.process.title} heading={t.process.heading} intro={t.process.intro} />
        <ProcessTimeline t={t.process} />
      </div>
    </section>
  );
}

export function BlueprintSection({ locale, t }: { locale: Locale; t: Pick<Dictionary, "blueprint"> }) {
  return (
    <section id="blueprint" aria-labelledby="blueprint-title" className="section-y border-t border-line">
      <div className="shell">
        <SectionIntro id="blueprint-title" label={t.blueprint.title} heading={t.blueprint.heading} intro={t.blueprint.intro} />
        <Blueprint locale={locale} t={t.blueprint} />
      </div>
    </section>
  );
}

export function ContactSection({
  locale,
  t,
}: {
  locale: Locale;
  t: Pick<Dictionary, "contact" | "common" | "availability">;
}) {
  const { contact, common } = t;
  return (
    <section id="contact" aria-labelledby="contact-title" className="section-y border-t border-line">
      <div className="shell">
        <RevealText
          as="h2"
          id="contact-title"
          text={contact.heading}
          className="max-w-[14ch] font-display text-[clamp(2.5rem,7.6vw,8.2rem)] font-light leading-[0.98] tracking-[-0.045em] text-paper"
        />

        <div className="layout-grid mt-[clamp(3rem,7vw,6rem)] gap-y-16">
          <div className="col-span-4 flex flex-col gap-10 md:col-span-4">
            <p className="max-w-[34ch] text-lead text-paper-dim">{contact.intro}</p>

            <div>
              <p className="text-sm text-paper-faint">{contact.direct}</p>
              <a
                href={`mailto:${profile.email}`}
                className="link-line mt-2 inline-block break-all font-display text-subtitle font-light tracking-[-0.02em] text-paper"
              >
                {profile.email}
              </a>
              <div className="mt-4">
                <CopyButton
                  text={profile.email}
                  label={contact.copyEmail}
                  copiedLabel={common.copied}
                  failedLabel={common.copyFailed}
                />
              </div>
            </div>

            <div>
              <p className="text-sm text-paper-faint">{contact.elsewhere}</p>
              <ul className="mt-3 flex flex-col gap-2">
                {profile.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="group inline-flex items-center gap-1.5 text-paper transition-colors hover:text-marker"
                    >
                      {link.label}
                      <ArrowUpRight aria-hidden className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      <span className="sr-only">({common.opensInNewTab})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <AvailabilityBadge status={profile.availability} label={t.availability[profile.availability]} className="text-sm text-paper-dim" />
          </div>

          <div className="col-span-4 md:col-span-7 md:col-start-6">
            <ContactForm locale={locale} email={profile.email} t={contact} common={common} />
          </div>
        </div>
      </div>
    </section>
  );
}
