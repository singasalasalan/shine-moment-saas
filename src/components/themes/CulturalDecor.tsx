'use client';

export function CulturalDivider({ category, color }: { category: string; color: string }) {
  if (category === 'jawa') {
    return (
      <div className="py-8 flex items-center justify-center gap-4">
        <div className="h-[1px] flex-1 max-w-[120px]" style={{ backgroundColor: `${color}55` }} />
        <img src="/themes/jawa/ornaments/gunungan.webp" alt="Gunungan Jawa" className="w-10 opacity-85" />
        <div className="h-[1px] flex-1 max-w-[120px]" style={{ backgroundColor: `${color}55` }} />
      </div>
    );
  }
  if (category === 'minangkabau') {
    return (
      <div className="py-8 flex items-center justify-center">
        <svg viewBox="0 0 240 40" className="w-48 h-8" fill="none">
          <path d="M10 35 L60 35 L90 10 L120 28 L150 10 L180 35 L230 35" stroke={color} strokeWidth="1.8" />
          <circle cx="120" cy="28" r="3" fill={color} />
        </svg>
      </div>
    );
  }
  if (category === 'lampung') {
    return (
      <div className="py-8 flex items-center justify-center">
        <svg viewBox="0 0 240 36" className="w-52 h-8" fill="none">
          <path d="M20 28 L50 28 L70 14 L95 28 L120 6 L145 28 L170 14 L190 28 L220 28" stroke={color} strokeWidth="1.6" />
        </svg>
      </div>
    );
  }
  if (category === 'batak') {
    return (
      <div className="py-8 flex items-center justify-center gap-2">
        <div className="h-[2px] flex-1 max-w-[100px]" style={{ backgroundColor: color }} />
        <svg viewBox="0 0 40 40" className="w-7 h-7" fill="none">
          <polygon points="20,2 38,20 20,38 2,20" stroke={color} strokeWidth="2" />
          <polygon points="20,10 30,20 20,30 10,20" fill={color} />
        </svg>
        <div className="h-[2px] flex-1 max-w-[100px]" style={{ backgroundColor: color }} />
      </div>
    );
  }
  if (category === 'bali') {
    return (
      <div className="py-8 flex items-center justify-center">
        <svg viewBox="0 0 220 40" className="w-48 h-8" fill="none">
          <path d="M10 32 L85 32 L95 8 L105 32 M115 32 L125 8 L135 32 L210 32" stroke={color} strokeWidth="1.6" />
        </svg>
      </div>
    );
  }
  if (category === 'betawi') {
    return (
      <div className="py-8 flex items-center justify-center">
        <svg viewBox="0 0 220 24" className="w-52 h-6" fill="none">
          <path d="M0 4 L20 20 L40 4 L60 20 L80 4 L100 20 L120 4 L140 20 L160 4 L180 20 L200 4 L220 20" stroke={color} strokeWidth="1.5" />
        </svg>
      </div>
    );
  }
  return (
    <div className="py-8 flex items-center justify-center gap-4">
      <div className="h-[1px] flex-1 max-w-[110px]" style={{ backgroundColor: `${color}55` }} />
      <div className="w-2.5 h-2.5 rotate-45 border" style={{ borderColor: color }} />
      <div className="h-[1px] flex-1 max-w-[110px]" style={{ backgroundColor: `${color}55` }} />
    </div>
  );
}
