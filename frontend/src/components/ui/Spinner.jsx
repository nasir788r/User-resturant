export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4', md: 'w-8 h-8', lg: 'w-12 h-12' };
  return (
    <div
      className={`${sizes[size]} border-4 border-[#F97316]/20 border-t-[#F97316] rounded-full animate-spin ${className}`}
    />
  );
}
