"use client";

import type { ComponentProps, ReactNode } from "react";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import { buttonClass, type ButtonSize, type ButtonVariant } from "@/lib/styles";
import { cn } from "@/lib/utils";
import { Magnetic } from "./Magnetic";

/** Label that rolls to a second copy on hover. The copy is hidden from assistive tech. */
export function RollLabel({ children }: { children: string }) {
  return (
    <span className="roll">
      <span>{children}</span>
      <span aria-hidden="true">{children}</span>
    </span>
  );
}

type ButtonLinkProps = Omit<ComponentProps<typeof TransitionLink>, "children" | "className"> & {
  children: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  magnetic?: boolean;
  icon?: ReactNode;
  className?: string;
  /** Classes for the magnetic wrapper (e.g. responsive visibility). */
  wrapperClassName?: string;
};

export function ButtonLink({
  children,
  variant = "primary",
  size = "md",
  magnetic = true,
  icon,
  className,
  wrapperClassName,
  ...rest
}: ButtonLinkProps) {
  const link = (
    <TransitionLink className={cn(buttonClass(variant, size), className)} {...rest}>
      <RollLabel>{children}</RollLabel>
      {icon}
    </TransitionLink>
  );
  return magnetic ? <Magnetic className={wrapperClassName}>{link}</Magnetic> : link;
}
