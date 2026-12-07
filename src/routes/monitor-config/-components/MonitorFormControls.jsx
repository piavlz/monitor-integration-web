export const inputClass =
  "h-10 px-3 border border-gray-300 rounded-lg w-full text-sm text-[var(--color-negativo)] bg-white outline-none focus:border-[var(--color-romero)] disabled:bg-[var(--color-gray-bg)] disabled:text-gray-500 disabled:cursor-default";

export const SectionTitle = ({ icon: Icon, title, subtitle }) => (
  <div className="flex items-center gap-3 mb-4">
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--gris-romero-claro)] text-[var(--color-romero-negativo)]">
      <Icon size={16} />
    </span>
    <div>
      <h3 className="text-sm font-semibold text-[var(--color-romero-negativo)]">
        {title}
      </h3>
      {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
    </div>
  </div>
);

export const Field = ({ label, hint, children }) => (
  <div>
    <label className="block text-xs font-medium text-gray-500 mb-1">
      {label}
    </label>
    {children}
    {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
  </div>
);

export const MinutesInput = ({ value, onChange, disabled }) => (
  <div className="relative">
    <input
      type="number"
      min={1}
      step={1}
      className={`${inputClass} pr-12`}
      value={value}
      onChange={onChange}
      disabled={disabled}
    />
    <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
      min
    </span>
  </div>
);

export const Switch = ({ checked, onChange, disabled, label, small = false }) => {
  const thumbOn = small ? "translate-x-3.5" : "translate-x-4.5";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={onChange}
      className={`relative inline-flex shrink-0 items-center rounded-full transition-colors ${
        small ? "h-4 w-7" : "h-5 w-9"
      } ${checked ? "bg-[var(--color-romero)]" : "bg-gray-300"} ${
        disabled ? "cursor-default opacity-70" : "cursor-pointer"
      }`}
    >
      <span
        className={`inline-block transform rounded-full bg-white shadow transition-transform ${
          small ? "h-3 w-3" : "h-4 w-4"
        } ${checked ? thumbOn : "translate-x-0.5"}`}
      />
    </button>
  );
};
