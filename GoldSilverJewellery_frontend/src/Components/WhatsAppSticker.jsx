import React, { useState, useEffect } from "react";
import { X, Send, Sparkles, MapPin, Calendar, TrendingUp, ShieldCheck, ChevronRight } from "lucide-react";
import { SITE_CONFIG, getWhatsAppDirectUrl } from "../config/siteConfig";
import { useTranslation } from "../context/useTranslation";

const WhatsAppSticker = () => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState("");
  const [showTooltip, setShowTooltip] = useState(true);

  // Auto-hide initial tooltip callout after 8 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  const handleOpenWhatsApp = (presetText = "") => {
    const message = presetText || customMsg || "Hello GSJ Jewellers! I am browsing your website and would like to make an inquiry.";
    window.open(getWhatsAppDirectUrl(message), "_blank", "noopener,noreferrer");
    setIsOpen(false);
    setCustomMsg("");
  };

  const presets = [
    {
      id: "rates",
      label: t("whatsappPresetRates"),
      text: "Hello GSJ Jewellers! Can you please share today's live retail rates for 24K/22K Gold and 999 Silver?",
      icon: TrendingUp,
      color: "text-[#8C6827] border-[#E8DBBE] hover:bg-[#FAF5EC]",
    },
    {
      id: "appointment",
      label: t("whatsappPresetAppointment"),
      text: "Hello GSJ Jewellers! I would like to book a showroom appointment for bridal jewellery consultation.",
      icon: Calendar,
      color: "text-emerald-700 border-emerald-200 hover:bg-emerald-50",
    },
    {
      id: "custom",
      label: t("whatsappPresetCustom"),
      text: "Hello GSJ Jewellers! I have a custom jewellery design reference and would like a price quotation.",
      icon: Sparkles,
      color: "text-purple-700 border-purple-200 hover:bg-purple-50",
    },
    {
      id: "location",
      label: t("whatsappPresetDirections"),
      text: "Hello GSJ Jewellers! Please share your exact showroom location address and google map directions.",
      icon: MapPin,
      color: "text-sky-700 border-sky-200 hover:bg-sky-50",
    },
  ];

  return (
    <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-50 flex flex-col items-end">
      {/* 1. Tooltip Callout */}
      {!isOpen && showTooltip && (
        <div className="mb-3 max-w-[240px] bg-surface border border-hairline text-ink text-xs px-3.5 py-2.5 rounded-luxury shadow-elevated relative flex items-center gap-2 animate-bounce">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
          <div>
            <span className="font-bold text-emerald-700">GSJ Live Chat</span>
            <p className="text-[11px] text-ink-muted">Instant WhatsApp inquiry & live rates!</p>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowTooltip(false);
            }}
            className="text-espresso-400 hover:text-ink ml-1 cursor-pointer"
            aria-label="Dismiss tooltip"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          <div className="absolute -bottom-1.5 right-6 w-3 h-3 bg-surface border-r border-b border-hairline rotate-45" />
        </div>
      )}

      {/* 2. Expanded Chat Drawer Box */}
      {isOpen && (
        <div className="mb-4 w-[calc(100vw-2.5rem)] sm:w-92 bg-surface border border-hairline rounded-luxury shadow-elevated overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-espresso-950 p-4 text-white flex items-center justify-between border-b border-espresso-800">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-9 h-9 rounded-full bg-[#15803D] flex items-center justify-center text-white font-bold text-sm">
                  💬
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-espresso-950" />
              </div>
              <div>
                <h4 className="text-xs font-bold flex items-center gap-1.5">
                  {t("whatsappConcierge")}
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                </h4>
                <p className="text-[10px] text-emerald-400 font-medium">
                  {t("whatsappStatus")}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 text-espresso-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              aria-label="Close chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3.5 max-h-[70vh] overflow-y-auto bg-ivory-100">
            {/* Greeting */}
            <div className="bg-surface border border-hairline p-3 rounded-xl text-xs text-ink shadow-subtle leading-relaxed">
              <p className="font-bold text-ink-gold mb-1">Namaste! 🙏 Welcome to {SITE_CONFIG.storeName}</p>
              <p className="text-ink-secondary">{t("whatsappGreeting")}</p>
            </div>

            {/* Quick Action Presets */}
            <div className="space-y-1.5">
              <p className="text-[10px] uppercase tracking-wider text-espresso-400 font-bold px-1">
                Quick Options
              </p>
              {presets.map((preset) => {
                const Icon = preset.icon;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleOpenWhatsApp(preset.text)}
                    className={`w-full text-left p-2 rounded-xl border bg-surface transition-all flex items-center justify-between group cursor-pointer ${preset.color}`}
                  >
                    <div className="flex items-center gap-2 text-xs font-medium">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{preset.label}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-espresso-400 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                );
              })}
            </div>

            {/* Custom Input */}
            <div className="pt-2 border-t border-hairline space-y-1.5">
              <p className="text-[10px] text-ink-muted font-medium px-1">
                Or type custom message:
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Custom WhatsApp message"
                  value={customMsg}
                  onChange={(e) => setCustomMsg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleOpenWhatsApp();
                  }}
                  placeholder="Ask about rate, design, purity..."
                  className="flex-1 bg-surface border border-hairline focus:border-[#15803D] rounded-xl px-3 py-2 text-xs text-ink placeholder:text-espresso-400 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleOpenWhatsApp()}
                  className="p-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-bold transition-colors shrink-0 cursor-pointer"
                  title="Send via WhatsApp"
                  aria-label="Send via WhatsApp"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Footer Note */}
          <div className="px-4 py-2 bg-surface border-t border-hairline text-[10px] text-ink-muted text-center flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3 text-emerald-600" />
            <span>Official Showroom WhatsApp: {SITE_CONFIG.whatsappNumber}</span>
          </div>
        </div>
      )}

      {/* 3. Main Floating Button Trigger */}
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
          setShowTooltip(false);
        }}
        className="flex items-center justify-center w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#15803D] hover:bg-[#166534] text-white shadow-lg hover:shadow-xl hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none"
        aria-label="Chat on WhatsApp"
      >
        {isOpen ? (
          <X className="w-6 h-6" />
        ) : (
          <svg
            className="w-7 h-7 fill-white"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
            <path d="M12 2C6.477 2 2 6.477 2 12c0 2.204.714 4.245 1.928 5.897L2.05 21.95l4.185-1.848C7.8 21.266 9.822 22 12 22c5.523 0 10-4.477 10-10S17.523 2 12 2zm0 18c-1.925 0-3.703-.586-5.18-1.585l-.371-.25-2.484 1.095 1.09-2.434-.271-.403C3.708 14.938 3 13.541 3 12c0-4.963 4.037-9 9-9s9 4.037 9 9-4.037 9-9 9z" />
          </svg>
        )}
      </button>
    </div>
  );
};

export default WhatsAppSticker;
