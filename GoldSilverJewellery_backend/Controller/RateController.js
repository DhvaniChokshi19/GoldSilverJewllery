import RateRepository from "../repositories/RateRepository.js";
import asyncHandler from "../middleware/asyncHandler.js";

const TROY_OUNCE_TO_GRAMS = 31.1034768;

const DEFAULT_RATES = {
  gold24k: 10640,
  gold22k: 9750,
  gold20k: 8860,
  gold18k: 7980,
  gold14k: 6200,
  silver999: 125,
  silver925: 115,
  gold24kChange: 0.45,
  silver999Change: -0.12,
};

const build10gRates = ({ gold24k, gold22k, gold20k, silver999 }) => ({
  gold24k_10g: gold24k * 10,
  gold22k_10g: gold22k * 10,
  gold20k_10g: gold20k * 10,
  silver_10g: Math.round(silver999 * 10),
  silver_1kg: Math.round(silver999 * 1000),
});

const formatRateResponse = (rate) => {
  const rateObj = rate.toObject ? rate.toObject() : { ...rate };
  const gold20k = rateObj.gold20k || Math.round((rateObj.gold24k || DEFAULT_RATES.gold24k) * (20 / 24));
  rateObj.gold20k = gold20k;
  return {
    ...rateObj,
    rates10g: build10gRates({
      gold24k: rateObj.gold24k,
      gold22k: rateObj.gold22k,
      gold20k,
      silver999: rateObj.silver999,
    }),
  };
};

const upsertRate = async (fields) => {
  const rate = await RateRepository.getLatestRate();
  if (rate) {
    Object.assign(rate, fields, { updatedAt: Date.now() });
    return await rate.save();
  }
  return await RateRepository.create({ ...DEFAULT_RATES, ...fields });
};

/**
 * Robust live bullion rate fetcher
 * Tier 1: CoinGecko Pax Gold & Kinesis Silver (backed by physical bullion)
 * Tier 2: Currency-API (open mirror on jsdelivr for XAU / XAG in INR)
 */
export const fetchLiveBullionRatesService = async () => {
  let goldInrPerOunce = null;
  let silverInrPerOunce = null;
  let gold24kChange = 0;
  let silver999Change = 0;
  let source = "";

  // Tier 1: CoinGecko
  try {
    const cgRes = await fetch(
      "https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,tether-gold,kinesis-silver&vs_currencies=inr&include_24hr_change=true",
      { signal: AbortSignal.timeout(6000) }
    );
    if (cgRes.ok) {
      const data = await cgRes.json();
      if (data["pax-gold"]?.inr) {
        goldInrPerOunce = data["pax-gold"].inr;
        gold24kChange = +(data["pax-gold"].inr_24h_change || 0).toFixed(2);
      } else if (data["tether-gold"]?.inr) {
        goldInrPerOunce = data["tether-gold"].inr;
        gold24kChange = +(data["tether-gold"].inr_24h_change || 0).toFixed(2);
      }

      if (data["kinesis-silver"]?.inr) {
        silverInrPerOunce = data["kinesis-silver"].inr;
        silver999Change = +(data["kinesis-silver"].inr_24h_change || 0).toFixed(2);
      }
      source = "CoinGecko Bullion Index";
    }
  } catch (err) {
    console.warn("CoinGecko rate fetch failed, trying fallback:", err.message);
  }

  // Tier 2 Fallback: Currency API (XAU / XAG in INR)
  if (!goldInrPerOunce || !silverInrPerOunce) {
    try {
      const [goldRes, silverRes] = await Promise.all([
        fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json", {
          signal: AbortSignal.timeout(5000),
        }),
        fetch("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.json", {
          signal: AbortSignal.timeout(5000),
        }),
      ]);

      if (goldRes.ok && !goldInrPerOunce) {
        const gData = await goldRes.json();
        goldInrPerOunce = gData?.xau?.inr;
      }
      if (silverRes.ok && !silverInrPerOunce) {
        const sData = await silverRes.json();
        silverInrPerOunce = sData?.xag?.inr;
      }
      source = source || "Global Precious Metals Reserve";
    } catch (err) {
      console.warn("Fallback rate fetch failed:", err.message);
    }
  }

  if (!goldInrPerOunce || !silverInrPerOunce) {
    throw new Error("Unable to fetch live bullion prices from market feeds. Please check network.");
  }

  // Convert troy ounce to gram and purity breakdowns
  const gold24k = Math.round(goldInrPerOunce / TROY_OUNCE_TO_GRAMS);
  const gold22k = Math.round(gold24k * (22 / 24));
  const gold20k = Math.round(gold24k * (20 / 24)); // 20 Karat (83.33% purity)
  const gold18k = Math.round(gold24k * (18 / 24));
  const gold14k = Math.round(gold24k * (14 / 24));

  const silver999 = +(silverInrPerOunce / TROY_OUNCE_TO_GRAMS).toFixed(1);
  const silver925 = +(silver999 * 0.925).toFixed(1);

  return {
    source,
    fetchedAt: new Date().toISOString(),
    ratesPerGram: {
      gold24k,
      gold22k,
      gold20k,
      gold18k,
      gold14k,
      silver999,
      silver925,
      gold24kChange,
      silver999Change,
    },
    ratesPer10g: build10gRates({ gold24k, gold22k, gold20k, silver999 }),
  };
};

