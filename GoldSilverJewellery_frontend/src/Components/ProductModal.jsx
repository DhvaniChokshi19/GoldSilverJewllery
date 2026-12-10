import React from "react";
import { MessageCircle, ShieldCheck, Sparkles } from "lucide-react";
import {
  calculateJewelleryPrice,
  getWhatsAppInquiryUrl,
  getRateForMetalPurity,
} from "../config/siteConfig";
import { Dialog, Badge, Button, PriceBreakdown } from "./ui";

const ProductModal = ({ product, liveRates, onClose }) => {
  if (!product) return null;

  const weight = product.weight || 10;
  const baseRatePerGram = getRateForMetalPurity(liveRates, product.metal, product.purity);
  const makingCharge = product.makingCharge || 12;
  const calc = calculateJewelleryPrice({
    weightGrams: weight,
    baseRatePerGram,
    makingChargeType: "percent",
    makingChargeValue: makingCharge
  });

  const handleWhatsAppInquiry = () => {
    const url = getWhatsAppInquiryUrl({
      productName: product.name || product.title,
      productCode: product.code || product._id,
      metalPurity: `${product.metal || "Gold"} ${product.purity || "22K"}`,
      weight: `${weight} g`,
      estimatedPrice: calc.totalPrice,
      customMessage: `Hello GSJ Jewellers, I would like to inquire about "${product.name || product.title}". Please confirm live availability, exact weight, and current best pricing!`
    });
    window.open(url, "_blank");
  };

  const titleText = product.name || product.title || "Jewellery Details";

  return (
    <Dialog
      open={Boolean(product)}
      onClose={onClose}
      ariaLabel={titleText}
      size="xl"
      contentClassName="p-0"
      className="max-w-3xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Left Product Image */}
        <div className="relative aspect-square w-full bg-ivory-100 flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-hairline">
          <img
            src={product.image || product.images?.[0] || "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=800&q=80"}
            alt={titleText}
            className="max-h-full max-w-full object-contain rounded-xl"
          />
          <Badge
            tone="hallmark"
            size="md"
            icon={<ShieldCheck className="w-3.5 h-3.5" />}
            className="absolute bottom-4 left-4 shadow-subtle"
          >
            100% BIS Hallmarked
          </Badge>
        </div>

        {/* Right Product Specifications & Breakdown */}
        <div className="p-6 flex flex-col justify-between space-y-4">
          <div>
            <div className="text-[11px] font-bold text-ink-gold uppercase tracking-wider mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" /> Masterpiece Collection
            </div>
            <h1 className="text-2xl font-heading font-bold text-ink pr-8">
              {titleText}
            </h1>
            <p className="text-xs text-ink-muted mt-1 leading-relaxed">
              {product.description || "Authentic hallmarked handcrafted jewellery designed with precision and purity guarantee."}
            </p>

            {/* Specs Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs my-4 bg-ivory-100 p-3 rounded-xl border border-hairline tabular-nums-luxury">
              <div>
                <span className="text-ink-muted block">Metal / Purity:</span>
                <span className="font-bold text-ink">
                  {product.metal || "Gold"} ({product.purity || "22K 916"})
                </span>
              </div>
              <div>
                <span className="text-ink-muted block">Gross Weight:</span>
                <span className="font-bold text-ink">{weight} Grams</span>
              </div>
              <div>
                <span className="text-ink-muted block">Base Rate:</span>
                <span className="font-bold text-ink">₹{baseRatePerGram}/g</span>
              </div>
              <div>
                <span className="text-ink-muted block">Making Charge:</span>
                <span className="font-bold text-ink">{makingCharge}%</span>
              </div>
            </div>

            {/* Itemized Cost Card */}
            <PriceBreakdown
              weightGrams={weight}
              baseRatePerGram={baseRatePerGram}
              rawMetalCost={calc.totalMetalCost}
              makingChargeCost={calc.makingChargeCost}
              makingLabel={`Making Charges (${makingCharge}%)`}
              gstPercent={3}
              gstAmount={calc.gstAmount}
              totalPrice={calc.totalPrice}
            />
          </div>

          {/* Direct WhatsApp Action */}
          <div className="space-y-2">
            <Button
              variant="whatsapp"
              size="lg"
              onClick={handleWhatsAppInquiry}
              leftIcon={<MessageCircle className="w-5 h-5" />}
              className="w-full"
            >
              Inquire & Buy on WhatsApp
            </Button>
            <p className="text-[11px] text-center text-ink-muted">
              Direct chat with store owner. Confirm ready stock, live video call, and current best pricing.
            </p>
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default ProductModal;
