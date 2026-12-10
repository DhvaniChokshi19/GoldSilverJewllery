import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  Calculator,
  ArrowRightLeft,
  MessageCircle,
  ArrowRight,
  MapPin,
  Clock,
  Award,
  Star,
  CheckCircle2,
} from "lucide-react";
import PriceCalculator from "../Components/PriceCalculator";
import OldGoldCalculator from "../Components/OldGoldCalculator";
import ProductCard from "../Components/ProductCard";
import ProductModal from "../Components/ProductModal";
import { Badge, Button, Card, SectionHeader } from "../Components/ui";
import { SITE_CONFIG, getWhatsAppDirectUrl, normalizeProduct } from "../config/siteConfig";
import { useTranslation } from "../context/useTranslation";

// High-res luxury jewellery assets
import heroGoldNecklace from "../assets/hero_gold_necklace.png";
import goldTempleBangles from "../assets/gold_temple_bangles.png";
import diamondGoldRing from "../assets/diamond_gold_ring.png";
import silverBracelet from "../assets/silver_bracelet.png";
import silverPoojaKalash from "../assets/silver_pooja_kalash.png";
import goldCoinBullion from "../assets/gold_coin_bullion.png";
import showroomInterior from "../assets/showroom_interior.png";
import showroomVipLounge from "../assets/showroom_vip_lounge.png";

import axiosInstance from "../api/axios";

const CURATED_CATEGORIES = [
  {
    title: "Bridal Necklaces & Sets",
    desc: "22K Antique & Heritage Chokers",
    image: heroGoldNecklace,
    link: "/catalog?metal=gold",
    badge: "Heirloom Bridal",
  },
  {
    title: "Temple Bangles & Kadas",
    desc: "Traditional Nakshi & Filigree Work",
    image: goldTempleBangles,
    link: "/catalog?metal=gold",
    badge: "22K BIS 916",
  },
  {
    title: "Diamond & Gold Rings",
    desc: "Engagement & Daily Elegance",
    image: diamondGoldRing,
    link: "/catalog?metal=gold",
    badge: "Fine Solitaire",
  },
  {
    title: "Pure 999 Silver Puja Articles",
    desc: "Divine Kalash, Idols & Utensils",
    image: silverPoojaKalash,
    link: "/catalog?metal=silver",
    badge: "999 Fine Silver",
  },
  {
    title: "Gold Bullion & Coins",
    desc: "Certified 24K Pure Investment",
    image: goldCoinBullion,
    link: "/catalog?metal=gold",
    badge: "24K 99.9% Pure",
  },
  {
    title: "Silver Ornaments & Articles",
    desc: "Payal, Kadas & 999 Pure Silver Articles",
    image: silverBracelet,
    link: "/catalog?metal=silver",
    badge: "999 Silver",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Crafted our daughter's bridal necklace set with extraordinary detail. The live gold rate calculation and laser BIS 916 hallmark gave our family 100% peace of mind.",
    author: "Meena & Kirit Patel",
    location: "Verified Wedding Client • Padra",
    rating: 5,
  },
  {
    quote:
      "Exchanged 45 grams of old heirloom gold. They tested it right before our eyes on their laser Karatmeter and gave us the highest market melt credit with zero hidden deductions.",
    author: "Jignesh Shah",
    location: "Old Gold Trade-In • Vadodara",
    rating: 5,
  },
  {
    quote:
      "Ordered custom 999 fine silver puja articles and kalash for our housewarming. Pristine craftsmanship, genuine silver hallmark, and prompt WhatsApp updates.",
    author: "Darshana Bhatt",
    location: "Silver Collection Client • Anand",
    rating: 5,
  },
];

