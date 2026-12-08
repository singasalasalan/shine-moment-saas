'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  Calendar,
  Clock,
  Heart,
  Gift,
  Copy,
  Check,
  Music,
  VolumeX,
  Camera,
  Sparkles,
  Send,
} from 'lucide-react';
import { InvitationData, InvitationTheme, RSVP } from '@/types';

interface Props {
  eventId: string;
  theme: InvitationTheme;
  data: InvitationData;
  isDemo?: boolean;
  initialRsvps?: RSVP[];
}

function AdatOrnament({ category, color }: { category: string; color: string }) {
  // Distinct SVG cultural motifs per Indonesian region
  if (category === 'jawa') {
    return (
      <svg viewBox="0 0 120 140" className="w-24 h-28 mx-auto mb-4" fill="none">
        <path d="M60 8 L98 90 Q105 115 60 130 Q15 115 22 90 Z" stroke={color} strokeWidth="2.5" fill={`${color}18`} />
        <path d="M60 24 L82 88 Q60 112 38 88 Z" stroke={color} strokeWidth="1.5" />
        <circle cx="60" cy="68" r="10" stroke={color} strokeWidth="1.5" />
      </svg>
    );
  }
  if (category === 'minangkabau') {
    return (
      <svg viewBox="0 0 160 90" className="w-32 h-20 mx-auto mb-4" fill="none">
        <path d="M10 20 Q45 70 80 35 Q115 70 150 20 L135 80 L25 80 Z" stroke={color} strokeWidth="2.5" fill={`${color}20`} />
        <path d="M40 80 L80 48 L120 80" stroke={color} strokeWidth="1.5" />
      </svg>
    );
  }
  if (category === 'lampung') {
    return (
      <svg viewBox="0 0 160 80" className="w-32 h-16 mx-auto mb-4" fill="none">
        <path d="M15 65 L30 25 L50 50 L65 15 L80 45 L95 15 L110 50 L130 25 L145 65 Z" stroke={color} strokeWidth="2.5" fill={`${color}22`} />
      </svg>
    );
  }
  if (category === 'bali') {
    return (
      <svg viewBox="0 0 140 110" className="w-28 h-24 mx-auto mb-4" fill="none">
        <path d="M25 100 L40 20 L60 45 L60 100 Z M115 100 L100 20 L80 45 L80 100 Z" stroke={color} strokeWidth="2" fill={`${color}18`} />
      </svg>
    );
  }
  if (category === 'bugis' || category === 'makassar') {
    return (
      <svg viewBox="0 0 140 100" className="w-28 h-20 mx-auto mb-4" fill="none">
        <path d="M20 75 Q70 95 120 75 L105 88 L35 88 Z" stroke={color} strokeWidth="2" fill={`${color}20`} />
        <path d="M70 15 L70 75 M70 20 L105 68 L70 68 Z M70 28 L40 68 L70 68 Z" stroke={color} strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 80" className="w-24 h-16 mx-auto mb-4" fill="none">
      <polygon points="60,8 78,40 60,72 42,40" stroke={color} strokeWidth="2" fill={`${color}20`} />
      <circle cx="60" cy="40" r="22" stroke={color} strokeWidth="1.2" strokeDasharray="4 4" />
    </svg>
  );
}

export default function InvitationRenderer({ eventId, theme, data, isDemo = false, initialRsvps = [] }: Props) {
  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [rsvps, setRsvps] = useState<RSVP[]>(initialRsvps);
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestsCount, setGuestsCount] = useState(2);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

  useEffect(() => {
    const target = new Date(data.akad_date || '2026-10-18').getTime();
    const timer = setInterval(() => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [data.akad_date]);

  const handleCopy = (text: string, idx: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 2000);
  };

  const handleRsvpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/events/${eventId}/rsvp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guest_name: guestName,
          attendance,
          guests_count: guestsCount,
          message,
        }),
      });
      if (res.ok) {
        const json = await res.json();
        setRsvps([json.rsvp, ...rsvps]);
        setGuestName('');
        setMessage('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const p = theme.palette;

  return (
    <div
      className="min-h-screen relative overflow-x-hidden"
      style={{ backgroundColor: p.bg, color: p.accent }}
    >
      {/* DEMO BANNER */}
      {isDemo && (
        <div className="fixed top-0 inset-x-0 z-50 bg-black/80 backdrop-blur-md border-b border-[#D4AF37]/40 px-4 py-2.5 flex items-center justify-between">
          <div className="text-xs sm:text-sm text-[#F3E5AB] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>
              Live Demo: <strong>{theme.name}</strong> ({theme.adat_label})
            </span>
          </div>
          <Link
            href={`/order?theme=${theme.theme_id}`}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] text-xs font-bold hover:opacity-90 transition"
          >
            Gunakan Tema Ini
          </Link>
        </div>
      )}

      {/* OPENING ENVELOPE / COVER */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            exit={{ opacity: 0, y: -40 }}
            transition={{ duration: 0.7 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-6 text-center"
            style={{ backgroundColor: p.bg }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-25"
              style={{ backgroundImage: `url('${data.cover_photo}')` }}
            />
            <div className="relative z-10 max-w-md w-full p-8 rounded-3xl border backdrop-blur-md bg-black/50" style={{ borderColor: `${p.primary}66` }}>
              <AdatOrnament category={theme.adat_category} color={p.primary} />
              <p className="text-xs uppercase tracking-[0.25em] mb-2" style={{ color: p.primary }}>
                Undangan Pernikahan • {theme.adat_label}
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl font-semibold mb-4">
                {data.groom_name.split(' ')[0]} & {data.bride_name.split(' ')[0]}
              </h1>
              <p className="text-xs opacity-80 mb-8">
                Kepada Yth. Bapak/Ibu/Saudara/i, kami mengundang Anda untuk merayakan hari bahagia kami.
              </p>
              <button
                onClick={() => {
                  setOpened(true);
                  setMusicOn(true);
                }}
                className="px-8 py-3.5 rounded-full font-semibold text-sm text-[#0E0B09] shadow-lg transition hover:scale-105"
                style={{ backgroundColor: p.primary }}
              >
                Buka Undangan
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOATING MUSIC & PHOTOBOOTH BUTTONS */}
      {opened && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
          <button
            onClick={() => setMusicOn(!musicOn)}
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg border"
            style={{ backgroundColor: p.secondary, borderColor: p.primary, color: p.accent }}
            title="Musik Latar"
          >
            {musicOn ? <Music className="w-5 h-5 animate-pulse" /> : <VolumeX className="w-5 h-5" />}
          </button>
          <Link
            href={`/photobooth/${eventId}`}
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg border"
            style={{ backgroundColor: p.primary, borderColor: p.accent, color: '#0E0B09' }}
            title="Virtual Photobooth"
          >
            <Camera className="w-5 h-5" />
          </Link>
        </div>
      )}

      {/* MAIN INVITATION CONTENT */}
      <main className="max-w-3xl mx-auto px-5 pt-24 pb-24 space-y-20 text-center">
        {/* HERO */}
        <section className="space-y-4">
          <AdatOrnament category={theme.adat_category} color={p.primary} />
          <p className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
            The Wedding Of
          </p>
          <h2 className="font-serif text-5xl sm:text-6xl font-semibold">
            {data.groom_name.split(' ')[0]} & {data.bride_name.split(' ')[0]}
          </h2>
          <p className="text-sm opacity-80">{data.akad_date}</p>
          <div className="grid grid-cols-4 gap-3 max-w-sm mx-auto pt-4">
            {[
              { label: 'Hari', val: countdown.days },
              { label: 'Jam', val: countdown.hours },
              { label: 'Menit', val: countdown.mins },
              { label: 'Detik', val: countdown.secs },
            ].map((c) => (
              <div key={c.label} className="rounded-xl p-3 border bg-black/25" style={{ borderColor: `${p.primary}44` }}>
                <div className="font-serif text-2xl font-bold" style={{ color: p.primary }}>{c.val}</div>
                <div className="text-[10px] uppercase opacity-75">{c.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* COUPLE */}
        <section className="grid sm:grid-cols-2 gap-8 items-center">
          <div className="p-6 rounded-3xl border bg-black/20" style={{ borderColor: `${p.primary}33` }}>
            <img src={data.groom_photo} alt={data.groom_name} className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-2" style={{ borderColor: p.primary }} />
            <h3 className="font-serif text-2xl font-semibold mb-1">{data.groom_name}</h3>
            <p className="text-xs opacity-75">{data.groom_parents}</p>
          </div>
          <div className="p-6 rounded-3xl border bg-black/20" style={{ borderColor: `${p.primary}33` }}>
            <img src={data.bride_photo} alt={data.bride_name} className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-2" style={{ borderColor: p.primary }} />
            <h3 className="font-serif text-2xl font-semibold mb-1">{data.bride_name}</h3>
            <p className="text-xs opacity-75">{data.bride_parents}</p>
          </div>
        </section>

        {/* SCHEDULE */}
        <section className="grid sm:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl border bg-black/25 space-y-2" style={{ borderColor: `${p.primary}44` }}>
            <h3 className="font-serif text-2xl font-semibold" style={{ color: p.primary }}>Akad Nikah</h3>
            <p className="text-sm flex items-center justify-center gap-2"><Calendar className="w-4 h-4" /> {data.akad_date}</p>
            <p className="text-sm flex items-center justify-center gap-2"><Clock className="w-4 h-4" /> {data.akad_time}</p>
            <p className="text-xs opacity-80 flex items-center justify-center gap-1"><MapPin className="w-4 h-4 shrink-0" /> {data.akad_venue}</p>
          </div>
          <div className="p-6 rounded-3xl border bg-black/25 space-y-2" style={{ borderColor: `${p.primary}44` }}>
            <h3 className="font-serif text-2xl font-semibold" style={{ color: p.primary }}>Resepsi</h3>
            <p className="text-sm flex items-center justify-center gap-2"><Calendar className="w-4 h-4" /> {data.resepsi_date}</p>
            <p className="text-sm flex items-center justify-center gap-2"><Clock className="w-4 h-4" /> {data.resepsi_time}</p>
            <p className="text-xs opacity-80 flex items-center justify-center gap-1"><MapPin className="w-4 h-4 shrink-0" /> {data.resepsi_venue}</p>
          </div>
          <div className="sm:col-span-2">
            <a
              href={data.maps_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold text-[#0E0B09]"
              style={{ backgroundColor: p.primary }}
            >
              <MapPin className="w-4 h-4" /> Buka Lokasi di Google Maps
            </a>
          </div>
        </section>

        {/* LOVE STORY */}
        <section className="space-y-6">
          <h3 className="font-serif text-3xl font-semibold" style={{ color: p.primary }}>Kisah Cinta Kami</h3>
          <div className="space-y-4 text-left">
            {data.love_story.map((item, idx) => (
              <div key={idx} className="p-5 rounded-2xl border bg-black/20" style={{ borderColor: `${p.primary}33` }}>
                <span className="text-xs font-bold uppercase tracking-wider" style={{ color: p.primary }}>{item.year} — {item.title}</span>
                <p className="text-sm opacity-85 mt-1">{item.story}</p>
              </div>
            ))}
          </div>
        </section>

        {/* GALLERY */}
        <section className="space-y-6">
          <h3 className="font-serif text-3xl font-semibold" style={{ color: p.primary }}>Galeri Momen</h3>
          <div className="grid grid-cols-2 gap-4">
            {data.gallery_photos.map((url, idx) => (
              <img key={idx} src={url} alt={`Gallery ${idx + 1}`} className="w-full h-48 object-cover rounded-2xl border" style={{ borderColor: `${p.primary}33` }} />
            ))}
          </div>
        </section>

        {/* WEDDING GIFT */}
        <section className="space-y-4">
          <Gift className="w-8 h-8 mx-auto" style={{ color: p.primary }} />
          <h3 className="font-serif text-3xl font-semibold" style={{ color: p.primary }}>Wedding Gift</h3>
          <div className="grid sm:grid-cols-2 gap-4">
            {data.bank_accounts.map((acc, idx) => (
              <div key={idx} className="p-5 rounded-2xl border bg-black/25 space-y-1" style={{ borderColor: `${p.primary}44` }}>
                <div className="font-bold text-sm">{acc.bank}</div>
                <div className="text-lg font-mono tracking-wider">{acc.number}</div>
                <div className="text-xs opacity-75">a.n. {acc.holder}</div>
                <button
                  onClick={() => handleCopy(acc.number, idx)}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border"
                  style={{ borderColor: p.primary }}
                >
                  {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedIdx === idx ? 'Tersalin' : 'Salin Rekening'}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* RSVP & WISHES */}
        <section className="space-y-6 text-left">
          <div className="text-center">
            <h3 className="font-serif text-3xl font-semibold" style={{ color: p.primary }}>RSVP & Ucapan Doa</h3>
          </div>
          <form onSubmit={handleRsvpSubmit} className="p-6 rounded-3xl border bg-black/30 space-y-4" style={{ borderColor: `${p.primary}44` }}>
            <input
              type="text"
              placeholder="Nama Anda"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              required
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={attendance}
                onChange={(e) => setAttendance(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
              >
                <option value="hadir">Hadir</option>
                <option value="tidak_hadir">Tidak Hadir</option>
                <option value="ragu">Masih Ragu</option>
              </select>
              <input
                type="number"
                min={1}
                max={10}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
              />
            </div>
            <textarea
              rows={3}
              placeholder="Tuliskan ucapan & doa restu..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none"
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl font-semibold text-sm text-[#0E0B09] flex items-center justify-center gap-2"
              style={{ backgroundColor: p.primary }}
            >
              <Send className="w-4 h-4" />
              {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
            </button>
          </form>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {rsvps.map((r) => (
              <div key={r.rsvp_id} className="p-4 rounded-2xl border bg-black/20" style={{ borderColor: `${p.primary}25` }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm">{r.guest_name}</span>
                  <span className="text-[10px] uppercase px-2 py-0.5 rounded-full bg-white/10">{r.attendance}</span>
                </div>
                <p className="text-xs opacity-80">{r.message}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CLOSING */}
        <section className="pt-8 border-t border-white/10 space-y-4">
          <Heart className="w-6 h-6 mx-auto" style={{ color: p.primary }} />
          <p className="text-sm opacity-85 max-w-lg mx-auto">{data.closing_message}</p>
          <p className="font-serif text-2xl font-semibold" style={{ color: p.primary }}>
            {data.groom_name.split(' ')[0]} & {data.bride_name.split(' ')[0]}
          </p>
        </section>
      </main>
    </div>
  );
}
