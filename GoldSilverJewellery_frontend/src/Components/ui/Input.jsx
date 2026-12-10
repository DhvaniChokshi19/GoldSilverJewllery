import React, { useId } from "react";

const FIELD_BASE =
  "w-full h-10 bg-ivory-100 border rounded-xl text-xs sm:text-sm text-ink placeholder:text-espresso-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500/30 disabled:opacity-50 disabled:cursor-not-allowed";

/**
 * Accessible labelled text/number input with hint and inline error messaging.
 */
export const Input = ({
  label,
  hint,
  error,
  leftIcon = null,
  rightAddon = null,
  id: providedId,
  className = "",
  containerClassName = "",
  ...props
}) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold text-ink-secondary uppercase tracking-wider"
        >
          {label}
          {props.required && <span className="text-garnet-600 ml-0.5">*</span>}
        </label>
      )}
      {hint && (
        <span id={hintId} className="text-[11px] text-ink-muted">
          {hint}
        </span>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span
            aria-hidden="true"
            className="absolute left-3.5 text-espresso-400 pointer-events-none"
          >
            {leftIcon}
          </span>
        )}
        <input
          id={id}
          aria-invalid={error ? "true" : undefined}
          aria-describedby={describedBy}
          className={`${FIELD_BASE} ${leftIcon ? "pl-10" : "px-3.5"} ${
            rightAddon ? "pr-12" : "pr-3.5"
          } ${
            error
              ? "border-garnet-600 focus-visible:border-garnet-600"
              : "border-hairline focus-visible:border-gold-500"
          } ${className}`}
          {...props}
        />
        {rightAddon && (
          <span className="absolute right-3 text-xs font-semibold text-ink-muted">
            {rightAddon}
          </span>
        )}
      </div>
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-garnet-600">
          {error}
        </span>
      )}
    </div>
  );
};

/**
 * Accessible labelled native select control matching the luxury form scale.
 */
export const Select = ({
  label,
  hint,
  error,
  id: providedId,
  className = "",
  containerClassName = "",
  children,
  ...props
}) => {
  const generatedId = useId();
  const id = providedId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs font-bold text-ink-secondary uppercase tracking-wider"
        >
          {label}
          {props.required && <span className="text-garnet-600 ml-0.5">*</span>}
        </label>
      )}
      {hint && (
        <span id={hintId} className="text-[11px] text-ink-muted">
          {hint}
        </span>
      )}
      <select
        id={id}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={describedBy}
        className={`${FIELD_BASE} px-3.5 cursor-pointer ${
          error
            ? "border-garnet-600 focus-visible:border-garnet-600"
            : "border-hairline focus-visible:border-gold-500"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-garnet-600">
          {error}
        </span>
      )}
    </div>
  );
};

export default Input;
