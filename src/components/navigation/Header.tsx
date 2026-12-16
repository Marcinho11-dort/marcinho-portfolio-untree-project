"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { Dictionary } from "@/content";
import type { Availability } from "@/content/types";
import { localePath, stripLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ButtonLink, RollLabel } from "@/components/ui/Button";
import { LanguageSwitch } from "./LanguageSwitch";
import { MobileMenu, type MenuItem } from "./MobileMenu";
import { TransitionLink } from "./TransitionLink";

export interface HeaderProps {
  locale: Locale;
  name: string;
  email: string;
  links: ReadonlyArray<{ label: string; href: string }>;
  availability: { status: Availability; label: string };
  t: {
    nav: Dictionary["nav"];
    common: Pick<Dictionary["common"], "languageLabel" | "copy" | "copied" | "copyFailed" | "opensInNewTab">;
  };
}

const SPY_IDS = ["top", "work", "about", "services", "stack", "process", "blueprint", "contact"];

function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  useEffect(() => {
    if (!enabled) return;
    const elements = SPY_IDS.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => !!el);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-42% 0px -55% 0px" },
    );
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [enabled]);
  return enabled ? active : null;
}

export function Header({ locale, name, email, links, availability, t }: HeaderProps) {
  const pathname = usePathname();
  const isHome = stripLocale(pathname) === "/";
  const active = useActiveSection(isHome);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuButton.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 320);
        lastY = y;
      }
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const home = localePath(locale, "/");
  const navItems: MenuItem[] = [
    { id: "work", label: t.nav.work },
    { id: "about", label: t.nav.about },
    { id: "services", label: t.nav.services },
    { id: "process", label: t.nav.process },
    { id: "blueprint", label: t.nav.blueprint },
  ];
  const menuItems: MenuItem[] = [
    { id: "work", label: t.nav.work },
    { id: "about", label: t.nav.about },
    { id: "services", label: t.nav.services },
    { id: "stack", label: t.nav.stack },
    { id: "process", label: t.nav.process },
    { id: "blueprint", label: t.nav.blueprint },
    { id: "contact", label: t.nav.contact },
  ];

  return (
    <>
      <header
        data-site-header=""
        onFocusCapture={() => setHidden(false)}
        style={{ transform: hidden && !menuOpen ? "translateY(-100%)" : undefined }}
        className={cn(
          "fixed inset-x-0 top-0 z-50 border-b transition-[transform,background-color,border-color] duration-500 ease-[var(--ease-out-expo)]",
          scrolled ? "border-line bg-ink" : "border-transparent bg-transparent",
        )}
      >
        <div className="shell intro-fade flex h-[var(--header-h)] items-center justify-between gap-6" style={{ "--d": "0.3s" } as CSSProperties}>
          <TransitionLink
            href={home}
            className="min-w-0 truncate font-display text-[0.95rem] font-normal tracking-[-0.02em] text-paper"
            aria-label={`${name}, ${t.nav.home}`}
          >
            {name}
          </TransitionLink>

          <nav aria-label={t.nav.label} className="hidden lg:block">
            <ul className="flex items-center gap-7 xl:gap-9">
              {navItems.map((item) => {
                const current = active === item.id;
                return (
                  <li key={item.id}>
                    <TransitionLink
                      href={`${home}#${item.id}`}
                      aria-current={current ? "true" : undefined}
                      className={cn(
                        "relative flex items-center gap-2 text-sm transition-colors",
                        current ? "text-paper" : "text-paper-dim hover:text-paper",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-1.5 rounded-full bg-marker transition-[opacity,scale] duration-300",
                          current ? "scale-100 opacity-100" : "scale-0 opacity-0",
                        )}
                      />
                      <RollLabel>{item.label}</RollLabel>
                    </TransitionLink>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-4">
            <LanguageSwitch locale={locale} label={t.common.languageLabel} />
            <ButtonLink href={`${home}#contact`} variant="light" size="sm" wrapperClassName="hidden lg:inline-flex">
              {t.nav.cta}
            </ButtonLink>
            <button
              ref={menuButton}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen(true)}
              className="flex h-11 min-w-11 items-center justify-center gap-2.5 rounded-full border border-line-strong px-3.5 text-sm text-paper xs:pl-4 lg:hidden"
            >
              <span className="max-xs:sr-only">{t.nav.menu}</span>
              <Menu aria-hidden className="size-4" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu
        open={menuOpen}
        onClose={closeMenu}
        locale={locale}
        name={name}
        email={email}
        links={links}
        items={menuItems}
        availability={availability}
        t={t}
      />
    </>
  );
}
