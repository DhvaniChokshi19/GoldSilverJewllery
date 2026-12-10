import React, { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Search, Filter, Sparkles, Award } from "lucide-react";
import ProductCard from "../Components/ProductCard";
import ProductModal from "../Components/ProductModal";
import { Button, Card, Input, Select } from "../Components/ui";
import { normalizeProduct } from "../config/siteConfig";
import heroGoldNecklace from "../assets/hero_gold_necklace.png";
import axiosInstance from "../api/axios";

const getInitialMetal = (pathname) => {
  if (pathname.includes("goldjewellery")) return "gold";
  if (pathname.includes("silverjewellery")) return "silver";
  return "all";
};

const GOLD_PILLS = [
  { id: "gold", label: "All Gold" },
  { id: "gold24k", label: "24K (Pure Biscuit Gold)" },
  { id: "gold22k", label: "22K Gold (Daagina)" },
  { id: "gold20k", label: "20K Gold" },
];

const SILVER_PILLS = [{ id: "silver", label: "All 999 Silver" }];

const ALL_METAL_PILLS = [
  { id: "all", label: "All Metals" },
  ...GOLD_PILLS,
  { id: "silver", label: "999 Silver" },
];

const matchesSelectedMetal = (product, selectedMetal, isGoldPage, isSilverPage) => {
  const pMetal = product.metal?.toLowerCase() || "";
  if (isSilverPage || selectedMetal === "silver" || selectedMetal === "silver999") {
    return pMetal === "silver";
  }

  const targetMetal = isGoldPage && selectedMetal === "all" ? "gold" : selectedMetal;
  if (targetMetal === "all") return true;
  if (targetMetal === "gold") return pMetal === "gold";
  if (pMetal !== "gold") return false;

  const pName = product.name?.toLowerCase() || "";
  const pLabel = product.label?.toLowerCase() || "";
  const pPurity = product.purity?.toLowerCase() || "";

  if (targetMetal === "gold24k") {
    return pName.includes("24k") || pLabel.includes("24k") || pPurity.includes("24");
  }
  if (targetMetal === "gold20k") {
    return pName.includes("20k") || pLabel.includes("20k") || pPurity.includes("20");
  }
  if (targetMetal === "gold22k") {
    return (
      pName.includes("22k") ||
      pLabel.includes("22k") ||
      pPurity.includes("22") ||
      (!pName.includes("24k") && !pName.includes("20k"))
    );
  }
  return true;
};

