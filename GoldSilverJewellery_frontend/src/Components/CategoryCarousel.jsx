import React, { useState, useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import { useTranslation } from "../context/useTranslation";
import { Card, Badge } from "./ui";
import axiosInstance from "../api/axios";

const CategoryCarousel = ({ collectionName, collectionId }) => {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (!collectionId) {
      setLoading(false);
      return;
    }
    let isMounted = true;
    const fetchCategories = async () => {
      try {
        const { data } = await axiosInstance.get(
          `api/categories/by-collection/${collectionId}`
        );
        if (isMounted && data?.success && Array.isArray(data.data)) {
          setCategories(data.data);
        }
      } catch (err) {
        console.warn(`Could not fetch ${collectionName} categories:`, err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, [collectionId, collectionName]);

  const scroll = (direction) => {
    if (!scrollRef.current) return;
    const scrollAmount = 280;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (loading) {
    return (
      <div className="flex gap-5 overflow-hidden">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="min-w-[220px] h-56 rounded-2xl bg-stone-200/60 animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <Card className="text-center py-10">
        <p className="text-sm font-semibold text-ink">{t("noCategoriesYet")}</p>
        <p className="text-xs text-ink-muted mt-1">{t("noCategoriesDesc")}</p>
      </Card>
    );
  }

  return (
    <div className="relative group/carousel">
      {/* Left Arrow */}
      <button
        type="button"
        onClick={() => scroll("left")}
        className="absolute -left-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface text-ink-secondary border border-hairline hover:bg-ivory-100 hover:text-ink-gold flex items-center justify-center shadow-md transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer"
        aria-label="Scroll left"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        className="carousel-scroll flex gap-5 overflow-x-auto pb-2"
      >
        {categories.map((cat) => (
          <Card
            key={cat._id}
            variant="interactive"
            className="group min-w-[220px] max-w-[220px] flex-shrink-0 cursor-pointer"
          >
            {/* Image */}
            <div className="relative h-40 overflow-hidden bg-ivory-100">
              {cat.imageUrl ? (
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-espresso-400">
                  <Sparkles className="w-8 h-8 opacity-40 text-gold-500" />
                </div>
              )}
            </div>

            {/* Content */}
            <div className="p-4 space-y-1.5">
              <h4 className="font-heading font-bold text-sm text-ink group-hover:text-ink-gold transition-colors line-clamp-1">
                {cat.name}
              </h4>
              {cat.label && (
                <p className="text-xs text-ink-muted line-clamp-1">{cat.label}</p>
              )}
              <div className="flex items-center gap-2 text-[10px] pt-1">
                {cat.subCategoryCount !== undefined && (
                  <Badge tone="neutral" size="sm" className="normal-case tracking-normal font-medium">
                    {cat.subCategoryCount} {t("subCategories")}
                  </Badge>
                )}
                {cat.productCount !== undefined && (
                  <Badge tone="neutral" size="sm" className="normal-case tracking-normal font-medium">
                    {cat.productCount} {t("products")}
                  </Badge>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Right Arrow */}
      <button
        type="button"
        onClick={() => scroll("right")}
        className="absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-surface text-ink-secondary border border-hairline hover:bg-ivory-100 hover:text-ink-gold flex items-center justify-center shadow-md transition-all opacity-0 group-hover/carousel:opacity-100 cursor-pointer"
        aria-label="Scroll right"
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
};

export default CategoryCarousel;
