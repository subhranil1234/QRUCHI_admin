"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/cn";

/**
 * Global SVG gooey filter + delegated touch/tap pulse listener mounted once at root layout.
 * Ensures mobile/touch taps run the full 4-blob Saffron-Yellow sweep instead of aborting
 * on quick finger release, and prevents sticky :hover on touchscreens.
 */
export function GooeyFilterSvg() {
  useEffect(() => {
    const timers = new WeakMap<Element, number>();

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const btn = target.closest(".blob-btn");
      if (!btn) return;
      if (btn instanceof HTMLButtonElement && btn.disabled) return;

      const existing = timers.get(btn);
      if (existing) {
        window.clearTimeout(existing);
      }

      btn.setAttribute("data-blob-active", "true");
      const timerId = window.setTimeout(() => {
        btn.removeAttribute("data-blob-active");
        timers.delete(btn);
      }, 620);
      timers.set(btn, timerId);
    };

    document.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      version="1.1"
      aria-hidden="true"
      focusable="false"
      className="pointer-events-none fixed h-0 w-0 overflow-hidden"
    >
      <defs>
        <filter id="qruchi-goo">
          <feGaussianBlur
            in="SourceGraphic"
            result="blur"
            stdDeviation="10"
          />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 21 -7"
            result="goo"
          />
          <feBlend in2="goo" in="SourceGraphic" result="mix" />
        </filter>
      </defs>
    </svg>
  );
}

export function BlobLayers() {
  return (
    <span className="blob-btn__inner" aria-hidden="true">
      <span className="blob-btn__blobs">
        <span className="blob-btn__blob" />
        <span className="blob-btn__blob" />
        <span className="blob-btn__blob" />
        <span className="blob-btn__blob" />
      </span>
    </span>
  );
}

export type BlobVariant = "primary" | "secondary" | "selected" | "card";

interface BlobButtonProps {
  children: ReactNode;
  variant?: BlobVariant;
  className?: string;
  contentClassName?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  ariaLabel?: string;
  ariaPressed?: boolean;
  ariaExpanded?: boolean;
  ariaSelected?: boolean;
  ariaChecked?: boolean;
  role?: string;
  title?: string;
}

export function BlobButton({
  children,
  variant = "primary",
  className,
  contentClassName,
  onClick,
  disabled,
  type = "button",
  ariaLabel,
  ariaPressed,
  ariaExpanded,
  ariaSelected,
  ariaChecked,
  role,
  title,
}: BlobButtonProps) {
  const prefersReduced = useReducedMotion();

  const variantClass =
    variant === "primary"
      ? "blob-btn--primary"
      : variant === "selected"
        ? "blob-btn--selected"
        : variant === "card"
          ? "blob-btn--card"
          : "blob-btn--secondary";

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-expanded={ariaExpanded}
      aria-selected={ariaSelected}
      aria-checked={ariaChecked}
      role={role}
      title={title}
      whileTap={prefersReduced || disabled ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.1 }}
      className={cn("blob-btn", variantClass, className)}
    >
      <span className={cn("blob-btn__content", contentClassName)}>
        {children}
      </span>
      <BlobLayers />
    </motion.button>
  );
}

interface BlobLinkProps {
  href: string;
  children: ReactNode;
  variant?: BlobVariant;
  className?: string;
  contentClassName?: string;
  onClick?: () => void;
  ariaLabel?: string;
  ariaCurrent?: "page" | undefined;
}

export function BlobLink({
  href,
  children,
  variant = "primary",
  className,
  contentClassName,
  onClick,
  ariaLabel,
  ariaCurrent,
}: BlobLinkProps) {
  const variantClass =
    variant === "primary"
      ? "blob-btn--primary"
      : variant === "selected"
        ? "blob-btn--selected"
        : variant === "card"
          ? "blob-btn--card"
          : "blob-btn--secondary";

  return (
    <Link
      href={href}
      onClick={onClick}
      aria-label={ariaLabel}
      aria-current={ariaCurrent}
      className={cn("blob-btn", variantClass, className)}
    >
      <span className={cn("blob-btn__content", contentClassName)}>
        {children}
      </span>
      <BlobLayers />
    </Link>
  );
}