const ProductCatalog = ({ liveRates }) => {
  const location = useLocation();

  const isGoldPage = location.pathname.includes("goldjewellery");
  const isSilverPage = location.pathname.includes("silverjewellery");

  const [products, setProducts] = useState([]);
  const [dbCategories, setDbCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMetal, setSelectedMetal] = useState(() => getInitialMetal(location.pathname));
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedProductForModal, setSelectedProductForModal] = useState(null);

  // Sync selected metal if route path changes (e.g. clicking navbar link)
  useEffect(() => {
    setSelectedMetal(getInitialMetal(location.pathname));
  }, [location.pathname]);

  // Fetch products & categories in parallel
  useEffect(() => {
    let isMounted = true;

    const fetchCatalogData = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          axiosInstance.get("api/products"),
          axiosInstance.get("api/categories"),
        ]);

        if (!isMounted) return;

        if (prodRes.data?.success && Array.isArray(prodRes.data.data)) {
          setProducts(prodRes.data.data.map((p) => normalizeProduct(p, heroGoldNecklace)));
        }

        if (catRes.data?.success && Array.isArray(catRes.data.data)) {
          setDbCategories(catRes.data.data);
        }
      } catch (err) {
        console.warn("Could not fetch catalog data from MongoDB API:", err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchCatalogData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter DB categories based on selected page / metal context
  const filteredDbCategories = useMemo(() => {
    return dbCategories.filter((c) => {
      const colName = c.collectionId?.name?.toLowerCase() || "";
      if (isGoldPage || selectedMetal.startsWith("gold")) {
        return colName.includes("gold") || !colName;
      }
      if (isSilverPage || selectedMetal.startsWith("silver")) {
        return colName.includes("silver");
      }
      return true;
    });
  }, [dbCategories, isGoldPage, isSilverPage, selectedMetal]);

  // Filter products by selected metal once; reuse for category options and final filtering
  const metalMatchedProducts = useMemo(
    () => products.filter((p) => matchesSelectedMetal(p, selectedMetal, isGoldPage, isSilverPage)),
    [products, isGoldPage, isSilverPage, selectedMetal]
  );

  // Derive unique category options for active metal context
  const categoryOptions = useMemo(() => {
    const seen = new Set();
    for (const c of filteredDbCategories) {
      if (c.name) seen.add(c.name);
    }
    for (const p of metalMatchedProducts) {
      if (p.category) seen.add(p.category);
    }
    return ["all", ...seen];
  }, [filteredDbCategories, metalMatchedProducts]);

  const effectiveCategory = categoryOptions.includes(selectedCategory) ? selectedCategory : "all";

  // Filter already metal-matched products by search query & category
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const targetCategory = effectiveCategory.toLowerCase();

    if (!query && targetCategory === "all") return metalMatchedProducts;

    return metalMatchedProducts.filter((p) => {
      const matchesSearch =
        !query ||
        p.name?.toLowerCase().includes(query) ||
        p.category?.toLowerCase().includes(query);

      const matchesCategory =
        targetCategory === "all" ||
        p.category?.toLowerCase() === targetCategory ||
        p.categoryId?.name?.toLowerCase() === targetCategory;

      return matchesSearch && matchesCategory;
    });
  }, [metalMatchedProducts, searchQuery, effectiveCategory]);

  const pageTitle = isGoldPage
    ? "Gold Jewellery Collection"
    : isSilverPage
    ? "Silver Jewellery Collection"
    : "Gold & Silver Jewellery Collection";

  const metalPills = isGoldPage ? GOLD_PILLS : isSilverPage ? SILVER_PILLS : ALL_METAL_PILLS;

  return (
    <div className="min-h-screen bg-ivory-canvas text-ink py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header Title */}
        <div className="flex flex-wrap justify-between items-end gap-4 border-b border-hairline pb-6">
          <div>
            <div className="flex items-center gap-2 text-ink-gold font-bold text-xs uppercase tracking-wider mb-1">
              <Sparkles className="w-3.5 h-3.5 text-gold-500" /> BIS Hallmarked Showcase
            </div>
            <h1 className="text-3xl sm:text-4xl font-heading font-bold text-ink">
              {pageTitle}
            </h1>
            <p className="text-xs text-ink-muted mt-1">
              Showing authentic items from our inventory. Dynamic prices reflect live market bullion rates.
            </p>
          </div>

          {/* Search Input */}
          <Input
            type="text"
            aria-label="Search jewellery catalog"
            placeholder="Search necklace, ring, chains..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            leftIcon={<Search className="w-4 h-4" />}
            containerClassName="w-full sm:w-72"
            className="rounded-full bg-surface"
          />
        </div>

        {/* Filter Controls Bar */}
        <Card className="flex flex-wrap items-center justify-between gap-4 p-4">
          
          {/* Metal & Purity Filter Pills */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-bold text-ink-secondary uppercase mr-1">
              {isGoldPage ? "Purity:" : isSilverPage ? "Grade:" : "Filter:"}
            </span>
            {metalPills.map((item) => (
              <Button
                key={item.id}
                variant={selectedMetal === item.id ? "primary" : "outline"}
                size="sm"
                onClick={() => setSelectedMetal(item.id)}
                className="rounded-full whitespace-nowrap"
              >
                {item.label}
              </Button>
            ))}
          </div>

          {/* Category Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-ink-secondary uppercase hidden sm:inline">Category:</span>
            <Select
              aria-label="Filter by category"
              value={effectiveCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-semibold h-9"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === "all" ? `All Categories (${categoryOptions.length - 1})` : cat}
                </option>
              ))}
            </Select>
          </div>

        </Card>

        {/* Products Grid */}
        {loading ? (
          <div className="text-center py-20 text-ink-gold">
            <div className="w-10 h-10 rounded-full border-4 border-gold-200 border-t-gold-500 animate-spin mx-auto mb-4" />
            <p className="text-xs font-medium text-ink-muted">Loading catalog items...</p>
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((prod) => (
              <ProductCard
                key={prod._id}
                product={prod}
                liveRates={liveRates}
                onQuickView={(p) => setSelectedProductForModal(p)}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <Card className="text-center py-20">
            <Award className="w-12 h-12 text-gold-500 mx-auto mb-3 opacity-60" />
            <h3 className="text-lg font-heading font-bold text-ink">No Products Available Yet</h3>
            <p className="text-xs text-ink-muted mt-1">Products added from the inventory will appear here.</p>
          </Card>
        ) : (
          <Card className="text-center py-16">
            <Filter className="w-10 h-10 text-espresso-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-ink">No items match your criteria</h3>
            <p className="text-xs text-ink-muted mt-1">
              Try selecting another category or purity filter.
            </p>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setSelectedMetal(getInitialMetal(location.pathname));
                setSelectedCategory("all");
                setSearchQuery("");
              }}
              className="mt-4"
            >
              Reset Filters
            </Button>
          </Card>
        )}

      </div>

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

export default ProductCatalog;
