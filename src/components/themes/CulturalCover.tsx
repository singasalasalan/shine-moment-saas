'use client';

import { motion } from 'framer-motion';
import { CULTURAL_CONFIGS } from '@/lib/culturalThemes';
import { InvitationTheme } from '@/types';

interface Props {
  theme: InvitationTheme;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  onOpen: () => void;
}

export default function CulturalCover({ theme, groomName, brideName, coverPhoto, onOpen }: Props) {
  const cat = theme.adat_category;
  const p = theme.palette;
  const cfg = CULTURAL_CONFIGS[cat] || CULTURAL_CONFIGS.jawa;

  return (
    <motion.div
      exit={
        cat === 'bali' || cat === 'jawa'
          ? { opacity: 0, scale: 1.12 }
          : cat === 'minangkabau'
          ? { opacity: 0, y: -140 }
          : { opacity: 0, y: -50 }
      }
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-40 flex items-center justify-center p-6 text-center overflow-hidden"
      style={{ backgroundColor: p.bg, ...cfg.patternCss }}
    >
      {/* Background Photo with Depth */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-20 scale-105"
        style={{ backgroundImage: `url('${coverPhoto}')` }}
      />
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 45%, transparent 10%, ${p.bg} 85%)`,
        }}
      />

      {/* Sunda Floating Petals */}
      {cat === 'sunda' && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(8)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ y: -40, x: `${10 + i * 12}%`, opacity: 0 }}
              animate={{ y: '105vh', opacity: [0, 0.7, 0], rotate: 360 }}
              transition={{ duration: 8 + i * 1.2, repeat: Infinity, delay: i * 0.7 }}
              className="absolute w-3 h-3 rounded-full"
              style={{ backgroundColor: p.accent, filter: 'blur(0.5px)' }}
            />
          ))}
        </div>
      )}

      {/* Central Architectural Frame */}
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 1, ease: 'easeOut' }}
        className={`relative z-10 max-w-lg w-full p-8 sm:p-10 backdrop-blur-md bg-black/55 ${
          cat === 'jawa'
            ? 'rounded-t-[130px] rounded-b-2xl border-2'
            : cat === 'sunda'
            ? 'rounded-[48px] border'
            : cat === 'batak'
            ? 'rounded-none border-4'
            : cat === 'bali'
            ? 'rounded-tl-[64px] rounded-br-[64px] border-2'
            : 'rounded-3xl border'
        }`}
        style={{ borderColor: `${p.primary}88`, boxShadow: `0 25px 70px -15px ${p.primary}30` }}
      >
        {/* Cultural Top Ornament */}
        {cat === 'jawa' ? (
          <div className="flex items-center justify-center gap-3 mb-5">
            <img src="/themes/jawa/ornaments/wing-left.webp" alt="Sayap Keraton" className="w-12 sm:w-16 opacity-90" />
            <img src="/themes/jawa/ornaments/gunungan.webp" alt="Gunungan" className="w-20 sm:w-24 drop-shadow-[0_0_20px_rgba(212,175,55,0.5)]" />
            <img src="/themes/jawa/ornaments/wing-right.webp" alt="Sayap Keraton" className="w-12 sm:w-16 opacity-90" />
          </div>
        ) : cat === 'minangkabau' ? (
          <svg viewBox="0 0 180 85" className="w-40 h-20 mx-auto mb-4" fill="none">
            <path d="M10 15 Q50 65 90 30 Q130 65 170 15 L150 78 L30 78 Z" stroke={p.primary} strokeWidth="2.5" fill={`${p.primary}22`} />
          </svg>
        ) : cat === 'lampung' ? (
          <svg viewBox="0 0 180 80" className="w-40 h-18 mx-auto mb-4" fill="none">
            <path d="M15 65 L35 20 L55 48 L75 10 L90 42 L105 10 L125 48 L145 20 L165 65 Z" stroke={p.primary} strokeWidth="2.5" fill={`${p.primary}25`} />
          </svg>
        ) : cat === 'bali' ? (
          <svg viewBox="0 0 160 100" className="w-32 h-20 mx-auto mb-4" fill="none">
            <path d="M25 95 L42 15 L68 42 L68 95 Z M135 95 L118 15 L92 42 L92 95 Z" stroke={p.primary} strokeWidth="2" fill={`${p.primary}20`} />
          </svg>
        ) : (
          <div className="w-16 h-0.5 mx-auto mb-6" style={{ backgroundColor: p.primary }} />
        )}

        <p className="text-[11px] uppercase tracking-[0.3em] mb-2" style={{ color: p.primary }}>
          {cfg.subtitle}
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-semibold mb-4 tracking-tight">
          {groomName.split(' ')[0]} & {brideName.split(' ')[0]}
        </h1>
        <p className="text-xs opacity-80 leading-relaxed mb-8 max-w-sm mx-auto">
          Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami mengundang Anda menghadiri perayaan suci kami.
        </p>
        <button
          onClick={onOpen}
          className="px-8 py-3.5 rounded-full font-semibold text-xs sm:text-sm text-[#0E0B09] shadow-xl transition hover:scale-105"
          style={{ backgroundColor: p.primary }}
        >
          {cfg.openingButtonText}
        </button>
      </motion.div>
    </motion.div>
  );
}
