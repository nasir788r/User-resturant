export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[#171717]">{label}</label>
      )}
      <input
        className={`px-4 py-3 rounded-xl border ${
          error ? 'border-red-400 focus:ring-red-300' : 'border-[#171717]/10 focus:ring-[#F97316]/30'
        } focus:outline-none focus:ring-2 bg-white transition-all text-[#171717] placeholder:text-[#78716C] ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
