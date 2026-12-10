import React from "react";

const TONE_CLASSES = {
  gold: "bg-gold-50 text-gold-600 border-gold-200",
  silver: "bg-silver-100 text-silver-700 border-silver-300",
  hallmark: "bg-emerald-50 text-emerald-800 border-emerald-200",
  garnet: "bg-garnet-50 text-garnet-700 border-garnet-200",
  rose: "bg-[#fdf2f0] text-[#8a4334] border-[#f5d0c8]",
  neutral: "bg-ivory-200 text-ink-secondary border-hairline",
  dark: "bg-espresso-900 text-gold-200 border-espresso-700",
};

const SIZE_CLASSES = {
  sm: "px-2 py-0.5 text-[10px]",
  md: "px-3 py-1 text-xs",
  lg: "px-3.5 py-1.5 text-xs",
};

/**
 * Hallmark, purity, and status pill badge aligned to gold & silver brand tones.
 */
export const Badge = ({
  tone = "gold",
  size = "md",
  dot = false,
  icon = null,
  className = "",
  children,
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold uppercase tracking-wider whitespace-nowrap ${
        TONE_CLASSES[tone] || TONE_CLASSES.gold
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
    >
      {dot && (
        <span
          aria-hidden="true"
          className="w-1.5 h-1.5 rounded-full bg-current shrink-0"
        />
      )}
      {icon && (
        <span aria-hidden="true" className="shrink-0">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
