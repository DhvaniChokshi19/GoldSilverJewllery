import React, { useState, useEffect, useCallback } from "react";
import { TrendingUp, TrendingDown, RefreshCw, Info, ShieldCheck } from "lucide-react";
import { SITE_CONFIG } from "../config/siteConfig";
import { Dialog, Button, Badge } from "./ui";
import axiosInstance from "../api/axios";

const RateBar = ({ rates: externalRates, onRefresh }) => {
  const [fallbackRates, setFallbackRates] = useState(SITE_CONFIG.defaultRates);
  const [showModal, setShowModal] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedTime, setLastRefreshedTime] = useState(() =>
    new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
  );

  const rates = externalRates || fallbackRates;

  const fetchRates = useCallback(async () => {
    setIsRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      } else {
        const { data } = await axiosInstance.get("api/rates/get");
        if (data?.success && data.data) {
          setFallbackRates(data.data);
        }
      }
    } catch {
      // Fallback silently to existing rates or defaults
    } finally {
      setIsRefreshing(false);
      setLastRefreshedTime(
        new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
      );
    }
  }, [onRefresh]);

  useEffect(() => {
    if (externalRates) return;
    fetchRates();
    const interval = setInterval(fetchRates, 60000);
    return () => clearInterval(interval);
  }, [externalRates, fetchRates]);

  const gold24k = rates.gold24k || SITE_CONFIG.defaultRates.gold24k;
  const gold22k = rates.gold22k || SITE_CONFIG.defaultRates.gold22k;
  const gold20k = rates.gold20k || Math.round(gold24k * (20 / 24));
  const silver999 = rates.silver999 || SITE_CONFIG.defaultRates.silver999;
  const goldChange = rates.gold24kChange || 0.45;
  const silverChange = rates.silver999Change || -0.12;

  const renderTickerItems = (keyPrefix = "") => (
    <div key={keyPrefix} className="flex items-center gap-6 sm:gap-8 shrink-0 pr-6 sm:pr-8 text-xs font-medium text-[#EED8B5] tabular-nums-luxury">
      {/* Live Badge */}
      <Badge tone="hallmark" size="sm" dot className="bg-emerald-950/80 border-emerald-500/40 text-emerald-400">
        Live Bullion Rates
      </Badge>

      {/* Gold 24K Pure Biscuit Gold */}
      <div className="flex items-center gap-2 whitespace-nowrap bg-espresso-800 px-3 py-1 rounded-full border border-gold-500/30">
        <span className="text-gold-300 font-bold">24K (Pure Biscuit Gold):</span>
        <span className="font-semibold text-white">₹{(gold24k * 10).toLocaleString("en-IN")}/10g</span>
        <span className="text-[11px] text-[#A69480]">({gold24k}/g)</span>
        {goldChange >= 0 ? (
          <span className="text-emerald-400 text-[11px] flex items-center font-bold">
            <TrendingUp className="w-3 h-3 mr-0.5" /> +{goldChange}%
          </span>
        ) : (
          <span className="text-rose-400 text-[11px] flex items-center font-bold">
            <TrendingDown className="w-3 h-3 mr-0.5" /> {goldChange}%
          </span>
        )}
      </div>

      {/* Gold 22K Daagina */}
      <div className="flex items-center gap-2 whitespace-nowrap bg-espresso-800 px-3 py-1 rounded-full border border-gold-500/30">
        <span className="text-gold-300 font-bold">22K Gold (Daagina):</span>
        <span className="font-semibold text-white">₹{(gold22k * 10).toLocaleString("en-IN")}/10g</span>
        <span className="text-[11px] text-[#A69480]">({gold22k}/g)</span>
      </div>

      {/* Gold 20K */}
      <div className="flex items-center gap-2 whitespace-nowrap bg-espresso-800 px-3 py-1 rounded-full border border-gold-500/30">
        <span className="text-gold-300 font-bold">20K Gold:</span>
        <span className="font-semibold text-white">₹{(gold20k * 10).toLocaleString("en-IN")}/10g</span>
        <span className="text-[11px] text-[#A69480]">({gold20k}/g)</span>
      </div>

      {/* Silver 999 */}
      <div className="flex items-center gap-2 whitespace-nowrap bg-espresso-800 px-3 py-1 rounded-full border border-silver-500/40">
        <span className="text-silver-200 font-bold">999 Silver:</span>
        <span className="font-semibold text-white">₹{Math.round(silver999 * 10).toLocaleString("en-IN")}/10g</span>
        <span className="text-[11px] text-silver-300">(₹{(silver999 * 1000).toLocaleString("en-IN")}/kg)</span>
        {silverChange >= 0 ? (
          <span className="text-emerald-400 text-[11px] flex items-center font-bold">
            <TrendingUp className="w-3 h-3 mr-0.5" /> +{silverChange}%
          </span>
        ) : (
          <span className="text-rose-400 text-[11px] flex items-center font-bold">
            <TrendingDown className="w-3 h-3 mr-0.5" /> {silverChange}%
          </span>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Top Ticker Bar */}
      <div className="bg-espresso-950 text-[#EED8B5] text-xs py-2 px-3 sm:px-4 border-b border-espresso-800 flex items-center justify-between relative overflow-hidden z-40">
        
        {/* Continuous Marquee Rate Ticker */}
        <div className="overflow-hidden flex-1 relative mx-2 sm:mx-4">
          <div className="animate-marquee flex items-center">
            {renderTickerItems("set1")}
            {renderTickerItems("set2")}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0 text-xs pl-3 sm:pl-4 bg-espresso-950 z-10 py-0.5">
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 text-gold-300 hover:text-white transition-colors font-medium bg-espresso-800 hover:bg-espresso-700 px-2.5 py-1 rounded-md border border-gold-500/30 cursor-pointer"
            title="View full metal rate breakdown"
          >
            <Info className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Rate Card</span>
          </button>

          <button
            type="button"
            onClick={fetchRates}
            disabled={isRefreshing}
            className={`text-gold-300 hover:text-white p-1 rounded transition-transform cursor-pointer ${
              isRefreshing ? "animate-spin" : ""
            }`}
            title={`Last updated ${lastRefreshedTime}. Click to refresh.`}
            aria-label="Refresh live rates"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full Rate Card Dialog */}
      <Dialog
        open={showModal}
        onClose={() => setShowModal(false)}
        title="Official Daily Metal Rate Card"
        description="Official bullion benchmark prices updated live. Making charges and 3% GST extra during final billing."
        size="md"
      >
        <div className="space-y-4 tabular-nums-luxury">
          {/* Gold Section */}
          <div className="bg-ivory-100 p-4 rounded-xl border border-hairline">
            <div className="text-xs font-bold text-ink-gold uppercase tracking-wider mb-3 flex justify-between">
              <span>Gold Bullion Benchmark</span>
              <span className="text-ink-muted font-normal">Per 10g</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
              <div className="bg-surface p-3 rounded-lg border border-hairline shadow-subtle">
                <div className="text-ink-muted text-xs font-medium">24K Gold</div>
                <div className="text-xs text-espresso-400">₹{(gold24k * 10).toLocaleString("en-IN")} / 10g</div>
              </div>
              <div className="bg-surface p-3 rounded-lg border border-hairline shadow-subtle">
                <div className="text-ink-muted text-xs font-medium">22K Gold</div>
                <div className="text-xs text-espresso-400">₹{(gold22k * 10).toLocaleString("en-IN")} / 10g</div>
              </div>
              <div className="bg-surface p-3 rounded-lg border border-hairline shadow-subtle">
                <div className="text-ink-muted text-xs font-medium">20K Gold</div>
                <div className="text-xs text-espresso-400">₹{(gold20k * 10).toLocaleString("en-IN")} / 10g</div>
              </div>
            </div>
          </div>

          {/* Silver Section */}
          <div className="bg-silver-50 p-4 rounded-xl border border-silver-200">
            <div className="text-xs font-bold text-silver-700 uppercase tracking-wider mb-3 flex justify-between">
              <span>Silver Bullion Benchmark</span>
              <span className="text-ink-muted font-normal">Per Gram & 10g</span>
            </div>
            <div className="bg-surface p-3 rounded-lg border border-silver-200 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between">
              <div>
                <div className="text-ink-muted text-xs font-medium">999 Fine Silver (Puja / Articles / Bullion)</div>
                <div className="font-heading font-bold text-ink text-base mt-0.5">₹{silver999.toLocaleString("en-IN")}/g</div>
              </div>
              <div className="text-xs text-ink-secondary sm:text-right mt-1 sm:mt-0 font-medium">
                <div>₹{Math.round(silver999 * 10).toLocaleString("en-IN")} / 10g</div>
                <div className="text-espresso-400">₹{(silver999 * 1000).toLocaleString("en-IN")} / kg</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap justify-between items-center text-xs text-ink-muted border-t border-hairline pt-4 gap-3">
          <div className="flex items-center gap-1.5 text-emerald-700 font-medium">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>100% BIS Hallmarked Standards</span>
          </div>
          <Button variant="primary" size="sm" onClick={() => setShowModal(false)}>
            Close Rate Card
          </Button>
        </div>
      </Dialog>
    </>
  );
};

export default RateBar;