const HomePage = ({ liveRates }) => {
  const { t } = useTranslation();
  const rates = liveRates || SITE_CONFIG.defaultRates;
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);
  const [activeTab, setActiveTab] = useState("priceCalc");
  const [productFilterTab, setProductFilterTab] = useState("all");

  // Fetch live products
  useEffect(() => {
    let isMounted = true;
    const fetchDbProducts = async () => {
      try {
        const { data } = await axiosInstance.get("api/products");
        if (isMounted && data?.success && Array.isArray(data.data) && data.data.length > 0) {
          setFeaturedProducts(data.data.map((p) => normalizeProduct(p, heroGoldNecklace)));
        }
      } catch (err) {
        console.warn("Could not fetch products:", err.message);
      }
    };
    fetchDbProducts();
    return () => {
      isMounted = false;
    };
  }, []);

  const gold24k = rates.gold24k || SITE_CONFIG.defaultRates.gold24k;
  const gold22k = rates.gold22k || SITE_CONFIG.defaultRates.gold22k;
  const gold20k = rates.gold20k || Math.round(gold24k * (20 / 24));
  const silver999 = rates.silver999 || SITE_CONFIG.defaultRates.silver999;

  const benchmarkCards = [
    {
      title: "24K (Pure Biscuit Gold)",
      price10g: `₹${(gold24k * 10).toLocaleString("en-IN")}`,
      subRate: `₹${gold24k.toLocaleString("en-IN")} / gram`,
      badge: "Pure 999",
      badgeClass: "text-emerald-700 bg-emerald-50 border border-emerald-200",
      cardClass: "border-[#EAE2D6] hover:border-[#9E7B3B]",
      titleClass: "text-stone-500 font-semibold",
      priceClass: "text-stone-900",
      footer: "Bullion Mint Bar",
    },
    {
      title: "22K Gold (Daagina)",
      price10g: `₹${(gold22k * 10).toLocaleString("en-IN")}`,
      subRate: `₹${gold22k.toLocaleString("en-IN")} / gram`,
      badge: "916 BIS",
      badgeClass: "text-stone-700 bg-[#FAF5EC] border border-[#E8DBBE]",
      cardClass: "border-[#C5A059]",
      titleClass: "text-[#8C6827] font-bold",
      priceClass: "text-[#8C6827]",
      footer: "Bridal Standard",
    },
    {
      title: "20K Gold",
      price10g: `₹${(gold20k * 10).toLocaleString("en-IN")}`,
      subRate: `₹${gold20k.toLocaleString("en-IN")} / gram`,
      badge: "833 BIS",
      badgeClass: "text-stone-700 bg-stone-100",
      cardClass: "border-[#EAE2D6] hover:border-[#9E7B3B]",
      titleClass: "text-stone-500 font-semibold",
      priceClass: "text-stone-900",
      footer: "Traditional Ornaments",
    },
    {
      title: "999 Silver",
      price10g: `₹${Math.round(silver999 * 10).toLocaleString("en-IN")}`,
      subRate: `₹${silver999.toLocaleString("en-IN")}/g • ₹${(silver999 * 1000).toLocaleString("en-IN")}/kg`,
      badge: "Pure 999",
      badgeClass: "text-slate-700 bg-slate-100",
      cardClass: "border-[#EAE2D6] hover:border-stone-400",
      titleClass: "text-stone-500 font-semibold",
      priceClass: "text-stone-900",
      footer: "Puja & Bullion Articles",
    },
  ];

  // Filtered products for tabbed showcase
  const filteredShowcase = useMemo(() => {
    if (productFilterTab === "all") return featuredProducts;
    return featuredProducts.filter((p) => {
      if (productFilterTab === "gold") return p.metal?.toLowerCase() === "gold";
      if (productFilterTab === "silver") return p.metal?.toLowerCase() === "silver";
      if (productFilterTab === "bridal") {
        const name = p.name?.toLowerCase() || "";
        return (
          p.category?.toLowerCase().includes("necklace") ||
          name.includes("bridal") ||
          name.includes("choker")
        );
      }
      return true;
    });
  }, [featuredProducts, productFilterTab]);

  return (
    <div className="bg-ivory-canvas text-ink min-h-screen">
      
      {/* ═══════════════════════════════════════════════════════════════════
          1. EDITORIAL LUXURY HERO SECTION (Eglanto / Shopify Redesign)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-12 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-hairline bg-gradient-to-b from-ivory-100 via-surface to-ivory-100">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Editorial Headline & Actions */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left animate-slide-up">
            
            <Badge tone="gold" size="lg" icon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />}>
              Fine Gold & Silver Jewellery • 100+ Years of Heritage
            </Badge>

            <h1 className="text-4xl sm:text-6xl font-heading font-light text-ink leading-[1.12] tracking-tight">
              Crafted For Generations, <br />
              <span className="font-heading font-bold text-ink-gold">
                Celebrated For Eternity.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-ink-secondary max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Step into over a century of goldsmithing excellence. Explore authentic 
              <strong className="text-ink font-semibold"> BIS 916 Gold & 999 Fine Silver</strong> hallmarked jewellery with 100% transparent live bullion rates, itemized making charges, and zero hidden wastage.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap gap-3.5 justify-center lg:justify-start pt-2">
              <Link
                to="/catalog"
                className="bg-gold-500 hover:bg-gold-600 text-white font-semibold px-7 py-3.5 rounded-xl shadow-subtle hover:shadow-gold-glow transition-all flex items-center gap-2 text-sm"
              >
                <span>Explore 22K Collection</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#live-calculator"
                className="bg-surface border border-hairline hover:border-hairline-gold text-ink hover:text-ink-gold font-semibold px-6 py-3.5 rounded-xl shadow-subtle transition-all flex items-center gap-2 text-sm"
              >
                <Calculator className="w-4 h-4 text-gold-500" />
                <span>Live Cost Calculator</span>
              </a>
            </div>

            {/* Micro Trust Indicators */}
            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-hairline text-center lg:text-left">
              <div>
                <div className="text-xl sm:text-2xl font-heading font-bold text-ink">100% BIS</div>
                <div className="text-[11px] text-ink-muted mt-0.5">Laser HUID Hallmarked</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-heading font-bold text-ink">Live API</div>
                <div className="text-[11px] text-ink-muted mt-0.5">Transparent Rates</div>
              </div>
              <div>
                <div className="text-xl sm:text-2xl font-heading font-bold text-ink">100+ Years</div>
                <div className="text-[11px] text-ink-muted mt-0.5">Heritage in Padra</div>
              </div>
            </div>

          </div>

          {/* Right Column: High Fashion Layered Hero Card */}
          <div className="lg:col-span-5 relative animate-fade-in">
            <Card variant="elevated" className="p-3 group">
              <div className="relative aspect-4/5 w-full rounded-2xl overflow-hidden bg-ivory-100">
                <img
                  src={heroGoldNecklace}
                  alt="Royal Heritage Bridal Necklace"
                  className="w-full h-full object-cover group-hover:scale-104 transition-transform duration-700"
                />
                <Badge tone="gold" size="md" className="absolute top-4 left-4 bg-surface/95 backdrop-blur-xs shadow-2xs normal-case tracking-normal">
                  22K BIS 916 Certified
                </Badge>
              </div>

              {/* Floating Bottom Card Over Image (Eglanto Aesthetic) */}
              <div className="p-4 space-y-1">
                <div className="flex justify-between items-baseline gap-2">
                  <h3 className="font-heading font-bold text-lg text-ink">
                    Royal Heritage Kundan Choker
                  </h3>
                  <Badge tone="hallmark" size="sm" className="normal-case tracking-normal">
                    BIS Hallmarked
                  </Badge>
                </div>
                <p className="text-xs text-ink-muted">
                  45.5g Gross Weight • Studded with hand-cut rubies and natural pearls
                </p>
                <div className="pt-2 flex justify-between items-center text-xs tabular-nums-luxury">
                  <span className="text-ink-gold font-semibold">Today's Rate: ₹{gold22k}/g</span>
                  <Link
                    to="/catalog"
                    className="text-ink hover:text-ink-gold font-bold flex items-center gap-1"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          </div>

        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          2. LIVE BULLION BENCHMARK BOARD (Real-Time Price Snapshot)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-wrap justify-between items-end gap-3 mb-6">
          <div>
            <div className="text-[11px] font-bold text-ink-gold uppercase tracking-wider mb-1">
              Live Bullion Exchange Snapshot
            </div>
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-ink">
              Today's Metal Market Benchmark
            </h2>
          </div>
          <a
            href="#live-calculator"
            className="text-xs font-semibold text-ink-gold hover:underline flex items-center gap-1"
          >
            <span>Open Transparent Invoice Calculator</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 tabular-nums-luxury">
          {benchmarkCards.map((card) => (
            <div
              key={card.title}
              className={`bg-surface p-5 rounded-luxury border shadow-subtle transition-colors ${card.cardClass}`}
            >
              <div className="flex justify-between items-start gap-2">
                <div>
                  <span className={`text-xs uppercase tracking-wide ${card.titleClass}`}>
                    {card.title}
                  </span>
                  <div className={`text-xl sm:text-2xl font-heading font-bold mt-1 ${card.priceClass}`}>
                    {card.price10g}
                  </div>
                  <div className="text-xs text-ink-muted mt-0.5">{card.subRate}</div>
                </div>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${card.badgeClass}`}>
                  {card.badge}
                </span>
              </div>
              <div className="mt-4 pt-3 border-t border-hairline flex justify-between items-center text-xs text-ink-muted">
                <span>{card.footer}</span>
                <a href="#live-calculator" className="text-ink-gold font-semibold hover:underline">
                  Calculate →
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          3. SHOP BY CURATED CATEGORY (Shopify Luxury Agency Grid)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Curated Collections"
          title="Explore Handcrafted Masterpieces"
          description="Select a collection to browse authenticated BIS hallmarked items with dynamic live bullion rate pricing."
          className="mb-10"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {CURATED_CATEGORIES.map((cat, idx) => (
            <Link
              key={idx}
              to={cat.link}
              className="group bg-surface rounded-luxury border border-hairline hover:border-hairline-gold overflow-hidden shadow-subtle hover:shadow-luxury-card transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-ivory-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-106 transition-transform duration-600"
                />
                <Badge
                  tone={cat.link.includes("silver") ? "silver" : "gold"}
                  size="sm"
                  className="absolute top-3 left-3 bg-surface/95 backdrop-blur-xs shadow-2xs rounded-md"
                >
                  {cat.badge}
                </Badge>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-bold text-base text-ink group-hover:text-ink-gold transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-ink-muted mt-0.5">{cat.desc}</p>
                </div>
                <div className="w-8 h-8 rounded-full bg-gold-50 border border-gold-200 group-hover:bg-gold-500 group-hover:text-white flex items-center justify-center text-gold-500 transition-colors">
                  <ArrowRight className="w-4 h-4" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          4. TRENDING MASTERPIECES WITH TABBED FILTER (CRO Product Grid)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Curated Catalog"
          eyebrowIcon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />}
          title="Featured Jewellery Masterpieces"
          align="left"
          className="mb-8"
          action={
            <div className="flex flex-wrap items-center gap-1.5 bg-surface p-1 rounded-xl border border-hairline">
              {[
                { id: "all", label: "All Items" },
                { id: "gold", label: "22K Gold" },
                { id: "silver", label: "Pure Silver" },
                { id: "bridal", label: "Bridal Sets" },
              ].map((tab) => (
                <Button
                  key={tab.id}
                  variant={productFilterTab === tab.id ? "primary" : "ghost"}
                  size="sm"
                  onClick={() => setProductFilterTab(tab.id)}
                >
                  {tab.label}
                </Button>
              ))}
            </div>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredShowcase.length > 0 ? (
            filteredShowcase.slice(0, 8).map((item) => (
              <ProductCard
                key={item._id}
                product={item}
                liveRates={liveRates}
                onQuickView={(p) => setSelectedProductForModal(p)}
              />
            ))
          ) : (
            <Card className="col-span-full text-center py-16">
              <Award className="w-10 h-10 text-gold-500 mx-auto mb-2 opacity-60" />
              <p className="text-sm font-semibold text-ink">No products available in this selection.</p>
              <p className="text-xs mt-1 text-ink-muted">Products added from the inventory will appear here.</p>
            </Card>
          )}
        </div>

        <div className="text-center mt-10">
          <Link
            to="/catalog"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-surface border border-hairline hover:border-hairline-gold text-ink hover:text-ink-gold text-xs font-bold shadow-subtle transition-colors"
          >
            <span>View Full Jewellery Collection ({featuredProducts.length} items)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          5. EDITORIAL BRAND STORY SPLIT ("The Art of Goldsmithing")
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-14 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Card variant="elevated" className="p-6 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Imagery: Showroom VIP Suite */}
          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-hairline shadow-subtle">
            <img
              src={showroomVipLounge}
              alt="GSJ VIP Consultation Suite"
              className="w-full h-80 sm:h-96 object-cover"
            />
            <div className="absolute bottom-4 left-4 bg-surface/95 backdrop-blur-xs text-ink border border-hairline p-3 rounded-xl shadow-subtle max-w-xs">
              <div className="text-[10px] font-bold uppercase tracking-wider text-ink-gold">
                VIP Bridal Lounge
              </div>
              <p className="text-xs text-ink-secondary mt-0.5">
                Private viewing for wedding sets & bespoke custom heirlooms.
              </p>
            </div>
          </div>

          {/* Right Text Story */}
          <div className="lg:col-span-6 space-y-4">
            <Badge tone="gold" size="md">
              Over a Century of Trust in Padra
            </Badge>

            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-ink leading-tight">
              Where Master Goldsmith Artistry Meets Certified Purity.
            </h2>

            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-normal">
              With a proud 100-year legacy in the historic Chokshi Bajar of Padra, <strong className="text-ink font-semibold">{SITE_CONFIG.storeName}</strong> has been the trusted jeweller for generations of families seeking authentic gold and silver craftsmanship. 
            </p>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-normal">
              We stand apart through our uncompromising commitment to transparent pricing: our customers always see the exact pure metal weight, live bullion market benchmark, and transparent making charges.
            </p>

            <div className="space-y-2.5 pt-2 text-xs font-medium text-ink">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>100% BIS 916 & 999 Hallmarked with unique laser HUID certification</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Complimentary non-destructive Karatmeter XRF laser purity testing in-store</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Full melt-value old gold exchange credit and lifetime buyback guarantee</span>
              </div>
            </div>

            <div className="pt-4 flex flex-wrap gap-3">
              <Link
                to="/our-shop"
                className="bg-gold-500 hover:bg-gold-600 text-white font-semibold text-xs px-6 py-3 rounded-xl shadow-subtle transition-colors flex items-center gap-1.5"
              >
                <span>Visit Showroom & Tour</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={getWhatsAppDirectUrl()}
                target="_blank"
                rel="noreferrer"
                className="bg-ivory-100 hover:bg-ivory-200 text-ink font-semibold text-xs px-5 py-3 rounded-xl border border-hairline transition-colors flex items-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Chat with Goldsmith</span>
              </a>
            </div>

          </div>

        </Card>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          6. INTERACTIVE LIVE PRICE & OLD GOLD CALCULATORS
      ═══════════════════════════════════════════════════════════════════ */}
      <section id="live-calculator" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="mb-8 space-y-4">
          <SectionHeader
            eyebrow={t("calcBadge")}
            eyebrowIcon={<Calculator className="w-3.5 h-3.5 text-gold-500" />}
            title={t("calcTitle")}
            description={t("calcDesc")}
          />

          {/* Tab Switcher */}
          <div className="flex justify-center gap-3">
            <Button
              variant={activeTab === "priceCalc" ? "primary" : "outline"}
              size="md"
              onClick={() => setActiveTab("priceCalc")}
              leftIcon={<Calculator className="w-4 h-4" />}
            >
              {t("calcTab1")}
            </Button>
            <Button
              variant={activeTab === "oldGoldCalc" ? "primary" : "outline"}
              size="md"
              onClick={() => setActiveTab("oldGoldCalc")}
              leftIcon={<ArrowRightLeft className="w-4 h-4" />}
            >
              {t("calcTab2")}
            </Button>
          </div>
        </div>

        {activeTab === "priceCalc" ? (
          <PriceCalculator initialRates={liveRates} />
        ) : (
          <OldGoldCalculator initialRates={liveRates} />
        )}
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          7. CLIENT TESTIMONIALS & SOCIAL PROOF (Eglanto CRO Element)
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <SectionHeader
          eyebrow="Client Stories"
          title="Trusted by Families for Over 100 Years"
          description="Real feedback from Gujarati families who trust GSJ for weddings, festivals, and gold trade-ins."
          className="mb-10"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TESTIMONIALS.map((tItem, i) => (
            <Card key={i} className="p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-1 text-gold-400 mb-3">
                  {[...Array(tItem.rating)].map((_, starI) => (
                    <Star key={starI} className="w-4 h-4 fill-gold-400" />
                  ))}
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed italic">
                  "{tItem.quote}"
                </p>
              </div>

              <div className="pt-4 border-t border-hairline mt-4">
                <div className="font-heading font-bold text-sm text-ink">{tItem.author}</div>
                <div className="text-[11px] text-ink-muted">{tItem.location}</div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          8. BESPOKE CUSTOM ORDERS BANNER
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Card variant="obsidian" className="p-8 sm:p-12 flex flex-col md:flex-row justify-between items-center gap-8 relative">
          <div className="space-y-3 max-w-xl text-center md:text-left relative z-10">
            <Badge tone="dark" size="md">
              {t("bespokeBadge")}
            </Badge>
            <h3 className="text-3xl font-heading font-bold text-white tracking-tight">
              {t("bespokeTitle")}
            </h3>
            <p className="text-xs sm:text-sm text-[#C4B7AA] leading-relaxed">
              Have an inspiration photo or wedding sketch? Upload your design or target weight, and our master goldsmiths in Padra will quote directly via WhatsApp.
            </p>
          </div>

          <Link
            to="/customorder"
            className="bg-gold-500 hover:bg-gold-600 text-white font-semibold text-sm px-8 py-4 rounded-xl shadow-md transition-all whitespace-nowrap flex items-center gap-2 relative z-10 shrink-0"
          >
            <span>{t("bespokeBtn")}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </Card>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════
          9. SHOWROOM LOCATION & INVITATION
      ═══════════════════════════════════════════════════════════════════ */}
      <section className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <Card variant="elevated" className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          <div className="space-y-4">
            <Badge tone="gold" size="md">
              Flagship Showroom
            </Badge>
            <h3 className="text-3xl font-heading font-bold text-ink tracking-tight">
              Visit Us at Chokshi Bajar, Padra
            </h3>
            <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed font-normal">
              Experience authentic hallmark gold and fine silver ornaments firsthand. Enjoy complimentary Karatmeter XRF laser purity testing, custom wedding consultations, and trusted old gold trade-ins.
            </p>

            <div className="space-y-2 text-xs text-ink-secondary pt-2">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gold-500 shrink-0" />
                <span>{SITE_CONFIG.storeName}, {SITE_CONFIG.address}, {SITE_CONFIG.cityState}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-gold-500 shrink-0" />
                <span>Open Mon–Sun 10:00 AM – 7:30 PM (Tuesday Holiday)</span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/our-shop"
                className="bg-gold-500 hover:bg-gold-600 text-white font-semibold px-6 py-3 rounded-xl text-xs transition-colors flex items-center gap-1.5"
              >
                <span>View Showroom Details & Tour</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href={SITE_CONFIG.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                className="bg-ivory-100 hover:bg-ivory-200 text-ink font-semibold px-5 py-3 rounded-xl text-xs border border-hairline transition-colors"
              >
                Get Google Maps Directions
              </a>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden border border-hairline shadow-subtle">
            <img
              src={showroomInterior}
              alt="GSJ Showroom Interior"
              className="w-full h-72 sm:h-80 object-cover"
            />
          </div>

        </Card>
      </section>

      {/* Quick View Modal */}
      {selectedProductForModal && (
        <ProductModal
          product={selectedProductForModal}
          liveRates={liveRates}
          onClose={() => setSelectedProductForModal(null)}
        />
      )}
    </div>
  );
};

export default HomePage;
