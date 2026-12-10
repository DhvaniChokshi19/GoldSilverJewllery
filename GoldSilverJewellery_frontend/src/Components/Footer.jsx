import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles, Phone, MapPin, MessageCircle, ShieldCheck, Send, CheckCircle2 } from "lucide-react";
import { SITE_CONFIG, getWhatsAppDirectUrl } from "../config/siteConfig";
import { Badge, Button } from "./ui";

const Footer = () => {
  const [phone, setPhone] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (phone) {
      setSubscribed(true);
      setPhone("");
    }
  };

  return (
    <footer className="bg-espresso-950 text-[#D8CCC0] border-t border-espresso-800 pt-12 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-10">
        
        {/* Col 1: Store Brand Info */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-gold-400" />
            <span className="text-lg font-heading font-bold text-white tracking-wide">
              {SITE_CONFIG.storeName}
            </span>
          </div>
          <p className="text-xs text-[#A89A8D] leading-relaxed">
            {SITE_CONFIG.tagline}. Multi-generational goldsmith heritage offering BIS hallmarked jewellery and live market bullion valuation.
          </p>
          <Badge tone="hallmark" size="md" icon={<ShieldCheck className="w-3.5 h-3.5" />}>
            {SITE_CONFIG.hallmarkBadge}
          </Badge>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFB770] mb-4">
            Navigation
          </h4>
          <ul className="space-y-2 text-xs">
            <li>
              <Link to="/" className="hover:text-white transition-colors">
                Home & Live Rates
              </Link>
            </li>
            <li>
              <Link to="/goldjewellery" className="hover:text-white transition-colors">
                Gold Jewellery Collection
              </Link>
            </li>
            <li>
              <Link to="/silverjewellery" className="hover:text-white transition-colors">
                Silver Jewellery Collection
              </Link>
            </li>
            <li>
              <Link to="/price-calculator" className="hover:text-white transition-colors">
                Live Price Calculator
              </Link>
            </li>
            <li>
              <Link to="/old-gold-calculator" className="hover:text-white transition-colors">
                Old Gold Exchange Calculator
              </Link>
            </li>
            <li>
              <Link to="/our-shop" className="hover:text-white transition-colors">
                Our Showroom & Directions
              </Link>
            </li>
            <li>
              <Link to="/customorder" className="hover:text-white transition-colors">
                Bespoke Custom Orders
              </Link>
            </li>
          </ul>
        </div>

        {/* Col 3: Showroom Location & Contact */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFB770] mb-4">
            Visit Showroom
          </h4>
          <ul className="space-y-2.5 text-xs text-[#A89A8D]">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#DFB770] shrink-0 mt-0.5" />
              <span>{SITE_CONFIG.address}, {SITE_CONFIG.cityState}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#DFB770] shrink-0" />
              <span>{SITE_CONFIG.whatsappNumber}</span>
            </li>
          </ul>
          <a
            href={getWhatsAppDirectUrl()}
            target="_blank"
            rel="noreferrer"
            className="mt-4 inline-flex items-center gap-2 bg-[#15803D] hover:bg-[#166534] text-white text-xs font-semibold px-4 py-2 rounded-xl transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Chat on WhatsApp</span>
          </a>
        </div>

        {/* Col 4: Daily Rate Alert Signup */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#DFB770] mb-4">
            Daily Bullion Rate Alerts
          </h4>
          <p className="text-xs text-[#A89A8D] mb-3">
            Subscribe to get instant morning notifications when bullion market rates update.
          </p>
          {subscribed ? (
            <div className="bg-[#231C16] text-emerald-400 border border-emerald-500/40 p-3 rounded-xl text-xs flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Subscribed to Daily Rate Alerts!
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="space-y-2">
              <input
                type="tel"
                required
                aria-label="Mobile or WhatsApp Number for Daily Rate Alerts"
                placeholder="Enter Mobile / WhatsApp Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-espresso-800 border border-espresso-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-espresso-400 focus:outline-none focus:border-gold-400"
              />
              <Button
                type="submit"
                variant="primary"
                size="sm"
                leftIcon={<Send className="w-3.5 h-3.5" />}
                className="w-full rounded-xl"
              >
                Subscribe Free
              </Button>
            </form>
          )}
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto border-t border-[#2C2117] pt-6 flex flex-col sm:flex-row justify-between items-center text-[11px] text-[#8C7D70] gap-2">
        <div>
          © {new Date().getFullYear()} {SITE_CONFIG.storeName}. All Rights Reserved. BIS 916 & 999 Certified.
        </div>
        <div>
          Bullion rates subject to daily live market changes at final billing.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
