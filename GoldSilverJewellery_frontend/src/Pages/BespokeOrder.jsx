import React, { useState } from "react";
import { Sparkles, Send } from "lucide-react";
import { getWhatsAppInquiryUrl } from "../config/siteConfig";
import { Badge, Button, Card, Input } from "../Components/ui";

const BespokeOrder = () => {
  const [metal, setMetal] = useState("22K Gold (Daagina)");
  const [weight, setWeight] = useState(15);
  const [budget, setBudget] = useState(100000);
  const [designDescription, setDesignDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const handleBespokeSubmit = (e) => {
    e.preventDefault();
    const url = getWhatsAppInquiryUrl({
      productName: "Bespoke Custom Jewellery Request",
      metalPurity: metal,
      weight: `${weight} g`,
      estimatedPrice: budget,
      customMessage: `Bespoke Order Details:
- Customer Name: ${customerName || "Valued Client"}
- Phone: ${customerPhone || "N/A"}
- Metal Preference: ${metal}
- Target Weight: ~${weight} grams
- Target Budget: ₹${Number(budget).toLocaleString("en-IN")}
- Custom Description: ${designDescription || "Custom design consultation requested"}
${imageUrl ? `- Reference Design Image: ${imageUrl}` : ""}`
    });
    window.open(url, "_blank");
  };

  return (
    <div className="min-h-screen bg-ivory-canvas text-ink py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Banner Header */}
        <div className="text-center space-y-3 mb-10">
          <Badge tone="gold" size="lg" icon={<Sparkles className="w-3.5 h-3.5 text-gold-500" />}>
            Artisan Craftsmanship
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-heading font-bold text-ink">
            Bespoke Custom Jewellery Orders
          </h1>
          <p className="text-xs sm:text-sm text-ink-secondary max-w-xl mx-auto leading-relaxed">
            Bring your dream jewellery to life. Share your inspiration image or describe your vision, and our master goldsmiths in Padra will craft it in 24K Pure Biscuit Gold, 22K Gold (Daagina), 20K Gold, or 999 Silver.
          </p>
        </div>

        {/* Form Container */}
        <Card variant="elevated" className="p-6 sm:p-10 relative">
          
          <form onSubmit={handleBespokeSubmit} className="space-y-6">
            
            {/* Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Your Full Name"
                type="text"
                required
                placeholder="e.g. Rajesh Kumar"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
              />
              <Input
                label="Contact Phone / WhatsApp"
                type="tel"
                required
                placeholder="e.g. +91 98255 67478"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
              />
            </div>

            {/* Metal & Purity Selection */}
            <div>
              <label className="block text-xs font-bold text-ink-secondary uppercase tracking-wide mb-2">
                Preferred Metal & Purity
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  "24K Gold (Pure Biscuit Gold)",
                  "22K Gold (Daagina)",
                  "20K Gold",
                  "999 Silver"
                ].map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setMetal(option)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                      metal === option
                        ? "bg-gold-50 border-hairline-gold text-ink-gold shadow-subtle"
                        : "bg-ivory-100 border-hairline text-ink-muted hover:border-hairline-hover"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* Weight and Budget Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 bg-ivory-100 p-5 rounded-luxury border border-hairline tabular-nums-luxury">
              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-2">
                  <label htmlFor="bespoke-weight" className="text-ink-secondary">Target Weight</label>
                  <span className="font-heading text-ink text-sm font-bold">{weight} Grams</span>
                </div>
                <input
                  id="bespoke-weight"
                  type="range"
                  min="1"
                  max="200"
                  value={weight}
                  onChange={(e) => setWeight(parseInt(e.target.value))}
                  className="w-full h-2 bg-ivory-300 rounded-lg appearance-none cursor-pointer accent-gold-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center text-xs font-bold mb-2">
                  <label htmlFor="bespoke-budget" className="text-ink-secondary">Approx Budget (INR)</label>
                  <span className="font-heading text-ink-gold text-sm font-bold">₹{Number(budget).toLocaleString("en-IN")}</span>
                </div>
                <input
                  id="bespoke-budget"
                  type="range"
                  min="10000"
                  max="1000000"
                  step="10000"
                  value={budget}
                  onChange={(e) => setBudget(parseInt(e.target.value))}
                  className="w-full h-2 bg-ivory-300 rounded-lg appearance-none cursor-pointer accent-gold-500"
                />
              </div>
            </div>

            {/* Inspiration Image Link */}
            <div>
              <Input
                label="Inspiration / Design Reference Image URL (Optional)"
                type="url"
                placeholder="https://example.com/jewellery-design.jpg"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
              />
              {imageUrl && (
                <div className="mt-3 relative w-28 h-28 rounded-xl overflow-hidden border border-hairline bg-ivory-100">
                  <img src={imageUrl} alt="Design preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {/* Custom Notes */}
            <div>
              <label htmlFor="bespoke-notes" className="block text-xs font-bold text-ink-secondary uppercase tracking-wide mb-1.5">
                Detailed Custom Requirements
              </label>
              <textarea
                id="bespoke-notes"
                rows="3"
                required
                placeholder="Describe your design vision: e.g. Antique Peacock Bridal Necklace with Kundan work and adjustable dori..."
                value={designDescription}
                onChange={(e) => setDesignDescription(e.target.value)}
                className="w-full bg-ivory-100 border border-hairline rounded-xl p-3.5 text-xs sm:text-sm text-ink placeholder:text-espresso-400 focus:outline-none focus:border-gold-500"
              ></textarea>
            </div>

            {/* Submit Action */}
            <Button
              type="submit"
              variant="whatsapp"
              size="lg"
              leftIcon={<Send className="w-4 h-4" />}
              className="w-full"
            >
              Submit Custom Order Request on WhatsApp
            </Button>

          </form>

        </Card>

      </div>
    </div>
  );
};

export default BespokeOrder;
