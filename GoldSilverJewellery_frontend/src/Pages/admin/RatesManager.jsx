import { useState, useEffect, useCallback } from "react";
import axiosInstance from "../../api/axios";
import { INPUT_CLS } from "./adminConstants";
import { Label, Spinner } from "./AdminPrimitives";

const DEFAULT_10G_FORM = {
  gold24k_10g: 106400,
  gold22k_10g: 97500,
  gold20k_10g: 88600,
  silver_10g: 1250,
  gold24kChange: 0.45,
  silver999Change: -0.12,
};

const DEFAULT_GRAM_FORM = {
  gold24k: 10640,
  gold22k: 9750,
  gold20k: 8860,
  gold18k: 7980,
  gold14k: 6200,
  silver999: 125,
  silver925: 116,
  gold24kChange: 0.45,
  silver999Change: -0.12,
};

export function Rates10gModal({ isOpen, onClose, showToast, onRatesSaved }) {
  const [loading, setLoading] = useState(false);
  const [fetchingLive, setFetchingLive] = useState(false);
  const [autoCalculateKarat, setAutoCalculateKarat] = useState(true);
  const [liveInfo, setLiveInfo] = useState(null);
  const [form10g, setForm10g] = useState(DEFAULT_10G_FORM);

  useEffect(() => {
    if (!isOpen) return;
    let isMounted = true;
    const loadInitial = async () => {
      try {
        const { data } = await axiosInstance.get("/api/rates/get");
        if (!isMounted || !data?.success || !data.data) return;
        const r = data.data;
        const gold24k = r.gold24k || DEFAULT_GRAM_FORM.gold24k;
        const gold20k = r.gold20k || Math.round((gold24k * 20) / 24);
        setForm10g({
          gold24k_10g: r.rates10g?.gold24k_10g || gold24k * 10,
          gold22k_10g: r.rates10g?.gold22k_10g || r.gold22k * 10,
          gold20k_10g: r.rates10g?.gold20k_10g || gold20k * 10,
          silver_10g: r.rates10g?.silver_10g || Math.round((r.silver999 || 125) * 10),
          gold24kChange: r.gold24kChange || 0,
          silver999Change: r.silver999Change || 0,
        });
        if (r.source) setLiveInfo(`Current Active Source: ${r.source}`);
      } catch {
        // Keep defaults
      }
    };
    loadInitial();
    return () => {
      isMounted = false;
    };
  }, [isOpen]);

  const handle24kChange = (e) => {
    const val = parseFloat(e.target.value) || 0;
    if (autoCalculateKarat) {
      setForm10g((prev) => ({
        ...prev,
        gold24k_10g: val,
        gold22k_10g: Math.round(val * (22 / 24)),
        gold20k_10g: Math.round(val * (20 / 24)),
      }));
    } else {
      setForm10g((prev) => ({ ...prev, gold24k_10g: val }));
    }
  };

  const handleFetchLiveApi = async () => {
    setFetchingLive(true);
    try {
      const { data } = await axiosInstance.get("/api/rates/fetch-live");
      if (data?.success && data.data) {
        const { ratesPer10g, ratesPerGram, source, fetchedAt } = data.data;
        setForm10g((prev) => ({
          ...prev,
          gold24k_10g: ratesPer10g.gold24k_10g,
          gold22k_10g: ratesPer10g.gold22k_10g,
          gold20k_10g: ratesPer10g.gold20k_10g,
          silver_10g: ratesPer10g.silver_10g,
          gold24kChange: ratesPerGram.gold24kChange ?? prev.gold24kChange,
          silver999Change: ratesPerGram.silver999Change ?? prev.silver999Change,
        }));
        const timeStr = new Date(fetchedAt).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        });
        setLiveInfo(`Live Market Feed: ${source} (Fetched at ${timeStr})`);
        showToast(`Market rates fetched successfully from ${source}!`);
      } else {
        showToast("Could not retrieve live rates from API", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to fetch live market rates", "error");
    } finally {
      setFetchingLive(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await axiosInstance.post("/api/rates/update", {
        ...form10g,
        source: liveInfo || "Custom Admin Price (Per 10g)",
        updatedBy: "Admin Dialog",
      });

      if (data?.success) {
        showToast("Bullion rates for 24K, 22K, 20K & Silver saved successfully!");
        onRatesSaved?.();
        onClose();
      } else {
        showToast(data?.message || "Failed to save bullion rates", "error");
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Error saving custom rates", "error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const gold10gInputs = [
    {
      key: "gold24k_10g",
      label: "Gold 24K (Pure Biscuit Gold) *",
      placeholder: "e.g. 106400",
      onChange: handle24kChange,
    },
    {
      key: "gold22k_10g",
      label: "Gold 22K (Daagina) *",
      placeholder: "e.g. 97500",
      onChange: (e) =>
        setForm10g((prev) => ({ ...prev, gold22k_10g: parseFloat(e.target.value) || 0 })),
    },
    {
      key: "gold20k_10g",
      label: "Gold 20K *",
      placeholder: "e.g. 88600",
      onChange: (e) =>
        setForm10g((prev) => ({ ...prev, gold20k_10g: parseFloat(e.target.value) || 0 })),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-[#dfc9a0] shadow-2xl max-w-2xl w-full p-6 sm:p-7 relative max-h-[92vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-2 rounded-full bg-stone-100 hover:bg-stone-200 transition"
          aria-label="Close dialog"
        >
          ✕
        </button>

        <div className="flex items-center gap-2 mb-1">
          <span className="text-2xl">⚖️</span>
          <h2 className="text-xl sm:text-2xl font-bold text-[#1c1917]">
            Set Daily Bullion Rates (Per 10 Grams)
          </h2>
        </div>
        <p className="text-xs text-[#854d0e] mb-5">
          Customise showroom daily benchmark rates for Padra. Set custom prices or fetch legit live market rates with one click.
        </p>

        <div className="bg-[#fcf8f2] border border-[#dfc9a0] rounded-2xl p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-[#6b4a1f] flex items-center gap-1.5">
              <span>⚡ Live Market Feed</span>
              {liveInfo && (
                <span className="bg-emerald-100 text-emerald-800 text-[10px] px-2 py-0.5 rounded-full font-semibold">
                  Active
                </span>
              )}
            </div>
            <p className="text-[11px] text-stone-600 mt-0.5">
              {liveInfo || "Fetch legitimate spot bullion rates directly from CoinGecko / Market Index."}
            </p>
          </div>
          <button
            type="button"
            onClick={handleFetchLiveApi}
            disabled={fetchingLive}
            className="shrink-0 flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-[#854d0e] hover:bg-[#6b3e0b] text-white text-xs font-bold shadow-xs hover:shadow transition disabled:opacity-50"
          >
            {fetchingLive ? (
              <>
                <span className="inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Fetching Market...</span>
              </>
            ) : (
              <>
                <span>⚡</span>
                <span>Fetch Live API Rates</span>
              </>
            )}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center justify-between bg-[#faf7f2] p-3 rounded-xl border border-[#e8dfcf]">
            <div className="text-xs">
              <span className="font-bold text-stone-800">
                Auto-derive 22K (Daagina) & 20K from 24K Pure Biscuit Gold
              </span>
              <p className="text-[11px] text-stone-500">
                Calculates standard hallmarked ratios (91.67% and 83.33%). Uncheck to type custom prices manually.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer ml-3">
              <input
                type="checkbox"
                checked={autoCalculateKarat}
                onChange={(e) => setAutoCalculateKarat(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-10 h-5 bg-stone-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#854d0e]" />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {gold10gInputs.map((item) => (
              <div key={item.key} className="bg-[#faf5eb] p-4 rounded-xl border border-[#dfc9a0]">
                <div className="flex justify-between items-baseline mb-1">
                  <label className="text-xs font-bold text-[#6b4a1f]">{item.label}</label>
                  <span className="text-[10px] font-semibold text-[#854d0e] bg-white px-2 py-0.5 rounded-full border border-[#e6dccb]">
                    Per 10g
                  </span>
                </div>
                <div className="relative mt-1">
                  <span className="absolute left-3 top-2.5 text-stone-500 font-bold text-sm">₹</span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form10g[item.key]}
                    onChange={item.onChange}
                    className="w-full pl-8 pr-3 py-2 text-base font-bold text-stone-900 bg-white border border-[#dfc9a0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#854d0e]"
                    placeholder={item.placeholder}
                  />
                </div>
                <div className="text-[11px] text-stone-500 mt-1.5 flex justify-between">
                  <span>Equivalent per gram:</span>
                  <span className="font-semibold text-stone-800">
                    ₹{Math.round(form10g[item.key] / 10).toLocaleString("en-IN")}/g
                  </span>
                </div>
              </div>
            ))}

            <div className="bg-[#f1f4f8] p-4 rounded-xl border border-[#cbd5e1]">
              <div className="flex justify-between items-baseline mb-1">
                <label className="text-xs font-bold text-slate-800">999 Silver *</label>
                <span className="text-[10px] font-semibold text-slate-700 bg-white px-2 py-0.5 rounded-full border border-slate-300">
                  Per 10g
                </span>
              </div>
              <div className="relative mt-1">
                <span className="absolute left-3 top-2.5 text-stone-500 font-bold text-sm">₹</span>
                <input
                  type="number"
                  required
                  min="1"
                  value={form10g.silver_10g}
                  onChange={(e) =>
                    setForm10g((prev) => ({
                      ...prev,
                      silver_10g: parseFloat(e.target.value) || 0,
                    }))
                  }
                  className="w-full pl-8 pr-3 py-2 text-base font-bold text-stone-900 bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-600"
                  placeholder="e.g. 1250"
                />
              </div>
              <div className="text-[11px] text-stone-500 mt-1.5 flex justify-between">
                <span>Rate per gram & kg:</span>
                <span className="font-semibold text-slate-800">
                  ₹{(form10g.silver_10g / 10).toFixed(1)}/g • ₹
                  {(form10g.silver_10g * 100).toLocaleString("en-IN")}/kg
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Gold 24K 24h Change %
              </label>
              <input
                type="number"
                step="0.01"
                value={form10g.gold24kChange}
                onChange={(e) =>
                  setForm10g((prev) => ({
                    ...prev,
                    gold24kChange: parseFloat(e.target.value) || 0,
                  }))
                }
                className="w-full px-3 py-1.5 text-xs text-stone-800 bg-white border border-[#dfc9a0] rounded-lg"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-stone-600 mb-1">
                Silver 24h Change %
              </label>
              <input
                type="number"
                step="0.01"
                value={form10g.silver999Change}
                onChange={(e) =>
                  setForm10g((prev) => ({
                    ...prev,
                    silver999Change: parseFloat(e.target.value) || 0,
                  }))
                }
                className="w-full px-3 py-1.5 text-xs text-stone-800 bg-white border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#dfc9a0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2.5 rounded-xl text-xs font-bold text-white shadow-md hover:shadow-lg transition disabled:opacity-50"
              style={{ background: "#854d0e" }}
            >
              {loading ? "Publishing Rates..." : "Save & Publish Bullion Rates"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RatesPanel({ showToast, onOpen10gModal }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [fetchingLive, setFetchingLive] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [form, setForm] = useState(DEFAULT_GRAM_FORM);

  const loadRates = useCallback(async () => {
    try {
      const { data } = await axiosInstance.get("/api/rates/get");
      if (data.success && data.data) {
        const d = data.data;
        const g24 = d.gold24k || DEFAULT_GRAM_FORM.gold24k;
        setForm({
          gold24k: g24,
          gold22k: d.gold22k || Math.round((g24 * 22) / 24),
          gold20k: d.gold20k || Math.round((g24 * 20) / 24),
          gold18k: d.gold18k || Math.round((g24 * 18) / 24),
          gold14k: d.gold14k || Math.round((g24 * 14) / 24),
          silver999: d.silver999 || 125,
          silver925: d.silver925 || 116,
          gold24kChange: d.gold24kChange || 0,
          silver999Change: d.silver999Change || 0,
        });
        setSourceName(d.source || "Database Benchmark");
      }
    } catch {
      showToast("Using default rate parameters", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadRates();
  }, [loadRates]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: parseFloat(value) || 0 }));
  };

  const handleFetchLive = async () => {
    setFetchingLive(true);
    try {
      const { data } = await axiosInstance.get("/api/rates/fetch-live");
      if (data.success && data.data) {
        const { ratesPerGram, source } = data.data;
        setForm({
          gold24k: ratesPerGram.gold24k,
          gold22k: ratesPerGram.gold22k,
          gold20k: ratesPerGram.gold20k,
          gold18k: ratesPerGram.gold18k,
          gold14k: ratesPerGram.gold14k,
          silver999: ratesPerGram.silver999,
          silver925: ratesPerGram.silver925,
          gold24kChange: ratesPerGram.gold24kChange,
          silver999Change: ratesPerGram.silver999Change,
        });
        setSourceName(source);
        showToast(`Fetched live bullion rates from ${source}! Click Save to publish.`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || "Failed to fetch live rates", "error");
    } finally {
      setFetchingLive(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const g24 = form.gold24k;
      const s999 = form.silver999;
      const { data } = await axiosInstance.post("/api/rates/update", {
        ...form,
        gold18k: Math.round((g24 * 18) / 24),
        gold14k: Math.round((g24 * 14) / 24),
        silver925: +(s999 * 0.925).toFixed(1),
        source: sourceName || "Admin Manual Input",
      });
      if (data.success) {
        showToast("Live bullion rates updated successfully!");
      } else {
        showToast(data.message || "Failed to update rates", "error");
      }
    } catch {
      showToast("Error saving rate updates", "error");
    } finally {
      setSaving(false);
    }
  };

  const goldFields = [
    { name: "gold24k", label: "24K Gold (Pure Biscuit Gold) *" },
    { name: "gold22k", label: "22K Gold (Daagina) *" },
    { name: "gold20k", label: "20K Gold *" },
  ];

  return (
    <div className="bg-white rounded-2xl shadow-md border border-[#f0e6d3] p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#f0e6d3] gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-semibold text-[#1c1917]">Daily Bullion Rates Control</h2>
            {sourceName && (
              <span className="text-[10px] bg-[#f5ead2] text-[#854d0e] px-2.5 py-0.5 rounded-full font-bold">
                {sourceName}
              </span>
            )}
          </div>
          <p className="text-xs text-[#854d0e] mt-1">
            Update base prices per gram & per 10g. All website calculators and catalog pricing recalculate instantly.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onOpen10gModal}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#854d0e] text-white hover:bg-[#6b3e0b] shadow-xs transition"
          >
            ⚖️ Edit Per 10g Dialog
          </button>
          <button
            type="button"
            onClick={handleFetchLive}
            disabled={fetchingLive}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#f5ead2] text-[#6b4a1f] border border-[#dfc9a0] hover:bg-[#ebd9b8] transition disabled:opacity-50"
          >
            {fetchingLive ? "⚡ Fetching..." : "⚡ Live API Fetch"}
          </button>
          <button
            type="button"
            onClick={loadRates}
            className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#faf7f2] text-[#1c1917] border border-[#e6dccb] hover:bg-[#f0e6d3] transition"
          >
            🔄 Reload
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#f5ead2]/50 p-4 rounded-xl border border-[#dfc9a0] space-y-3">
              <h3 className="font-bold text-[#6b4a1f] text-sm flex items-center justify-between">
                <span>✨ Gold Rates (Per Gram & 10g)</span>
                <span className="text-[10px] font-normal text-stone-500">
                  24K Biscuit, 22K Daagina, 20K
                </span>
              </h3>

              {goldFields.map((field) => (
                <div key={field.name}>
                  <div className="flex justify-between items-baseline mb-1">
                    <Label text={field.label} />
                    <span className="text-xs font-bold text-[#854d0e]">
                      ₹{(form[field.name] * 10).toLocaleString("en-IN")} / 10g
                    </span>
                  </div>
                  <input
                    type="number"
                    name={field.name}
                    value={form[field.name]}
                    onChange={handleChange}
                    required
                    className={INPUT_CLS}
                  />
                </div>
              ))}

              <div>
                <Label text="24K Market Change %" />
                <input
                  type="number"
                  step="0.01"
                  name="gold24kChange"
                  value={form.gold24kChange}
                  onChange={handleChange}
                  className={INPUT_CLS}
                />
              </div>
            </div>

            <div className="bg-[#eef0f2]/70 p-4 rounded-xl border border-[#d7dbe0] space-y-3">
              <h3 className="font-bold text-[#3d4652] text-sm flex items-center justify-between">
                <span>💎 Silver Rates (Per Gram & 10g)</span>
                <span className="text-[10px] font-normal text-stone-500">999 Fine Bullion</span>
              </h3>

              <div>
                <div className="flex justify-between items-baseline mb-1">
                  <Label text="999 Silver *" />
                  <span className="text-xs font-bold text-slate-700">
                    ₹{Math.round(form.silver999 * 10).toLocaleString("en-IN")} / 10g • ₹
                    {(form.silver999 * 1000).toLocaleString("en-IN")} / kg
                  </span>
                </div>
                <input
                  type="number"
                  name="silver999"
                  value={form.silver999}
                  onChange={handleChange}
                  required
                  className={INPUT_CLS}
                />
              </div>

              <div>
                <Label text="Silver Market Change %" />
                <input
                  type="number"
                  step="0.01"
                  name="silver999Change"
                  value={form.silver999Change}
                  onChange={handleChange}
                  className={INPUT_CLS}
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl font-bold text-white shadow hover:opacity-90 transition disabled:opacity-50"
            style={{ background: "#854d0e" }}
          >
            {saving ? "Updating Live Rates..." : "Save & Publish Bullion Rates"}
          </button>
        </form>
      )}
    </div>
  );
}
