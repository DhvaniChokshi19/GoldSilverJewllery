import React, { useState } from "react";
import { Calculator, Sparkles, Send, ShieldCheck } from "lucide-react";
import {
  SITE_CONFIG,
  calculateJewelleryPrice,
  getRateForMetalPurity,
  getWhatsAppInquiryUrl,
} from "../config/siteConfig";
import { Card, Badge, Button, Input, PriceBreakdown } from "./ui";

const PriceCalculator = ({ initialRates }) => {
  const [metal, setMetal] = useState("gold"); // 'gold' | 'silver'
  const [purity, setPurity] = useState("22k"); // '24k', '22k', '20k', '999'
  const [weight, setWeight] = useState(10);
  const [makingChargeType, setMakingChargeType] = useState("percent"); // 'percent' | 'fixed'
  const [makingChargeValue, setMakingChargeValue] = useState(12);
  const [customNote, setCustomNote] = useState("");

  const handleSelectMetal = (nextMetal) => {
    setMetal(nextMetal);
    if (nextMetal === "gold" && !["24k", "22k", "20k"].includes(purity)) {
      setPurity("22k");
    } else if (nextMetal === "silver" && purity !== "999") {
      setPurity("999");
    }
  };

  const currentRate = getRateForMetalPurity(initialRates, metal, purity);

  const breakdown = calculateJewelleryPrice({
    weightGrams: weight,
    baseRatePerGram: currentRate,
    makingChargeType,
    makingChargeValue,
    wastagePercent: 0,
    gstPercent: SITE_CONFIG.gstRatePercent,
  });

  const handleWhatsAppQuote = () => {
    const purityLabel = metal === "gold"
      ? (purity === "24k" ? "24K Gold (Pure Biscuit Gold)" : purity === "22k" ? "22K Gold (Daagina)" : "20K Gold")
      : "999 Silver";
    const url = getWhatsAppInquiryUrl({
      productName: `Custom Price Estimate (${purityLabel})`,
      metalPurity: purityLabel,
      weight: `${weight} g`,
      estimatedPrice: breakdown.totalPrice,
      customMessage: `Detailed Quote Breakdown:
- Metal: ${purityLabel} @ ₹${currentRate}/g
- Weight: ${weight}g
- Raw Metal Cost: ₹${breakdown.rawMetalCost.toLocaleString("en-IN")}
- Making Charges: ₹${breakdown.makingChargeCost.toLocaleString("en-IN")}
- 3% GST: ₹${breakdown.gstAmount.toLocaleString("en-IN")}
- Estimated Total: ₹${breakdown.totalPrice.toLocaleString("en-IN")}
${customNote ? `Note: ${customNote}` : ""}`
    });
    window.open(url, "_blank");
  };

  return (
    <Card variant="elevated" className="p-6 sm:p-8 relative">
      
      {/* Header */}
      <div className="flex flex-wrap justify-between items-center mb-6 pb-4 border-b border-hairline">
        <div>
          <div className="flex items-center gap-2 text-ink-gold font-bold text-xs uppercase tracking-wider mb-1">
            <Calculator className="w-4 h-4 text-gold-500" /> Transparent Pricing Engine
          </div>
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
            Live Jewellery Cost Calculator
          </h2>
        </div>
        <Badge tone="hallmark" size="lg" icon={<ShieldCheck className="w-4 h-4" />} className="mt-2 sm:mt-0">
          BIS 916 & 999 Hallmark Standards
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Inputs Form */}
        <div className="lg:col-span-7 space-y-5">
          
          {/* 1. Metal Selection */}
          <div>
            <label className="block text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">
              Select Precious Metal
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSelectMetal("gold")}
                className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border cursor-pointer ${
                  metal === "gold"
                    ? "bg-gold-50 text-gold-600 border-hairline-gold shadow-subtle"
                    : "bg-ivory-100 text-ink-muted border-hairline hover:border-hairline-hover"
                }`}
              >
                <Sparkles className="w-4 h-4 text-gold-500" /> Gold Jewellery
              </button>
              <button
                type="button"
                onClick={() => handleSelectMetal("silver")}
                className={`py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all border cursor-pointer ${
                  metal === "silver"
                    ? "bg-silver-100 text-silver-800 border-silver-400 shadow-subtle"
                    : "bg-ivory-100 text-ink-muted border-hairline hover:border-hairline-hover"
                }`}
              >
                <Sparkles className="w-4 h-4 text-silver-500" /> Silver Articles
              </button>
            </div>
          </div>

          {/* 2. Purity Selection */}
          <div>
            <label className="block text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">
              Select Purity / Karat
            </label>
            {metal === "gold" ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: "24k", label: "24K (Pure Biscuit Gold)", desc: "Pure 999 Bullion" },
                  { id: "22k", label: "22K (Daagina)", desc: "BIS 916 Hallmark" },
                  { id: "20k", label: "20K Gold", desc: "Traditional 833 Ornaments" },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPurity(item.id)}
                    className={`py-2 px-3 rounded-xl text-center transition-all border cursor-pointer ${
                      purity === item.id
                        ? "bg-gold-50 border-hairline-gold text-gold-600 font-bold shadow-subtle"
                        : "bg-ivory-100 border-hairline text-ink-muted hover:border-hairline-hover"
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-ink-muted">{item.desc}</div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: "999", label: "999 Silver", desc: "Fine Silver Coins, Puja Utensils & Articles" }
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPurity(item.id)}
                    className={`py-2.5 px-3 rounded-xl text-left transition-all border cursor-pointer ${
                      purity === item.id
                        ? "bg-silver-100 border-silver-400 text-ink font-bold shadow-subtle"
                        : "bg-ivory-100 border-hairline text-ink-muted hover:border-hairline-hover"
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-ink-muted">{item.desc}</div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* 3. Weight Input & Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label htmlFor="calc-weight-range" className="text-xs font-bold text-ink-secondary uppercase tracking-wider">
                Gross Weight in Grams
              </label>
              <span className="text-sm font-heading font-bold text-ink tabular-nums-luxury">{weight} Grams</span>
            </div>
            <div className="flex gap-3 items-center">
              <input
                id="calc-weight-range"
                type="range"
                min="0.5"
                max="250"
                step="0.5"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                className="w-full h-2 bg-ivory-300 rounded-lg appearance-none cursor-pointer accent-gold-500"
              />
              <Input
                type="number"
                aria-label="Gross Weight in Grams"
                min="0.1"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(parseFloat(e.target.value) || 0)}
                containerClassName="w-24 shrink-0"
                className="text-right font-bold tabular-nums-luxury"
              />
            </div>
          </div>

          {/* 4. Making Charge Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">
                Making Charges Mode
              </label>
              <div className="grid grid-cols-2 gap-2 bg-ivory-100 p-1 rounded-xl border border-hairline">
                <button
                  type="button"
                  onClick={() => setMakingChargeType("percent")}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    makingChargeType === "percent"
                      ? "bg-surface text-ink shadow-subtle border border-hairline"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Percentage (%)
                </button>
                <button
                  type="button"
                  onClick={() => setMakingChargeType("fixed")}
                  className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    makingChargeType === "fixed"
                      ? "bg-surface text-ink shadow-subtle border border-hairline"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  Fixed / Gram (₹)
                </button>
              </div>
            </div>

            <Input
              label={`Making Charge ${makingChargeType === "percent" ? "(%)" : "(₹ per gram)"}`}
              type="number"
              min="0"
              step="0.5"
              value={makingChargeValue}
              onChange={(e) => setMakingChargeValue(parseFloat(e.target.value) || 0)}
              className="font-bold tabular-nums-luxury"
            />
          </div>

          {/* Optional Note */}
          <Input
            label="Custom Requirements (Optional)"
            type="text"
            placeholder="e.g. 22K Antique Ring, Size 14, ruby center"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
          />

        </div>

        {/* Right Summary Invoice Breakdown Card */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-ivory-100 rounded-luxury p-6 border border-hairline shadow-subtle tabular-nums-luxury">
          <div>
            <div className="flex justify-between items-center border-b border-hairline pb-3 mb-4">
              <span className="text-xs uppercase font-bold tracking-wider text-ink-gold">
                Itemized Estimation
              </span>
              <span className="text-xs text-ink-muted">Live Rate: ₹{currentRate}/g</span>
            </div>

            <PriceBreakdown
              weightGrams={weight}
              baseRatePerGram={currentRate}
              rawMetalCost={breakdown.rawMetalCost}
              wastageCost={breakdown.wastageCost}
              makingChargeCost={breakdown.makingChargeCost}
              makingLabel={`Making Charges (${makingChargeType === "percent" ? `${makingChargeValue}%` : `₹${makingChargeValue}/g`})`}
              gstPercent={SITE_CONFIG.gstRatePercent}
              gstAmount={breakdown.gstAmount}
              totalPrice={breakdown.totalPrice}
              className="border-0 p-0 bg-transparent"
            />

            {/* Total Highlight Box */}
            <div className="mt-5 p-4 rounded-xl bg-surface border border-hairline text-center shadow-subtle">
              <div className="text-xs uppercase font-bold text-ink-muted tracking-wider">
                Estimated Net Price
              </div>
              <div className="text-3xl font-heading font-bold text-ink-gold mt-1">
                ₹{breakdown.totalPrice.toLocaleString("en-IN")}
              </div>
              <div className="text-[11px] text-ink-muted mt-1">
                Includes Pure Metal + Making Charges + 3% GST
              </div>
            </div>
          </div>

          {/* Action Button: WhatsApp Quote */}
          <div className="mt-6 space-y-2">
            <Button
              variant="whatsapp"
              size="lg"
              onClick={handleWhatsAppQuote}
              leftIcon={<Send className="w-4 h-4" />}
              className="w-full"
            >
              Get WhatsApp Quote & Lock Rate
            </Button>
            <p className="text-[10px] text-center text-espresso-400">
              Rates subject to live bullion market movement at final billing.
            </p>
          </div>

        </div>

      </div>

    </Card>
  );
};

export default PriceCalculator;
