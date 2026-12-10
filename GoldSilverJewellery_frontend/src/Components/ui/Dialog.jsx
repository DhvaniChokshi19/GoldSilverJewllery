import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const SIZE_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-lg",
  lg: "max-w-2xl",
  xl: "max-w-4xl",
};

/**
 * Accessible native <dialog> modal primitive using showModal() top-layer rendering,
 * Esc dismissal, and progressive light-dismiss fallback.
 */
export const Dialog = ({
  open,
  onClose,
  title,
  ariaLabel,
  description = "",
  size = "md",
  lightDismiss = true,
  className = "",
  contentClassName = "p-6 sm:p-7",
  children,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive fallback for browsers lacking <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !lightDismiss || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const onPointerDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, [lightDismiss]);

  return (
    <dialog
      ref={dialogRef}
      closedby={lightDismiss ? "any" : "closerequest"}
      aria-labelledby={title ? titleId : undefined}
      aria-label={!title ? ariaLabel : undefined}
      aria-describedby={description ? descId : undefined}
      onClose={() => onClose?.()}
      className={`m-auto w-[calc(100%-2rem)] ${
        SIZE_CLASSES[size] || SIZE_CLASSES.md
      } rounded-luxury-lg bg-surface text-ink border border-gold-200 shadow-elevated p-0 backdrop:bg-espresso-950/65 ${className}`}
    >
      <div className={`relative max-h-[90vh] overflow-y-auto ${contentClassName}`}>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-ivory-200 hover:bg-ivory-300 text-ink-muted hover:text-ink flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {title && (
          <header className="pr-10 mb-4">
            <h1 id={titleId} className="font-heading font-bold text-2xl text-ink">
              {title}
            </h1>
            {description && (
              <p id={descId} className="text-xs sm:text-sm text-ink-muted mt-1">
                {description}
              </p>
            )}
          </header>
        )}

        {children}
      </div>
    </dialog>
  );
};

export default Dialog;
