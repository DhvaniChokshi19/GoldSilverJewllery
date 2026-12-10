import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { MessageCircle, ShieldCheck, Sparkles, ArrowLeft } from "lucide-react";
import {
  calculateJewelleryPrice,
  getRateForMetalPurity,
  getWhatsAppInquiryUrl,
  normalizeProduct,
} from "../config/siteConfig";
import { Badge, Button, Card, PriceBreakdown } from "../Components/ui";
import heroGoldNecklace from "../assets/hero_gold_necklace.png";
import axiosInstance from "../api/axios";

const ProductDetails = ({ liveRates }) => {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const fetchProduct = async () => {
      try {
        const { data } = await axiosInstance.get(`api/products/${id}`);
        if (!isMounted) return;
        if (data?.success && data.data) {
          setProduct(normalizeProduct(data.data, heroGoldNecklace));
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn("Could not fetch product details:", err.message);
      }

      if (!isMounted) return;
      // Fallback demo product
      setProduct({
        _id: id || "demo",
        name: "Royal Heritage Gold Bridal Choker Necklace",
        metal: "Gold",
        purity: "22K (916)",
        weight: 45.5,
        makingCharge: 14,
        category: "Necklaces",
        image: heroGoldNecklace,
        description: "Handcrafted authentic 22K antique gold choker studded with hand-cut ruby stones and south sea pearls. Guaranteed 100% BIS Hallmarked."
      });
      setLoading(false);
    };

    fetchProduct();
    return () => { isMounted = false; };
  }, [id]);

  const weight = product?.weight || 10;
  const makingCharge = product?.makingCharge || 12;

  const { baseRatePerGram, calc } = useMemo(() => {
    if (!product) return { baseRatePerGram: 0, calc: null };

    const rate = getRateForMetalPurity(liveRates, product.metal, product.purity);
    return {
      baseRatePerGram: rate,
      calc: calculateJewelleryPrice({
        weightGrams: weight,
        baseRatePerGram: rate,
        makingChargeType: "percent",
        makingChargeValue: makingCharge,
      }),
    };
  }, [product, weight, makingCharge, liveRates]);

  if (loading || !product || !calc) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-3 border-gold-200 border-t-gold-500 animate-spin" />
      </div>
    );
  }

  const handleWhatsAppBuy = () => {
    const url = getWhatsAppInquiryUrl({
      productName: product.name,
      metalPurity: `${product.metal} ${product.purity}`,
      weight: `${weight} g`,
      estimatedPrice: calc.totalPrice,
      customMessage: `I want to purchase "${product.name}". Please confirm ready stock and send live photo/video!`
    });
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-ivory-canvas text-ink py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-6">
        
        {/* Back Link */}
        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-gold hover:text-gold-700"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Collections
        </Link>

        {/* Main Product Card */}
        <Card variant="elevated" className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Left Large Preview */}
          <div className="bg-ivory-100 rounded-luxury p-6 flex flex-col items-center justify-center border border-hairline">
            <img
              src={product.image || product.images?.[0] || heroGoldNecklace}
              alt={product.name}
              className="max-h-80 w-full object-contain rounded-xl"
            />
            <Badge tone="hallmark" size="lg" icon={<ShieldCheck className="w-4 h-4" />} className="mt-4">
              BIS 916 / 999 Hallmarked Genuine Certificate
            </Badge>
          </div>

          {/* Right Details & Breakdown */}
          <div className="flex flex-col justify-between space-y-6">
            <div>
              <div className="text-[11px] font-bold text-ink-gold uppercase tracking-wider mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-gold-500" /> Masterwork Collection
              </div>
              <h1 className="text-3xl font-heading font-bold text-ink">{product.name}</h1>
              <p className="text-xs text-ink-secondary mt-2 leading-relaxed">{product.description}</p>

              {/* Itemized Price Banner */}
              <div className="mt-5">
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

              {/* Item Specs Table */}
              <div className="mt-5 space-y-2 text-xs tabular-nums-luxury">
                <div className="flex justify-between py-2 border-b border-hairline">
                  <span className="text-ink-muted">Metal & Purity:</span>
                  <span className="font-bold text-ink">{product.metal} {product.purity || "22K"}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-hairline">
                  <span className="text-ink-muted">Gross Weight:</span>
                  <span className="font-bold text-ink">{weight} Grams</span>
                </div>
                <div className="flex justify-between py-2 border-b border-hairline">
                  <span className="text-ink-muted">Current Base Rate:</span>
                  <span className="font-bold text-ink">₹{baseRatePerGram}/gram</span>
                </div>
                <div className="flex justify-between py-2 border-b border-hairline">
                  <span className="text-ink-muted">Hallmarking Standard:</span>
                  <span className="font-bold text-emerald-700">Bureau of Indian Standards (BIS)</span>
                </div>
              </div>
            </div>

            {/* WhatsApp Buy Button */}
            <Button
              variant="whatsapp"
              size="lg"
              onClick={handleWhatsAppBuy}
              leftIcon={<MessageCircle className="w-5 h-5" />}
              className="w-full"
            >
              Inquire & Buy on WhatsApp
            </Button>
          </div>

        </Card>

      </div>
    </div>
  );
};

export default ProductDetails;
