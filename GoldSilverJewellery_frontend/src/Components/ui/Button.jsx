import React from "react";

const VARIANT_CLASSES = {
  primary:
    "bg-gold-500 hover:bg-gold-600 active:bg-gold-700 text-white border border-gold-600/20 shadow-subtle hover:shadow-gold-glow",
  secondary:
    "bg-espresso-900 hover:bg-espresso-800 active:bg-espresso-950 text-white border border-espresso-800 shadow-subtle",
  silver:
    "bg-silver-100 hover:bg-silver-200 active:bg-silver-300 text-silver-800 border border-silver-300 shadow-subtle",
  outline:
    "bg-surface hover:bg-ivory-200 text-ink border border-hairline hover:border-hairline-gold shadow-subtle",
  ghost:
    "bg-transparent hover:bg-ivory-200 text-ink-secondary hover:text-ink border border-transparent",
  whatsapp:
    "bg-[#15803D] hover:bg-[#166534] text-white border border-emerald-800/20 shadow-subtle",
  destructive:
    "bg-garnet-600 hover:bg-garnet-700 text-white border border-garnet-700/20 shadow-subtle",
};

const SIZE_CLASSES = {
  sm: "h-8 px-3 text-xs gap-1.5 rounded-lg",
  md: "h-10 px-5 text-xs sm:text-sm gap-2 rounded-xl",
  lg: "h-12 px-7 text-sm gap-2.5 rounded-xl",
  icon: "h-10 w-10 p-0 rounded-full",
};

/**
 * Luxury token-driven button primitive with loading, icon slots, and accessible focus rings.
 */
export const Button = ({
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  type = "button",
  leftIcon = null,
  rightIcon = null,
  className = "",
  children,
  ...props
}) => {
  const isDisabled = disabled || loading;

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={`inline-flex items-center justify-center font-semibold tracking-wide transition-all duration-fast cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600 disabled:opacity-50 disabled:cursor-not-allowed ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary
      } ${SIZE_CLASSES[size] || SIZE_CLASSES.md} ${className}`}
      {...props}
    >
      {loading ? (
        <span
          aria-hidden="true"
          className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin shrink-0"
        />
      ) : (
        leftIcon && <span aria-hidden="true" className="shrink-0">{leftIcon}</span>
      )}
      {children}
      {!loading && rightIcon && (
        <span aria-hidden="true" className="shrink-0">{rightIcon}</span>
      )}
    </button>
  );
};

export default Button;
