import React from "react";
import { Badge } from "./Badge";

/**
 * Editorial luxury section header with optional eyebrow badge, title, subtitle, and right action.
 */
export const SectionHeader = ({
  eyebrow = "",
  eyebrowIcon = null,
  eyebrowTone = "gold",
  title,
  description = "",
  align = "center",
  action = null,
  className = "",
}) => {
  const isCentered = align === "center";

  return (
    <div
      className={`flex flex-col gap-3 ${
        isCentered
          ? "items-center text-center max-w-2xl mx-auto"
          : "sm:flex-row sm:items-end sm:justify-between text-left"
      } ${className}`}
    >
      <div className="space-y-2">
        {eyebrow && (
          <Badge tone={eyebrowTone} size="md" icon={eyebrowIcon}>
            {eyebrow}
          </Badge>
        )}
        <h2 className="font-heading font-bold text-3xl sm:text-4xl text-ink tracking-tight">
          {title}
        </h2>
        {description && (
          <p className="text-xs sm:text-sm text-ink-muted leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
};

/**
 * Transparent bullion invoice breakdown with tabular numerals for jewellery PDPs and calculators.
 */
export const PriceBreakdown = ({
  weightGrams,
  baseRatePerGram,
  rawMetalCost,
  wastageCost = 0,
  makingChargeCost,
  makingLabel = "Making Charges",
  gstPercent = 3,
  gstAmount,
  totalPrice,
  className = "",
}) => {
  const formatInr = (val) => `₹${Number(val || 0).toLocaleString("en-IN")}`;

  return (
    <div
      className={`bg-ivory-100 border border-hairline rounded-luxury p-4 text-xs space-y-2.5 tabular-nums-luxury ${className}`}
    >
      <div className="flex justify-between text-ink-secondary">
        <span>
          Metal Value ({weightGrams}g × {formatInr(baseRatePerGram)}/g)
        </span>
        <span className="font-semibold text-ink">{formatInr(rawMetalCost)}</span>
      </div>

      {wastageCost > 0 && (
        <div className="flex justify-between text-ink-secondary">
          <span>Wastage</span>
          <span className="font-semibold text-ink">{formatInr(wastageCost)}</span>
        </div>
      )}

      <div className="flex justify-between text-ink-secondary">
        <span>{makingLabel}</span>
        <span className="font-semibold text-ink">{formatInr(makingChargeCost)}</span>
      </div>

      <div className="flex justify-between text-ink-secondary">
        <span>GST ({gstPercent}%)</span>
        <span className="font-semibold text-ink">+ {formatInr(gstAmount)}</span>
      </div>

      <div className="pt-2.5 border-t border-hairline flex justify-between items-baseline">
        <span className="font-bold text-sm text-ink">Estimated Total</span>
        <span className="font-heading font-bold text-xl text-ink-gold">
          {formatInr(totalPrice)}
        </span>
      </div>
    </div>
  );
};

export default SectionHeader;
