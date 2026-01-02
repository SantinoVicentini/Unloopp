import React from "react";

interface FieldProps {
  label: string;
  name: string;
  value: string;
  onChange: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => void;
  textarea?: boolean;
  required?: boolean;
  placeholder?: string;
  error?: string;
}

export function Field({
  label,
  name,
  value,
  onChange,
  placeholder,
  required = true,
  textarea = false,
  error,
}: FieldProps) {
  const baseStyles = `w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition focus:border-sky-300/60 focus:outline-none focus:ring-2 focus:ring-sky-400/40 placeholder:text-white/40`;

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-white/80">
        {label}
        {required && <span className="ml-1 text-rose-300">*</span>}
      </label>

      {textarea ? (
        <textarea
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          rows={4}
          className={`${baseStyles} ${error ? "border-rose-400/70" : ""}`}
        />
      ) : (
        <input
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`${baseStyles} ${error ? "border-rose-400/70" : ""}`}
        />
      )}

      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
