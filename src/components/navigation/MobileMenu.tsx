"use client";

import { ArrowUpRight, X } from "lucide-react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { CopyButton } from "@/components/ui/Bits";
import { AvailabilityBadge } from "@/components/ui/Static";
import { localePath, type Locale } from "@/lib/i18n";
import type { HeaderProps } from "./Header";
import { LanguageSwitch } from "./LanguageSwitch";
import { TransitionLink } from "./TransitionLink";

export interface MenuItem {
  id: string;
  label: string;
}

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  name: string;
  email: string;
  links: HeaderProps["links"];
  items: MenuItem[];
  availability: HeaderProps["availability"];
  t: HeaderProps["t"];
}

const EASE = [0.16, 1, 0.3, 1] as const;

/** `true` on the client after hydration, `false` on the server (portals need `document`). */
const subscribeNothing = () => () => {};

export function MobileMenu({ open, onClose, locale, name, email, links, items, availability, t }: MobileMenuProps) {
  const mounted = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const panel = useRef<HTMLDivElement>(null);
  const { stop, start } = useSmoothScroll();
  const home = localePath(locale, "/");

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const main = document.getElementById("main");
    const footer = document.querySelector("footer");
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    stop();
    main?.setAttribute("inert", "");
    footer?.setAttribute("inert", "");
    const focusFirst = window.requestAnimationFrame(() => {
      panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panel.current) return;
      const focusable = Array.from(
        panel.current.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      window.cancelAnimationFrame(focusFirst);
      document.removeEventListener("keydown", onKeyDown);
      root.style.overflow = previousOverflow;
      main?.removeAttribute("inert");
      footer?.removeAttribute("inert");
      start();
    };
  }, [open, onClose, stop, start]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <m.div
          key="menu"
          id="site-menu"
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.menuLabel}
          className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-ink"
          initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
          animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
        >
          <div className="shell flex h-[var(--header-h)] shrink-0 items-center justify-between">
            <span className="font-display text-[0.95rem] tracking-[-0.02em]">{name}</span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-11 items-center gap-2.5 rounded-full border border-line-strong pl-4 pr-3.5 text-sm"
            >
              {t.nav.close}
              <X aria-hidden className="size-4" />
            </button>
          </div>

          <nav aria-label={t.nav.label} className="shell flex flex-1 flex-col justify-center py-10">
            <ul className="flex flex-col gap-1">
              {items.map((item, index) => (
                <m.li
                  key={item.id}
                  initial={{ opacity: 0, y: 28 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EASE, delay: 0.18 + index * 0.05 }}
                >
                  <TransitionLink
                    href={`${home}#${item.id}`}
                    onClick={onClose}
                    className="block py-1.5 font-display text-[clamp(2rem,9vw,3.6rem)] font-light leading-[1.08] tracking-[-0.04em] text-paper transition-colors hover:text-marker"
                  >
                    {item.label}
                  </TransitionLink>
                </m.li>
              ))}
            </ul>
          </nav>

          <m.div
            className="shell flex shrink-0 flex-col gap-6 border-t border-line py-8 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.45 }}
          >
            <AvailabilityBadge status={availability.status} label={availability.label} className="text-paper-dim" />
            <div className="flex flex-wrap items-center gap-3">
              <a href={`mailto:${email}`} className="link-line text-base text-paper">
                {email}
              </a>
              <CopyButton
                text={email}
                label={t.common.copy}
                copiedLabel={t.common.copied}
                failedLabel={t.common.copyFailed}
                iconOnly
                className="px-2.5"
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-paper-dim hover:text-paper"
                    >
                      {link.label}
                      <ArrowUpRight aria-hidden className="size-3.5" />
                      <span className="sr-only">({t.common.opensInNewTab})</span>
                    </a>
                  </li>
                ))}
              </ul>
              <LanguageSwitch locale={locale} label={t.common.languageLabel} onNavigate={onClose} />
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
