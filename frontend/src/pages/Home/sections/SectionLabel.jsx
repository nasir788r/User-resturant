export default function SectionLabel({ children, align = 'center' }) {
  return <p className={`text-[10px] font-semibold uppercase tracking-[0.32em] text-[#DFC48C] ${align === 'center' ? 'text-center' : ''}`}>{children}</p>;
}
