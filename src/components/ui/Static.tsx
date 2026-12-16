import type { Availability } from "@/content/types";
import { cn } from "@/lib/utils";

/** CSS-only intro: a counter and a marker line, then the sheet lifts away. */
export function Loader({ name }: { name: string }) {
  return (
    <div className="loader" aria-hidden="true">
      <div className="loader__row">
        <span className="loader__name">{name}</span>
        <span className="loader__count" />
      </div>
      <span className="loader__line" />
    </div>
  );
}

export function AvailabilityBadge({
  status,
  label,
  className,
}: {
  status: Availability;
  label: string;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className={cn("pulse-dot shrink-0", status === "booked" ? "text-paper-faint" : "text-marker")} aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}

export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
