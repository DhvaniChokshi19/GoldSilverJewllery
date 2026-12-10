import React, { useState } from "react";
import { ArrowRightLeft, Send } from "lucide-react";
import { SITE_CONFIG, getWhatsAppInquiryUrl } from "../config/siteConfig";
import { Card, Input, Select, Button } from "./ui";

const MELT_DEDUCTION_PERCENT = 2.0;

const PURITY_OPTIONS = [
  { id: "24k", label: "24K Gold (Pure Biscuit Gold - 99.9%)", purity: 99.9, metal: "gold" },
  { id: "22k", label: "22K Gold (Daagina - 91.6%)", purity: 91.6, metal: "gold" },
  { id: "20k", label: "20K Gold (Traditional Ornaments - 83.3%)", purity: 83.3, metal: "gold" },
  { id: "silver999", label: "999 Silver (Pure Silver Articles)", purity: 99.9, metal: "silver" },
];

const OldGoldCalculator = ({ initialRates }) => {
  const rates = initialRates || SITE_CONFIG.defaultRates;
  const [grossWeight, setGrossWeight] = useState(15);
  const [selectedOptionId, setSelectedOptionId] = useState("22k");
  const [stoneWeight, setStoneWeight] = useState(0.5);

  const selectedOption = PURITY_OPTIONS.find((o) => o.id === selectedOptionId) || PURITY_OPTIONS[1];
  const purityPercent = selectedOption.purity;
  const isSilver = selectedOption.metal === "silver";
  const benchmarkRate = isSilver
    ? (rates.silver999 || SITE_CONFIG.defaultRates.silver999)
    : (rates.gold24k || SITE_CONFIG.defaultRates.gold24k);

  const netMetalWeight = Math.max(0, grossWeight - stoneWeight);
  const pureMetalWeight = netMetalWeight * (purityPercent / 100);
  const refinedMetalWeight = pureMetalWeight * ((100 - MELT_DEDUCTION_PERCENT) / 100);
  const estimatedExchangeValue = Math.round(refinedMetalWeight * benchmarkRate);

  const handleWhatsAppExchangeQuote = () => {
    const url = getWhatsAppInquiryUrl({
      productName: isSilver ? "Old Silver Trade-In Valuation" : "Old Gold Trade-In Valuation",
      weight: `${grossWeight}g gross (${netMetalWeight.toFixed(2)}g net)`,
      estimatedPrice: estimatedExchangeValue,
      customMessage: `Old ${isSilver ? "Silver" : "Gold"} Trade-In Estimate:
- Gross Weight: ${grossWeight} g
- Stone Weight: ${stoneWeight} g
- Net Metal Weight: ${netMetalWeight.toFixed(2)} g
- Estimated Purity: ${purityPercent}%
- Estimated Pure ${isSilver ? "Silver" : "Gold"} Content: ${refinedMetalWeight.toFixed(2)} g
- Estimated Trade-In / Cash Credit: ₹${estimatedExchangeValue.toLocaleString("en-IN")}

I would like to get my old jewellery tested & exchanged at your showroom!`
    });
    window.open(url, "_blank");
  };

  return (
    <Card variant="elevated" className="p-6 sm:p-8 relative">
      
      <div className="flex items-center gap-2 text-ink-gold font-bold text-xs uppercase tracking-wider mb-1">
        <ArrowRightLeft className="w-4 h-4 text-gold-500" /> Instant Exchange Valuation
      </div>
      <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink mb-2">
        Old Gold Exchange & Upgrade Calculator
      </h2>
      <p className="text-xs text-ink-muted mb-6 leading-relaxed">
        Estimate the maximum melt and trade-in value of your old gold jewellery for upgrading to new GSJ hallmarked designs.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="space-y-4">
          <Input
            label="Gross Weight of Old Gold"
            type="number"
            min="0.1"
            step="0.1"
            value={grossWeight}
            onChange={(e) => setGrossWeight(parseFloat(e.target.value) || 0)}
            rightAddon="g"
            className="font-bold tabular-nums-luxury"
          />

          <Select
            label={`Estimated Purity (${purityPercent}%)`}
            value={selectedOptionId}
            onChange={(e) => setSelectedOptionId(e.target.value)}
            className="font-bold"
          >
            {PURITY_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>{opt.label}</option>
            ))}
          </Select>

          <Input
            label="Approx. Stones / Enamel Weight (Grams)"
            type="number"
            min="0"
            step="0.1"
            value={stoneWeight}
            onChange={(e) => setStoneWeight(parseFloat(e.target.value) || 0)}
            rightAddon="g"
            className="tabular-nums-luxury"
          />
        </div>

        {/* Valuation Result Box */}
        <div className="bg-ivory-100 p-6 rounded-luxury border border-hairline flex flex-col justify-between tabular-nums-luxury">
          <div>
            <div className="text-xs uppercase font-bold text-ink-gold tracking-wider mb-3">
              Valuation Summary
            </div>

            <div className="space-y-2.5 text-xs text-ink-secondary">
              <div className="flex justify-between">
                <span>Net {isSilver ? "Silver" : "Gold"} Weight:</span>
                <span className="font-bold text-ink">{netMetalWeight.toFixed(2)} g</span>
              </div>
              <div className="flex justify-between">
                <span>Pure {isSilver ? "999 Silver" : "24K Gold"} Equivalent:</span>
                <span className="font-bold text-ink-gold">{refinedMetalWeight.toFixed(2)} g</span>
              </div>
              <div className="flex justify-between">
                <span>Current {isSilver ? "999 Silver" : "24K Gold"} Benchmark:</span>
                <span className="font-bold text-ink">₹{benchmarkRate}/g</span>
              </div>
            </div>

            <div className="mt-5 p-4 bg-surface rounded-xl border border-hairline text-center shadow-subtle">
              <div className="text-[10px] text-ink-muted font-bold uppercase tracking-wider">
                Estimated Trade-In / Cash Credit
              </div>
              <div className="text-2xl font-heading font-bold text-ink-gold mt-1">
                ₹{estimatedExchangeValue.toLocaleString("en-IN")}
              </div>
              <div className="text-[10px] text-espresso-400 mt-1">
                Based on free Karatmeter laser analysis at our showroom
              </div>
            </div>
          </div>

          <Button
            variant="whatsapp"
            size="md"
            onClick={handleWhatsAppExchangeQuote}
            leftIcon={<Send className="w-4 h-4" />}
            className="mt-4 w-full"
          >
            Book Purity Test & Exchange on WhatsApp
          </Button>
        </div>

      </div>

    </Card>
  );
};

export default OldGoldCalculator;
