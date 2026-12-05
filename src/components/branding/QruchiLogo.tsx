"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { QRUCHI_BRAND } from "@/config/brand";
import { cn } from "@/lib/cn";

interface QruchiLogoProps {
  className?: string;
  showSubtitle?: boolean;
  subtitleText?: string;
  size?: "sm" | "md" | "lg";
  href?: string;
  onClick?: () => void;
  animated?: boolean;
  compactBadge?: boolean;
}

export function QruchiLogo({
  className,
  showSubtitle = false,
  subtitleText = QRUCHI_BRAND.adminLabel,
  size = "md",
  href,
  onClick,
  animated = true,
  compactBadge = false,
}: QruchiLogoProps) {
  const prefersReduced = useReducedMotion();

  const heightClass =
    size === "sm"
      ? "h-8 sm:h-9"
      : size === "lg"
        ? "h-12"
        : "h-10 sm:h-11";

  const inner = (
    <motion.div
      animate={
        animated && !prefersReduced
          ? {
              y: [0, -2, 0],
              scale: [1, 1.02, 1],
            }
          : undefined
      }
      transition={
        animated && !prefersReduced
          ? {
              duration: 3.4,
              repeat: Infinity,
              ease: "easeInOut",
            }
          : undefined
      }
      whileHover={prefersReduced ? undefined : { scale: 1.03 }}
      whileTap={prefersReduced ? undefined : { scale: 0.96 }}
      className={cn("inline-flex items-center gap-2.5", className)}
    >
      <div
        className={cn(
          "rounded-xl bg-[#FAF6EF] shrink-0 shadow-2xs",
          compactBadge ? "px-1.5 py-0.5" : "px-2 py-0.5"
        )}
      >
        <Image
          src={QRUCHI_BRAND.logoPath}
          alt="QRUCHI official logo"
          width={1024}
          height={682}
          priority
          className={cn(heightClass, "w-auto object-contain block")}
        />
      </div>
      {showSubtitle && (
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-bold tracking-wider uppercase text-[#FF9500]">
            {subtitleText}
          </span>
        </div>
      )}
    </motion.div>
  );

  if (href) {
    return (
      <Link
        href={href}
        onClick={onClick}
        aria-label="QRUCHI Admin — Go to Dashboard"
        className="inline-flex items-center rounded-xl focus-visible:outline-none"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}
