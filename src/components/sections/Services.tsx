"use client";

import { Plus } from "lucide-react";
import { useId, useState } from "react";
import type { Dictionary } from "@/content";
import { servicesBySituation, situations } from "@/content/services";
import type { SituationId } from "@/content/types";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

/** Explicit row placement so the open panel always sits beside the list on large screens. */
const ROW = ["lg:row-start-1", "lg:row-start-2", "lg:row-start-3", "lg:row-start-4"];

/**
 * Services grouped by the client's starting point. Semantically an accordion
 * (button + region pairs); on large screens the open region moves into the
 * right-hand column so it reads like tabs.
 */
export function ServicesBoard({ t, contactHref }: { t: Dictionary["services"]; contactHref: string }) {
  const [open, setOpen] = useState<SituationId | null>("idea");
  const baseId = useId();

  const toggle = (id: SituationId) => {
    const desktop = window.matchMedia("(min-width: 64rem)").matches;
    setOpen((current) => (current === id && !desktop ? null : id));
  };

  return (
    <div className="grid grid-cols-1 gap-x-[clamp(1rem,2vw,2rem)] border-b border-line lg:grid-cols-12 lg:border-b-0">
      {situations.map((id, index) => {
        const isOpen = open === id;
        const buttonId = `${baseId}-${id}-button`;
        const panelId = `${baseId}-${id}-panel`;
        const situation = t.situations[id];
        return (
          <div key={id} className="contents">
            <h3 className={cn("border-t border-line lg:col-span-6 lg:col-start-1", ROW[index], index === situations.length - 1 && "lg:border-b")}>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(id)}
                className="group flex w-full items-start justify-between gap-6 py-7 text-left md:py-8"
              >
                <span className="flex flex-col gap-1.5">
                  <span
                    className={cn(
                      "font-display text-title font-light transition-colors duration-300",
                      isOpen ? "text-paper" : "text-paper-faint group-hover:text-paper-dim",
                    )}
                  >
                    {situation.title}
                  </span>
                  <span className={cn("font-sans text-base transition-colors duration-300", isOpen ? "text-paper-dim" : "text-paper-faint")}>
                    {situation.lead}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-2 grid size-10 shrink-0 place-items-center rounded-full border transition-[rotate,background-color,border-color,color] duration-500",
                    isOpen ? "rotate-45 border-marker bg-marker text-ink" : "border-line-strong text-paper group-hover:border-paper",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
            </h3>

            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="panel-in pb-10 lg:col-span-5 lg:col-start-8 lg:row-span-4 lg:row-start-1 lg:pb-0 lg:pt-8"
            >
              <div className="flex flex-col gap-10">
                {servicesBySituation[id].map((serviceId) => {
                  const service = t.items[serviceId];
                  return (
                    <article key={serviceId}>
                      <h4 className="font-display text-subtitle font-light tracking-[-0.02em] text-paper">{service.title}</h4>
                      <p className="mt-3 max-w-[46ch] text-paper-dim">{service.value}</p>
                      <p className="mt-5 text-sm text-paper-faint">{t.includes}</p>
                      <ul className="mt-2 grid gap-x-6 gap-y-1.5 text-sm text-paper-dim sm:grid-cols-2">
                        {service.includes.map((item) => (
                          <li key={item} className="flex items-baseline gap-2.5">
                            <span aria-hidden="true" className="h-px w-3 shrink-0 translate-y-[-0.3em] bg-marker" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </article>
                  );
                })}
                <div>
                  <ButtonLink href={contactHref} variant="secondary" size="sm">
                    {t.cta}
                  </ButtonLink>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
