import { useEffect, useRef } from "react";

export function Toast({ toast }) {
  if (!toast) return null;
  return (
    <div
      className={`fixed top-5 right-5 z-50 px-5 py-3 rounded-xl text-sm shadow-lg border ${
        toast.type === "error"
          ? "bg-red-100 text-red-700 border-red-200"
          : "bg-green-100 text-green-700 border-green-200"
      }`}
    >
      {toast.msg}
    </div>
  );
}

export function Spinner() {
  return (
    <div className="flex justify-center py-20">
      <div className="w-9 h-9 rounded-full border-4 border-[#e6dccb] border-t-[#854d0e] animate-spin" />
    </div>
  );
}

export function Badge({ visible, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
        visible
          ? "bg-green-100 text-green-700 hover:bg-green-200"
          : "bg-gray-100 text-gray-400 hover:bg-gray-200"
      }`}
    >
      {visible ? "Visible" : "Hidden"}
    </button>
  );
}

export function Breadcrumb({ steps }) {
  return (
    <div className="flex items-center gap-2 flex-wrap mb-1">
      {steps.map((step, i) => (
        <span key={i} className="flex items-center gap-2">
          {i > 0 && <span className="text-[#cbb89b] text-sm">›</span>}
          {step.onClick ? (
            <button
              type="button"
              onClick={step.onClick}
              className="px-3 py-1 rounded-lg text-sm text-[#854d0e] hover:text-[#1c1917] hover:bg-[#faf8f5] transition"
            >
              {step.label}
            </button>
          ) : (
            <span className="px-3 py-1 rounded-lg bg-[#f5ead2] text-[#1c1917] font-semibold text-sm">
              {step.label}
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

export function Label({ text }) {
  return (
    <label className="text-xs font-semibold text-[#6b635b] uppercase tracking-wider">
      {text}
    </label>
  );
}

export function SaveCancel({ saving, editingId, onCancel, label }) {
  return (
    <div className="col-span-2 flex gap-3 pt-2">
      <button
        type="submit"
        disabled={saving}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50 transition"
        style={{ background: "#854d0e" }}
      >
        {saving ? "Saving…" : editingId ? `Update ${label}` : `Create ${label}`}
      </button>
      <button
        type="button"
        onClick={onCancel}
        className="px-6 py-2.5 rounded-xl text-sm font-semibold border border-[#e6dccb] text-[#292524] hover:bg-[#faf8f5] transition"
      >
        Cancel
      </button>
    </div>
  );
}

export function SingleImageUploadField({
  inputId,
  label,
  imageFile,
  preview,
  existing,
  onSelectFile,
  onClear,
}) {
  const fileRef = useRef(null);
  const imgSrc = preview || existing;

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleClear = () => {
    if (fileRef.current) fileRef.current.value = "";
    onClear();
  };

  return (
    <div className="col-span-2 flex flex-col gap-2">
      <Label text={label} />
      {imgSrc && (
        <div className="flex items-center gap-3">
          <img
            src={imgSrc}
            alt="preview"
            className="w-20 h-20 rounded-xl object-cover border border-[#e6dccb]"
          />
          <div>
            {imageFile ? (
              <p className="text-xs text-green-600 font-medium">✓ {imageFile.name}</p>
            ) : (
              <p className="text-xs text-[#a07d4e]">Current image · upload to replace</p>
            )}
            <button
              type="button"
              onClick={handleClear}
              className="text-xs text-red-400 hover:underline mt-1"
            >
              Remove
            </button>
          </div>
        </div>
      )}
      <label
        htmlFor={inputId}
        className="flex flex-col items-center justify-center border-2 border-dashed border-[#e6dccb] rounded-xl py-5 cursor-pointer hover:border-[#cdb07c] hover:bg-[#faf8f5] transition"
      >
        <span className="text-2xl mb-1">📷</span>
        <span className="text-sm font-medium text-[#854d0e]">
          {imageFile ? "Change image" : "Click to upload"}
        </span>
        <span className="text-xs text-[#a07d4e] mt-0.5">JPG, PNG, WEBP · max 5 MB</span>
      </label>
      <input
        id={inputId}
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={onSelectFile}
        className="hidden"
      />
    </div>
  );
}
