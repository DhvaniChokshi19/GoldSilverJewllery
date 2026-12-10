import React, { useState, useMemo } from "react";
import { MessageCircle, Eye, Heart } from "lucide-react";
import {
  getWhatsAppInquiryUrl,
  calculateJewelleryPrice,
  getRateForMetalPurity,
} from "../config/siteConfig";
import { isItemWishlisted, toggleWishlistItem } from "../utils/wishlist";
import { Card, Badge, Button } from "./ui";
import heroGoldNecklace from "../assets/hero_gold_necklace.png";

const ProductCard = React.memo(({ product, liveRates, onQuickView }) => {
  const itemId = product._id || product.name;
  const [isWishlisted, setIsWishlisted] = useState(() => isItemWishlisted(itemId));

  const toggleWishlist = (e) => {
    e.stopPropagation();
    setIsWishlisted(toggleWishlistItem(itemId));
  };

  // Compute live price based on product metal, purity & weight if available
  const calculatedPrice = useMemo(() => {
    const numericPrice = Number(String(product.price || "").replace(/[^0-9.]/g, ""));
    if (numericPrice > 0 && !product.weight) {
      return numericPrice;
    }

    const weight = product.weight || 10;
    const baseRatePerGram = getRateForMetalPurity(liveRates, product.metal, product.purity);
    const makingCharge = product.makingCharge || 12;

    return calculateJewelleryPrice({
      weightGrams: weight,
      baseRatePerGram,
      makingChargeType: "percent",
      makingChargeValue: makingCharge,
    }).totalPrice;
  }, [product, liveRates]);

  const handleWhatsAppInquiry = (e) => {
    e.stopPropagation();
    const url = getWhatsAppInquiryUrl({
      productName: product.name || product.title || "Luxury Jewellery Item",
      productCode: product.code || product._id,
      metalPurity: `${product.metal || "Gold"} ${product.purity || "22K"}`,
      weight: product.weight || 10,
      estimatedPrice: calculatedPrice,
      customMessage: `Hello GSJ Jewellers, I am interested in "${product.name || "this jewellery item"}". Please confirm ready stock availability and best live offer price!`
    });
    window.open(url, "_blank");
  };

  const isSilver = product.metal?.toLowerCase() === "silver";

  return (
    <Card
      variant="interactive"
      onClick={() => onQuickView && onQuickView(product)}
      className="group flex flex-col justify-between cursor-pointer"
    >
      {/* Top Image Container (Shopify Luxury 4:5 ratio) */}
      <div className="relative aspect-4/5 w-full overflow-hidden bg-ivory-100">
        
        {/* Product Image */}
        <img
          src={product.image || product.images?.[0] || heroGoldNecklace}
          alt={product.name || "Jewellery"}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-600"
          loading="lazy"
        />

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10">
          <Badge tone={isSilver ? "silver" : "gold"} size="sm" className="bg-surface/95 backdrop-blur-xs shadow-2xs">
            {product.purity || (isSilver ? "999 Fine Silver" : "22K BIS 916")}
          </Badge>
          {product.category && (
            <Badge tone="dark" size="sm" className="bg-espresso-900/85 text-white border-transparent">
              {product.category}
            </Badge>
          )}
        </div>

        {/* Wishlist Heart Button */}
        <button
          type="button"
          onClick={toggleWishlist}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-xs border transition-all z-10 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600 ${
            isWishlisted
              ? "bg-garnet-50 text-garnet-600 border-garnet-200"
              : "bg-surface/90 text-espresso-400 hover:text-garnet-600 border-hairline hover:bg-surface"
          }`}
          title={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
          aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-garnet-600" : ""}`} />
        </button>

        {/* Quick View Hover Pill */}
        <div className="absolute inset-0 bg-espresso-950/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-4">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView && onQuickView(product);
            }}
            leftIcon={<Eye className="w-3.5 h-3.5 text-gold-500" />}
            className="w-full bg-surface/95 hover:bg-surface shadow-md"
          >
            Quick Details
          </Button>
        </div>

      </div>

      {/* Product Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-heading font-bold text-ink text-base line-clamp-1 group-hover:text-ink-gold transition-colors">
            {product.name || product.title}
          </h3>
          <p className="text-xs text-ink-muted mt-0.5 line-clamp-1">
            {product.description || `${product.weight || 10}g Gross Weight • BIS Hallmarked`}
          </p>
        </div>

        {/* Price & Weight Row */}
        <div className="flex justify-between items-baseline border-t border-hairline pt-2.5 tabular-nums-luxury">
          <div>
            <div className="text-[10px] text-espresso-400 font-bold uppercase tracking-wider">
              Live Price Estimate
            </div>
            <div className="text-lg font-heading font-bold text-ink">
              ₹{calculatedPrice.toLocaleString("en-IN")}
            </div>
          </div>
          {product.weight && (
            <Badge tone="neutral" size="sm">
              {product.weight}g Gross
            </Badge>
          )}
        </div>

        {/* WhatsApp Inquiry Direct Button */}
        <Button
          variant="whatsapp"
          size="md"
          onClick={handleWhatsAppInquiry}
          leftIcon={<MessageCircle className="w-4 h-4" />}
          className="w-full"
        >
          Inquire on WhatsApp
        </Button>

      </div>
    </Card>
  );
});

export default ProductCard;
