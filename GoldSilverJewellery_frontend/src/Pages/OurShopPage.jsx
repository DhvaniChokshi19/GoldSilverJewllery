import React, { useState, useMemo } from "react";
import {
  MapPin,
  Clock,
  Phone,
  Calendar,
  Sparkles,
  Navigation,
  CheckCircle2,
  ExternalLink,
  Car,
  Gem,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  MessageCircle,
} from "lucide-react";
import { SITE_CONFIG, getWhatsAppDirectUrl } from "../config/siteConfig";
import { useTranslation } from "../context/useTranslation";
import { Badge, Button, Card, Dialog, Input, Select, SectionHeader } from "../Components/ui";
import showroomInterior from "../assets/showroom_interior.png";
import showroomVipLounge from "../assets/showroom_vip_lounge.png";

const GALLERY_PHOTOS = [
  {
    url: showroomInterior,
    title: "Main Showroom Floor",
    subtitle: "BIS 916 Gold & Pure 999 Silver Display Counter",
  },
  {
    url: showroomVipLounge,
    title: "VIP Bridal Consultation Suite",
    subtitle: "Private Bridal Trousseau & High-Value Jewellery Viewing",
  },
];

const AMENITIES = [
  {
    icon: Gem,
    title: "Complimentary Karatmeter Purity Test",
    desc: "Free non-destructive Karatmeter XRF laser purity testing for your gold and silver ornaments.",
  },
  {
    icon: RefreshCw,
    title: "Easy Exchange & Selling of Old Jewellery",
    desc: "Transparent exchange and resale for jewellery purchased from our shop with full melt valuation.",
  },
  {
    icon: Sparkles,
    title: "Gold Polish, Silver Polish & Rhodium Plating",
    desc: "Professional gold polish, silver polish, and premium rhodium plating services to restore your jewellery shine.",
  },
];

const FAQS = [
  {
    q: "What are the showroom opening hours?",
    a: "Our showroom is open Monday through Sunday from 10:00 AM to 7:30 PM. Please note that Tuesdays are our weekly holiday.",
  },
  {
    q: "Are all jewellery items BIS Hallmarked?",
    a: "Yes! Every single gold item is laser-certified with BIS 916 (22K) / 20K / 24K Hallmarking and unique 6-digit HUID number. Silver items are certified 999 pure fine grade.",
  },
  {
    q: "Can I test the purity of my gold at the showroom?",
    a: "Absolutely. We provide complimentary, instant Karatmeter XRF laser purity analysis right in front of you.",
  },
  {
    q: "What payment options are accepted?",
    a: "We accept Cash, UPI (Google Pay, PhonePe, Paytm), Debit Cards, Credit Cards, Net Banking, and Direct Gold Trade-In valuation credits.",
  },
];

