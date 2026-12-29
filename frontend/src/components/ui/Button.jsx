const variants = {
  primary: 'bg-[#F97316] hover:bg-[#EA6C0A] text-white shadow-lg hover:shadow-xl',
  secondary: 'bg-[#171717] hover:bg-[#2a2a2a] text-white shadow-lg',
  outline: 'border-2 border-[#F97316] text-[#F97316] hover:bg-[#F97316] hover:text-white',
  ghost: 'text-[#171717] hover:bg-[#F97316]/10 hover:text-[#F97316]',
};

const sizes = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-6 py-3 text-base',
  lg: 'px-8 py-4 text-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
        variants[variant]
      } ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
}
