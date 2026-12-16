"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { useSmoothScroll } from "@/components/providers/SmoothScroll";
import { useTransitionNav } from "@/components/providers/Transition";

type TransitionLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

function samePath(a: string, b: string) {
  const clean = (path: string) => path.replace(/\/+$/, "") || "/";
  return clean(a) === clean(b);
}

/**
 * Internal link with page transitions. Links to an anchor on the current page
 * scroll smoothly instead of navigating.
 */
export function TransitionLink({ href, onClick, target, ...rest }: TransitionLinkProps) {
  const { navigate } = useTransitionNav();
  const { scrollTo, scrollToHash } = useSmoothScroll();
  const pathname = usePathname();

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      (target && target !== "_self")
    ) {
      return;
    }
    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    event.preventDefault();
    if (samePath(url.pathname, pathname)) {
      if (url.hash) {
        history.replaceState(null, "", url.hash);
        scrollToHash(url.hash);
      } else {
        scrollTo(0);
      }
      return;
    }
    navigate(`${url.pathname}${url.search}${url.hash}`);
  };

  return <Link href={href} onClick={handleClick} target={target} {...rest} />;
}
