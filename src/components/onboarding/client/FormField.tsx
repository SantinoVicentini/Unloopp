import React from "react";

interface FormFieldProps {
  label: string;
  name: string;
  type: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  required?: boolean;
  error?: string;
}

export default function FormField({
  label,
  name,
  type,
  placeholder,
  value,
  onChange,
  required = false,
  error,
}: FormFieldProps) {
  const baseStyles = `w-full rounded-2xl border border-white/15 bg-white/8 px-4 py-3 text-sm text-white/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)] transition focus:border-sky-400/70 focus:outline-none focus:ring-2 focus:ring-sky-400/40 placeholder:text-white/40`;

  return (
    <div className="space-y-2">
      <label htmlFor={name} className="block text-sm font-medium text-white/80">
        {label}
        {required && <span className="ml-1 text-rose-300">*</span>}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`${baseStyles} ${error ? "border-rose-400/70" : ""}`}
      />

      {error && <p className="text-xs text-rose-300">{error}</p>}
    </div>
  );
}
