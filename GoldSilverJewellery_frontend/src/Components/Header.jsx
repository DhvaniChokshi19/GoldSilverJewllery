import React, { useState, useEffect } from "react";
import shoplogo from "../assets/header.png";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  LogIn,
  LogOut,
  Menu,
  X,
  ChevronDown,
  Sparkles,
  Crown,
  Gem,
  Calculator,
  Scale,
  Store,
  User,
  Home,
  Globe,
  Search,
} from "lucide-react";
import RateBar from "./RateBar";
import { Badge, Button } from "./ui";
import { useTranslation } from "../context/useTranslation";
import { getAuthSession, clearAuthSession, subscribeAuthChange } from "../utils/auth";

const Header = ({ liveRates, onRefreshRates }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, toggleLang, t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [calcDropdownOpen, setCalcDropdownOpen] = useState(false);

  const [authInfo, setAuthInfo] = useState(() => getAuthSession());
  const { isLoggedIn, user } = authInfo;
  const displayName = user.name || user.username || "Customer";

  useEffect(() => {
    return subscribeAuthChange(() => {
      setAuthInfo(getAuthSession());
    });
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setMobileMenuOpen(false);
    navigate("/");
  };

  // Set data-lang on html element for CSS font switching
  useEffect(() => {
    document.documentElement.setAttribute("data-lang", lang);
  }, [lang]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setCalcDropdownOpen(false);
  }, [location.pathname]);

  const isActive = (path) => location.pathname === path;

  const navLinks = [
    {
      name: t("home"),
      path: "/",
      icon: Home,
    },
    {
      name: t("goldJewellery"),
      path: "/goldjewellery",
      icon: Crown,
    },
    {
      name: t("silverJewellery"),
      path: "/silverjewellery",
      icon: Gem,
    },
    {
      name: t("customOrder"),
      path: "/customorder",
      icon: Sparkles,
    },
    {
      name: t("ourShop"),
      path: "/our-shop",
      icon: Store,
    },
  ];

  const calcLinks = [
    {
      name: t("priceCalculator"),
      path: "/price-calculator",
      description: lang === "gu" ? "લાઇવ ભાવ સાથે ઘરેણાંનો ખર્ચ ગણો" : "Estimate jewellery cost with live rates & GST",
      icon: Calculator,
    },
    {
      name: t("oldGoldExchange"),
      path: "/old-gold-calculator",
      description: lang === "gu" ? "જૂના સોનાનું મૂલ્ય ગણો" : "Calculate melt value & exchange credit",
      icon: Scale,
    },
  ];

  const isAdmin = location.pathname.startsWith("/admin");

  return (
    <header className="header w-full sticky top-0 z-50 shadow-md transition-all">
      {/* 1. Live Market Rates Ticker Bar (Top Banner Part 1) */}
      <RateBar rates={liveRates} onRefresh={onRefreshRates} />

      {/* 2. Top Header Banner - Full Width Image */}
      <div className="top-header w-full bg-[#EBE2D8] border-b border-[#D8CEBF] overflow-hidden">
        <Link to="/" className="block w-full focus:outline-none">
          <img
            className="w-full h-auto max-h-16 sm:max-h-22 md:max-h-26 lg:max-h-30 object-contain object-center mx-auto"
            src={shoplogo}
            alt="Chokshi Bapulal Amthabhai & Sons"
          />
        </Link>
      </div>

      {/* 3. Responsive Navigation Bar */}
      {!isAdmin && (
        <nav className="bg-surface/95 backdrop-blur-md border-b border-hairline shadow-subtle">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-13 sm:h-14">
              
              {/* Desktop Nav Items */}
              <div className="hidden md:flex items-center justify-center flex-1 space-x-1 lg:space-x-2">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-fast ${
                        active
                          ? "bg-gold-50 text-gold-600 border border-gold-200 shadow-subtle"
                          : "text-ink-secondary hover:text-gold-600 hover:bg-ivory-100"
                      }`}
                    >
                      <Icon className={`w-3.5 h-3.5 ${active ? "text-gold-500" : "text-espresso-400"}`} />
                      <span>{link.name}</span>
                    </Link>
                  );
                })}

                {/* Calculators Dropdown */}
                <div className="relative" onMouseLeave={() => setCalcDropdownOpen(false)}>
                  <button
                    type="button"
                    onClick={() => setCalcDropdownOpen(!calcDropdownOpen)}
                    onMouseEnter={() => setCalcDropdownOpen(true)}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all duration-fast ${
                      isActive("/price-calculator") || isActive("/old-gold-calculator")
                        ? "bg-gold-50 text-gold-600 border border-gold-200"
                        : "text-ink-secondary hover:text-gold-600 hover:bg-ivory-100"
                    }`}
                  >
                    <Calculator className="w-3.5 h-3.5 text-gold-500" />
                    <span>{t("calculators")}</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${calcDropdownOpen ? "rotate-180 text-gold-500" : "text-espresso-400"}`} />
                  </button>

                  {calcDropdownOpen && (
                    <div className="absolute left-0 mt-1 w-68 rounded-xl bg-surface border border-hairline shadow-elevated py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
                      {calcLinks.map((calc) => {
                        const CalcIcon = calc.icon;
                        const active = isActive(calc.path);
                        return (
                          <Link
                            key={calc.path}
                            to={calc.path}
                            onClick={() => setCalcDropdownOpen(false)}
                            className={`flex items-start gap-3 px-4 py-2.5 transition-colors ${
                              active
                                ? "bg-gold-50 text-gold-600"
                                : "text-ink-secondary hover:bg-ivory-100 hover:text-gold-600"
                            }`}
                          >
                            <div className="p-1.5 rounded-lg bg-gold-50 border border-gold-200 text-gold-500 mt-0.5">
                              <CalcIcon className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="text-xs font-bold text-ink">{calc.name}</div>
                              <div className="text-[11px] text-ink-muted font-normal leading-snug">{calc.description}</div>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop Right: Language Toggle + Auth */}
              <div className="hidden md:flex items-center gap-2">
                <Link
                  to="/catalog"
                  className="p-2 text-ink-muted hover:text-ink hover:bg-ivory-200 rounded-full transition-colors"
                  title="Search jewellery"
                  aria-label="Search jewellery"
                >
                  <Search className="w-4 h-4" />
                </Link>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={toggleLang}
                  leftIcon={<Globe className="w-3.5 h-3.5 text-gold-500" />}
                  className="rounded-full"
                  title={lang === "en" ? "ગુજરાતીમાં બદલો" : "Switch to English"}
                >
                  {t("language")}
                </Button>

                {isLoggedIn ? (
                  <div className="flex items-center gap-2">
                    <Badge tone="gold" size="md" icon={<User className="w-3.5 h-3.5 text-gold-500" />}>
                      <span className="max-w-[90px] truncate normal-case tracking-normal">{displayName}</span>
                    </Badge>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleLogout}
                      rightIcon={<LogOut className="w-3.5 h-3.5" />}
                      className="bg-ivory-200 hover:bg-garnet-50 text-ink-secondary hover:text-garnet-700 border-hairline"
                    >
                      {t("logout")}
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Link
                      to="/login"
                      className="px-3 py-1.5 rounded-lg text-ink-muted hover:text-ink text-xs font-semibold transition-colors"
                    >
                      {t("logIn")}
                    </Link>
                    <Link
                      to="/signup"
                      className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-gold-500 hover:bg-gold-600 text-white font-medium text-xs shadow-subtle transition-all"
                    >
                      <span>{t("signUp")}</span>
                      <LogIn className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

              {/* Mobile Controls */}
              <div className="flex md:hidden items-center gap-1">
                <button
                  type="button"
                  onClick={toggleLang}
                  className="p-2 rounded-lg text-stone-600 hover:bg-stone-100 text-xs font-bold"
                  title={lang === "en" ? "ગુજરાતીમાં બદલો" : "Switch to English"}
                >
                  <Globe className="w-5 h-5 text-[#9E7B3B]" />
                </button>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="p-2 rounded-lg text-stone-700 hover:bg-stone-100 focus:outline-none transition-colors"
                  aria-label="Toggle navigation menu"
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>

            </div>
          </div>

          {/* Mobile Drawer Overlay */}
          {mobileMenuOpen && (
            <div className="md:hidden bg-white border-b border-[#EAE2D6] px-4 pt-3 pb-6 space-y-4 shadow-xl">
              {/* Main Links */}
              <div className="space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-3 py-1">
                  {lang === "gu" ? "મેનુ" : "Navigation"}
                </div>
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active = isActive(link.path);
                  return (
                    <Link
                      key={link.path}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? "bg-[#FAF5EC] text-[#8C6827] border border-[#E8DBBE]"
                          : "text-stone-800 hover:bg-stone-50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-4 h-4 ${active ? "text-[#9E7B3B]" : "text-stone-400"}`} />
                        <span>{link.name}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Calculators */}
              <div className="pt-2 border-t border-stone-200 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-stone-400 px-3 py-1">
                  {lang === "gu" ? "કેલ્ક્યુલેટર" : "Live Calculators"}
                </div>
                {calcLinks.map((calc) => {
                  const CalcIcon = calc.icon;
                  const active = isActive(calc.path);
                  return (
                    <Link
                      key={calc.path}
                      to={calc.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                        active
                          ? "bg-[#FAF5EC] text-[#8C6827]"
                          : "text-stone-800 hover:bg-stone-50"
                      }`}
                    >
                      <CalcIcon className="w-4 h-4 text-[#9E7B3B]" />
                      <div className="flex flex-col">
                        <span>{calc.name}</span>
                        <span className="text-[11px] text-stone-500 font-normal">{calc.description}</span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Auth Actions */}
              <div className="pt-3 border-t border-stone-200">
                {isLoggedIn ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-stone-100 text-stone-800 text-xs">
                      <User className="w-4 h-4 text-[#9E7B3B]" />
                      <span>{lang === "gu" ? "લૉગ ઇન" : "Logged in as"} <strong>{displayName}</strong></span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-50 text-red-700 border border-red-200 text-sm font-medium"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t("logout")}</span>
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center px-4 py-2.5 rounded-xl bg-stone-100 text-stone-800 font-semibold text-xs border border-stone-200"
                    >
                      {t("logIn")}
                    </Link>
                    <Link
                      to="/signup"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#9E7B3B] text-white font-semibold text-xs shadow-xs"
                    >
                      <span>{t("signUp")}</span>
                      <LogIn className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>

            </div>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;