const OurShopPage = () => {
  const { t } = useTranslation();

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    time: "12:00 PM",
    purpose: "Bridal Jewellery Shopping",
    notes: ""
  });

  const [formSubmitted, setFormSubmitted] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [selectedGalleryImg, setSelectedGalleryImg] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  // Real-Time Business Hours Status Check
  const isShopOpen = useMemo(() => {
    const now = new Date();
    const day = now.getDay(); // 0 = Sun, 1 = Mon, 2 = Tue...
    const currentHour = now.getHours() + now.getMinutes() / 60;

    if (day === 2) {
      return false; // Tuesday is Weekly Holiday
    }
    return currentHour >= 10 && currentHour < 19.5;
  }, []);

  const statusText = useMemo(() => {
    const now = new Date();
    const day = now.getDay();
    const currentHour = now.getHours() + now.getMinutes() / 60;

    if (isShopOpen) {
      return `${t("openNow")} • Closes today at 7:30 PM`;
    }
    if (day === 2) {
      return `${t("closedNow")} • Tuesday Weekly Holiday`;
    }
    if (currentHour < 10) {
      return `${t("closedNow")} • Opens today at 10:00 AM`;
    }
    if (day === 1 && currentHour >= 19.5) {
      return `${t("closedNow")} • Opens Wednesday at 10:00 AM (Tuesday Holiday)`;
    }
    return `${t("closedNow")} • Opens tomorrow at 10:00 AM`;
  }, [isShopOpen, t]);

  // Copy Address Handler
  const handleCopyAddress = () => {
    const fullAddr = `${SITE_CONFIG.storeName}, ${SITE_CONFIG.address}, ${SITE_CONFIG.cityState}`;
    navigator.clipboard.writeText(fullAddr);
    setCopiedAddress(true);
    setTimeout(() => setCopiedAddress(false), 3000);
  };

  // Appointment Form Submit
  const handleSubmitAppointment = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.date) {
      alert("Please fill in your name, phone number, and preferred date.");
      return;
    }

    setFormSubmitted(true);

    const waText = `*Shop Appointment Request* ✨\n\n` +
      `*Name:* ${formData.name}\n` +
      `*Phone:* ${formData.phone}\n` +
      `*Date:* ${formData.date}\n` +
      `*Time Slot:* ${formData.time}\n` +
      `*Purpose:* ${formData.purpose}\n` +
      (formData.notes ? `*Notes:* ${formData.notes}\n` : "") +
      `\nPlease confirm slot availability!`;

    const waUrl = getWhatsAppDirectUrl(waText);
    
    setTimeout(() => {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-ivory-canvas text-ink pb-20">
      
      {/* 1. HERO BANNER */}
      <section className="bg-surface border-b border-hairline py-14 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto text-center space-y-4">
          
          {/* Top Pill Badges */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-2">
            <Badge tone="gold" size="md" icon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />}>
              {t("shopBadge")}
            </Badge>

            {/* Live Open/Closed Status Pill */}
            <Badge tone={isShopOpen ? "hallmark" : "garnet"} size="md" dot>
              {statusText}
            </Badge>
          </div>

          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-ink tracking-tight">
            {SITE_CONFIG.storeName}
          </h1>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-ink-secondary font-normal leading-relaxed">
            {t("shopSubtitle")}
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
            <a
              href={SITE_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gold-500 hover:bg-gold-600 text-white font-semibold text-xs shadow-subtle transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>{t("getDirections")}</span>
            </a>

            <a
              href={getWhatsAppDirectUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold text-xs shadow-subtle transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp Showroom Desk</span>
            </a>
          </div>
        </div>
      </section>

      {/* 2. SHOWROOM ESSENTIAL DETAILS CARDS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Card 1: Address */}
          <Card className="p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-500 mb-3">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-base font-heading font-bold text-ink mb-2">{t("showroomLocation")}</h3>
              <p className="text-xs text-ink-secondary font-medium leading-relaxed">{SITE_CONFIG.address}</p>
              <p className="text-xs text-ink-muted mt-0.5">{SITE_CONFIG.cityState}</p>
              <div className="mt-3 text-xs text-ink-secondary bg-ivory-100 p-2.5 rounded-lg border border-hairline">
                📍 <strong>Landmark:</strong> {SITE_CONFIG.landmark}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyAddress}
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-ink-gold hover:text-gold-700 font-semibold transition-colors cursor-pointer"
            >
              {copiedAddress ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedAddress ? "Address Copied!" : "Copy Full Address"}</span>
            </button>
          </Card>

          {/* Card 2: Hours */}
          <Card className="p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-500 mb-3">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-heading font-bold text-ink mb-2">{t("workingHoursTitle")}</h3>
              <div className="space-y-2 text-xs">
                {SITE_CONFIG.workingHours.map((wh, idx) => (
                  <div key={idx} className="flex justify-between items-center border-b border-hairline pb-1.5">
                    <span className="text-ink-muted font-medium">{wh.days}</span>
                    <span className="text-ink font-semibold">{wh.hours}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="mt-4 text-[11px] text-ink-muted italic">
              * Open 6 days a week. Tuesday weekly holiday.
            </p>
          </Card>

          {/* Card 3: Contact */}
          <Card className="p-6 flex flex-col justify-between">
            <div>
              <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-500 mb-3">
                <Phone className="w-5 h-5" />
              </div>
              <h3 className="text-base font-heading font-bold text-ink mb-2">{t("contactNumbers")}</h3>
              <div className="space-y-2 text-xs text-ink-secondary">
                <div>
                  <span className="text-espresso-400 block text-[11px]">Primary Contact Person:</span>
                  <span className="font-semibold text-ink">Kaushal Chokshi</span>
                </div>
                <div>
                  <span className="text-espresso-400 block text-[11px]">Direct WhatsApp / Call:</span>
                  <a href={`tel:${SITE_CONFIG.whatsappNumber}`} className="font-bold text-ink-gold hover:underline text-sm">
                    {SITE_CONFIG.whatsappNumber}
                  </a>
                </div>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>100% BIS Hallmarked Guarantee</span>
            </div>
          </Card>

        </div>
      </section>

      {/* 3. GOOGLE MAPS EMBED */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Card className="overflow-hidden">
          
          <div className="bg-ivory-100 px-6 py-4 border-b border-hairline flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-surface border border-hairline text-gold-500">
                <Navigation className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-ink">Live Showroom Location</h3>
                <p className="text-xs text-ink-muted">Chokshi Bajar, opposite Kumbharvada ni gali, Padra, Gujarat</p>
              </div>
            </div>

            <a
              href={SITE_CONFIG.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gold-50 hover:bg-gold-100 text-ink-gold border border-gold-200 text-xs font-bold transition-colors"
            >
              <span>Open in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="w-full h-80 sm:h-96 relative bg-ivory-200">
            <iframe
              title="GSJ Luxury Showroom Google Maps Location"
              src={SITE_CONFIG.googleMapsEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen=""
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-full"
            />
          </div>

          <div className="p-4 bg-surface border-t border-hairline text-xs text-ink-secondary flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-gold-500 shrink-0" />
              <span>Customer parking available at main bazaar entrance.</span>
            </div>
            <div className="text-ink-muted">
              Bus stop within 300 meters.
            </div>
          </div>
        </Card>
      </section>

      {/* 4. SHOWROOM GALLERY */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <SectionHeader
          eyebrow={t("virtualTour")}
          title="Inside GSJ Showroom"
          description={t("virtualTourDesc")}
          className="mb-8"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {GALLERY_PHOTOS.map((photo, idx) => (
            <Card
              key={idx}
              variant="interactive"
              onClick={() => setSelectedGalleryImg(photo)}
              className="group cursor-pointer"
            >
              <img
                src={photo.url}
                alt={photo.title}
                className="w-full h-64 sm:h-80 object-cover group-hover:scale-102 transition-transform duration-500"
              />
              <div className="p-4 bg-surface border-t border-hairline">
                <h4 className="font-heading font-bold text-base text-ink">{photo.title}</h4>
                <p className="text-xs text-ink-muted mt-0.5">{photo.subtitle}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Lightbox Dialog */}
      <Dialog
        open={Boolean(selectedGalleryImg)}
        onClose={() => setSelectedGalleryImg(null)}
        ariaLabel={selectedGalleryImg?.title || "Showroom gallery preview"}
        size="xl"
        contentClassName="p-3"
        className="max-w-3xl"
      >
        {selectedGalleryImg && (
          <div>
            <img
              src={selectedGalleryImg.url}
              alt={selectedGalleryImg.title}
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />
            <div className="p-4 text-center">
              <h4 className="font-heading font-bold text-base text-ink">{selectedGalleryImg.title}</h4>
              <p className="text-xs text-ink-muted">{selectedGalleryImg.subtitle}</p>
            </div>
          </div>
        )}
      </Dialog>

      {/* 5. SHOWROOM AMENITIES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SectionHeader
          title={t("amenitiesTitle")}
          description="Designed for an authentic, transparent, and seamless shopping experience."
          className="mb-8"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {AMENITIES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Card key={index} className="p-6">
                <div className="w-10 h-10 rounded-xl bg-gold-50 border border-gold-200 flex items-center justify-center text-gold-500 mb-3">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-heading font-bold text-base text-ink mb-1">{item.title}</h3>
                <p className="text-xs text-ink-secondary leading-relaxed">{item.desc}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* 6. VIP APPOINTMENT FORM */}
      <section id="appointment" className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Card variant="elevated" className="p-6 sm:p-8">
          
          <SectionHeader
            eyebrow="VIP Reservation"
            title={t("bookAppointment")}
            description={t("appointmentDesc")}
            className="mb-6"
          />

          {formSubmitted ? (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-6 text-center space-y-3">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
              <h3 className="text-lg font-heading font-bold text-emerald-900">Appointment Request Received!</h3>
              <p className="text-xs text-emerald-800 max-w-md mx-auto">
                {t("appointmentSuccessMsg")}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFormSubmitted(false)}
                className="mt-2 border-emerald-300 text-emerald-800 hover:bg-emerald-50"
              >
                Submit Another Request
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmitAppointment} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label={t("fullNameLabel")}
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Patel"
                />
                <Input
                  label={t("phoneLabel")}
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98255 67478"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Input
                  label={t("visitDateLabel")}
                  type="date"
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                />
                <Select
                  label={t("visitTimeLabel")}
                  value={formData.time}
                  onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                >
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="12:00 PM">12:00 PM</option>
                  <option value="02:30 PM">02:30 PM</option>
                  <option value="04:30 PM">04:30 PM</option>
                  <option value="06:30 PM">06:30 PM</option>
                </Select>
                <Select
                  label={t("purposeLabel")}
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                >
                  <option value="Bridal Jewellery Shopping">{t("purposeOption1")}</option>
                  <option value="Old Gold Exchange">{t("purposeOption2")}</option>
                  <option value="Custom Design Consultation">{t("purposeOption3")}</option>
                  <option value="Silver Articles & Coins">{t("purposeOption4")}</option>
                  <option value="General Showroom Visit">{t("purposeOption5")}</option>
                </Select>
              </div>

              <div>
                <label htmlFor="shop-notes" className="block text-xs font-bold text-ink-secondary uppercase tracking-wider mb-1.5">
                  {t("notesLabel")}
                </label>
                <textarea
                  id="shop-notes"
                  rows="2"
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Mention specific ornaments, weight requirements, or custom reference..."
                  className="w-full bg-ivory-100 border border-hairline focus:border-gold-500 rounded-xl px-4 py-2 text-xs text-ink placeholder:text-espresso-400 focus:outline-none resize-none"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                leftIcon={<Calendar className="w-4 h-4" />}
                className="w-full"
              >
                {t("submitAppointmentBtn")}
              </Button>
            </form>
          )}
        </Card>
      </section>

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SectionHeader
          title={t("faqTitle")}
          description="Everything you need to know before visiting our Padra showroom."
          className="mb-6"
        />

        <div className="space-y-3">
          {FAQS.map((faq, index) => {
            const isOpen = openFaq === index;
            return (
              <Card key={index}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? null : index)}
                  className="w-full p-4 text-left flex justify-between items-center gap-4 font-semibold text-xs text-ink hover:text-ink-gold cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-gold-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-espresso-400 shrink-0" />
                  )}
                </button>

                {isOpen && (
                  <div className="px-4 pb-4 text-xs text-ink-secondary leading-relaxed border-t border-hairline pt-3">
                    {faq.a}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>

    </div>
  );
};

export default OurShopPage;
