import React from "react";

const CARD_VARIANTS = {
  default: "bg-surface border border-hairline shadow-subtle",
  elevated: "bg-surface border border-hairline shadow-luxury-card",
  interactive:
    "bg-surface border border-hairline shadow-subtle hover:border-hairline-gold hover:shadow-luxury-card transition-all duration-normal",
  gold: "bg-gold-50/70 border border-gold-200 shadow-subtle",
  silver: "bg-silver-50 border border-silver-300 shadow-subtle",
  obsidian: "bg-espresso-950 text-white border border-espresso-800 shadow-elevated",
};

/**
 * Semantic article card container for jewellery showcases, calculators, and panels.
 */
export const Card = ({
  variant = "default",
  className = "",
  children,
  ...props
}) => (
  <article
    className={`rounded-luxury-lg overflow-hidden ${
      CARD_VARIANTS[variant] || CARD_VARIANTS.default
    } ${className}`}
    {...props}
  >
    {children}
  </article>
);

export const CardHeader = ({ className = "", children }) => (
  <header className={`px-6 pt-6 pb-3 ${className}`}>{children}</header>
);

export const CardTitle = ({ as = "h3", className = "", children }) =>
  React.createElement(
    as,
    {
      className: `font-heading font-bold text-xl text-ink tracking-tight ${className}`,
    },
    children
  );

export const CardDescription = ({ className = "", children }) => (
  <p className={`text-xs sm:text-sm text-ink-muted mt-1 leading-relaxed ${className}`}>
    {children}
  </p>
);

export const CardContent = ({ className = "", children }) => (
  <div className={`px-6 py-4 ${className}`}>{children}</div>
);

export const CardFooter = ({ className = "", children }) => (
  <footer
    className={`px-6 py-4 border-t border-hairline flex items-center justify-between gap-3 ${className}`}
  >
    {children}
  </footer>
);

export default Card;