// GET /api/rates/get
export const getRates = asyncHandler(async (req, res) => {
  let rate = await RateRepository.getLatestRate();

  // If no rates exist yet, seed initial rates
  if (!rate) {
    rate = await RateRepository.create({
      ...DEFAULT_RATES,
      currency: "INR",
      source: "System Seed",
      updatedBy: "System Initializer",
    });
  }

  res.status(200).json({
    success: true,
    data: formatRateResponse(rate),
  });
});

// GET /api/rates/fetch-live (Preview live rates from API without writing to DB)
export const fetchLiveRates = asyncHandler(async (req, res) => {
  try {
    const liveData = await fetchLiveBullionRatesService();
    res.status(200).json({ success: true, data: liveData });
  } catch (error) {
    res.status(502).json({
      success: false,
      message: error.message || "Failed to fetch live rates from market feed",
    });
  }
});

// POST /api/rates/sync-live (Fetch from API and immediately persist to DB)
export const syncLiveRates = asyncHandler(async (req, res) => {
  const { ratesPerGram, source } = await fetchLiveBullionRatesService();
  const rate = await upsertRate({
    ...ratesPerGram,
    source,
    updatedBy: req.body?.updatedBy || "Live API Auto-Sync",
  });

  res.status(200).json({
    success: true,
    message: `Bullion rates synchronized with live market feed (${source})`,
    data: formatRateResponse(rate),
  });
});

// POST /api/rates/update (Supports both per-10g custom prices and per-gram prices)
export const updateRates = asyncHandler(async (req, res) => {
  let {
    gold24k_10g,
    gold22k_10g,
    gold20k_10g,
    silver_10g,
    gold24k,
    gold22k,
    gold20k,
    gold18k,
    gold14k,
    silver999,
    silver925,
    gold24kChange,
    silver999Change,
    updatedBy,
    source,
  } = req.body;

  // Convert 10g inputs to per-gram and derive missing karat ratios from 24K
  if (gold24k_10g > 0) gold24k = Math.round(Number(gold24k_10g) / 10);
  if (gold22k_10g > 0) gold22k = Math.round(Number(gold22k_10g) / 10);
  else if (gold24k && gold22k === undefined) gold22k = Math.round(gold24k * (22 / 24));

  if (gold20k_10g > 0) gold20k = Math.round(Number(gold20k_10g) / 10);
  else if (gold24k && gold20k === undefined) gold20k = Math.round(gold24k * (20 / 24));

  if (silver_10g > 0) silver999 = +(Number(silver_10g) / 10).toFixed(1);

  if (gold24k && !gold18k) gold18k = Math.round(gold24k * (18 / 24));
  if (gold24k && !gold14k) gold14k = Math.round(gold24k * (14 / 24));
  if (silver999 && silver925 === undefined) silver925 = +(silver999 * 0.925).toFixed(1);

  const candidateFields = {
    gold24k,
    gold22k,
    gold20k,
    gold18k,
    gold14k,
    silver999,
    silver925,
    gold24kChange,
    silver999Change,
    source: source || "Custom Admin Price (Per 10g)",
    updatedBy: updatedBy || "Admin",
  };

  // Strip undefined keys so existing rate values remain untouched
  const updateFields = Object.fromEntries(
    Object.entries(candidateFields).filter(([, v]) => v !== undefined)
  );

  const rate = await upsertRate(updateFields);

  res.status(200).json({
    success: true,
    message: "Bullion rates updated successfully",
    data: formatRateResponse(rate),
  });
});
