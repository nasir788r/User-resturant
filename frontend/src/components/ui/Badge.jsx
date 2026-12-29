const variants = {
  orange: 'bg-[#F97316]/10 text-[#F97316] border border-[#F97316]/20',
  dark: 'bg-[#171717] text-white',
  green: 'bg-green-100 text-green-700 border border-green-200',
  red: 'bg-red-100 text-red-700 border border-red-200',
  stone: 'bg-[#78716C]/10 text-[#78716C]',
};

export default function Badge({ children, variant = 'orange', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
        variants[variant]
      } ${className}`}
    >
      {children}
    </span>
  );
}
