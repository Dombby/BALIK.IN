export function Card({ children, className = '', onClick, as: Tag = 'div', ...props }) {
  const interactive = onClick
    ? 'cursor-pointer hover:shadow-elevated hover:border-slate-300 transition-all duration-150 active:scale-[0.99]'
    : '';

  return (
    <Tag
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-card ${interactive} ${className}`}
      {...props}
    >
      {children}
    </Tag>
  );
}
