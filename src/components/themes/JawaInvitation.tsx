'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Calendar,
  Clock,
  Gift,
  Copy,
  Check,
  Music,
  VolumeX,
  Camera,
  Sparkles,
  Send,
  Navigation,
  X,
  ArrowUp,
  ChevronDown,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { InvitationData, InvitationTheme, RSVP } from '@/types';
import { QURAN_AYAT_OPTIONS } from '@/lib/quranAyat';
import { JAVANESE_TRADITIONS } from '@/lib/javaneseTraditions';
import CulturalCover from '@/components/themes/CulturalCover';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  eventId: string;
  theme: InvitationTheme;
  data: InvitationData;
  isDemo?: boolean;
  initialRsvps?: RSVP[];
}

function formatIndonesianDay(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T08:00:00+07:00`);
    return d.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

function buildGoogleCalendarUrl(title: string, dateStr: string, venue: string, details: string): string {
  const cleanDate = dateStr.replace(/-/g, '');
  const start = `${cleanDate}T080000`;
  const end = `${cleanDate}T150000`;
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${start}/${end}`,
    details,
    location: venue,
    ctz: 'Asia/Jakarta',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function JawaInvitation({ eventId, theme, data, isDemo = false, initialRsvps = [] }: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeTraditionIdx, setActiveTraditionIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showBackTop, setShowBackTop] = useState(false);

  const [rsvps, setRsvps] = useState<RSVP[]>(initialRsvps.filter((r) => !r.is_hidden));
  const [wishesLimit, setWishesLimit] = useState(4);
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestsCount, setGuestsCount] = useState(2);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0, passed: false });

  const p = theme.palette;
  const sec = data.sections_config || {
    show_greeting: true,
    show_ayah: true,
    show_couple: true,
    show_love_story: true,
    show_quote: true,
    show_schedule: true,
    show_countdown: true,
    show_location: true,
    show_gallery: true,
    show_dress_code: true,
    show_gift: true,
    show_rsvp: true,
    show_wishes: true,
  };

  const enabledTraditions = JAVANESE_TRADITIONS.filter(
    (t) => !data.traditions_enabled || data.traditions_enabled.includes(t.id)
  );
  const activeTradition = enabledTraditions[activeTraditionIdx] || enabledTraditions[0];

  // Timezone-aware WIB (+07:00) Countdown
  useEffect(() => {
    const targetIso = `${data.akad_date || '2027-06-14'}T08:00:00+07:00`;
    const targetMs = new Date(targetIso).getTime();

    const tick = () => {
      const diff = targetMs - Date.now();
      if (isNaN(targetMs) || diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0, passed: true });
        return;
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / (1000 * 60)) % 60),
        secs: Math.floor((diff / 1000) % 60),
        passed: false,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [data.akad_date]);

  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 500);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!opened || !mainRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.jawa-scene').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 32 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 84%', once: true },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [opened]);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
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

  const selectedAyah =
    QURAN_AYAT_OPTIONS.find((a) => a.id === (data.ayah_id || 'ar-rum-21')) || QURAN_AYAT_OPTIONS[0];

  const akadQuery =
    data.akad_lat && data.akad_lng
      ? `${data.akad_lat},${data.akad_lng}`
      : encodeURIComponent(data.akad_address || data.akad_venue);
  const resepsiQuery =
    data.resepsi_lat && data.resepsi_lng
      ? `${data.resepsi_lat},${data.resepsi_lng}`
      : encodeURIComponent(data.resepsi_address || data.resepsi_venue);

  const gcalHref = buildGoogleCalendarUrl(
    `Pernikahan ${data.groom_nickname || data.groom_name.split(' ')[0]} & ${data.bride_nickname || data.bride_name.split(' ')[0]}`,
    data.akad_date || '2027-06-14',
    data.resepsi_venue,
    `Akad Nikah: ${data.akad_venue} (${data.akad_time}) | Resepsi: ${data.resepsi_venue} (${data.resepsi_time})`
  );

  return (
    <div
      ref={mainRef}
      className="min-h-screen relative overflow-x-hidden bg-[#160E09] text-[#F5EAD7]"
      style={{
        backgroundImage: 'url("/themes/jawa/patterns/batik.svg")',
        backgroundSize: '260px',
        backgroundRepeat: 'repeat',
      }}
    >
      <audio ref={audioRef} src={data.music_url || '/themes/jawa/audio/gending.mp3'} loop />

      {/* DEMO HEADER BAR */}
      {isDemo && (
        <div className="fixed top-0 inset-x-0 z-50 bg-[#120B07]/90 backdrop-blur-md border-b border-[#D4AF37]/35 px-4 py-2.5 flex items-center justify-between">
          <div className="text-xs sm:text-sm text-[#F3E5AB] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D4AF37]" />
            <span>
              Live Demo Adat Jawa: <strong>{theme.name}</strong>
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

      {/* OPENING PENDOPO COVER */}
      <AnimatePresence>
        {!opened && (
          <CulturalCover
            theme={theme}
            groomName={data.groom_name}
            brideName={data.bride_name}
            coverPhoto={data.cover_photo}
            onOpen={() => {
              setOpened(true);
              setMusicOn(true);
              audioRef.current?.play().catch(() => {});
            }}
          />
        )}
      </AnimatePresence>

      {/* ELEGANT CHAPTER NAVIGATION & FLOATING CONTROLS */}
      {opened && (
        <>
          <nav className="hidden md:flex fixed left-6 top-1/2 -translate-y-1/2 z-40 flex-col gap-3 bg-[#1A110B]/75 backdrop-blur-md px-3 py-4 rounded-full border border-[#D4AF37]/30 text-[10px] tracking-widest uppercase">
            {[
              ['#opening', 'Pendopo'],
              ['#mempelai', 'Mempelai'],
              ['#surat', 'Surat'],
              ['#filosofi', 'Filosofi'],
              ['#acara', 'Acara'],
              ['#galeri', 'Galeri'],
              ['#rsvp', 'Buku Tamu'],
            ].map(([href, label]) => (
              <a key={href} href={href} className="text-[#F3E5AB]/70 hover:text-[#D4AF37] transition">
                {label}
              </a>
            ))}
          </nav>

          <div className="fixed bottom-6 right-5 z-40 flex flex-col gap-2.5">
            {showBackTop && (
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-11 h-11 rounded-full bg-[#241710]/90 border border-[#D4AF37]/50 text-[#F3E5AB] flex items-center justify-center shadow-lg hover:bg-[#D4AF37] hover:text-[#0E0B09] transition"
                title="Kembali ke Atas"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => {
                const next = !musicOn;
                setMusicOn(next);
                if (next) audioRef.current?.play().catch(() => {});
                else audioRef.current?.pause();
              }}
              className="w-11 h-11 rounded-full bg-[#241710]/90 border border-[#D4AF37]/60 text-[#F3E5AB] flex items-center justify-center shadow-lg"
              title="Kontrol Musik Gending"
            >
              {musicOn ? <Music className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <Link
              href={`/photobooth/${eventId}`}
              className="w-11 h-11 rounded-full bg-[#D4AF37] text-[#0E0B09] flex items-center justify-center shadow-lg"
              title="Virtual Photobooth"
            >
              <Camera className="w-4 h-4" />
            </Link>
          </div>
        </>
      )}

      {/* BAB 1 — FULL-SCREEN CINEMATIC PENDOPO SCENE */}
      <section id="opening" className="relative min-h-screen flex items-end pb-16 pt-28 px-5">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: `url('${data.cover_photo}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#160E09] via-[#160E09]/55 to-[#160E09]/70" />
        <div className="relative z-10 max-w-4xl mx-auto w-full text-center space-y-5">
          <div className="flex items-center justify-center gap-4">
            <img src="/themes/jawa/ornaments/wing-left.webp" alt="" className="w-12 sm:w-16 opacity-80" />
            <img src="/themes/jawa/ornaments/gunungan.webp" alt="Gunungan Keraton" className="w-16 sm:w-20" />
            <img src="/themes/jawa/ornaments/wing-right.webp" alt="" className="w-12 sm:w-16 opacity-80" />
          </div>
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#D4AF37]">
            Pawiwahan Agung Keraton Jawa
          </p>
          <h1 className="font-serif text-5xl sm:text-7xl font-semibold tracking-tight text-[#FFF8EC]">
            {data.groom_nickname || data.groom_name.split(' ')[0]}{' '}
            <span className="italic font-normal text-[#D4AF37]">&amp;</span>{' '}
            {data.bride_nickname || data.bride_name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm tracking-[0.25em] uppercase text-[#E5DEC9]/80">
            {formatIndonesianDay(data.akad_date)} • Yogyakarta
          </p>
          <div className="pt-4">
            <a
              href={gcalHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#D4AF37]/50 text-xs text-[#F3E5AB] hover:bg-[#D4AF37]/15 transition"
            >
              <CalendarPlus className="w-4 h-4 text-[#D4AF37]" /> Simpan Tanggal ke Google Calendar
            </a>
          </div>
        </div>
      </section>

      <main className="max-w-5xl mx-auto px-5 sm:px-8 pb-28 space-y-28">
        {/* BAB 2 & 3 — SALAM PEMBUKA & FIRMAN SUCI */}
        {(sec.show_greeting || sec.show_ayah) && (
          <section className="jawa-scene max-w-3xl mx-auto text-center space-y-10 pt-10">
            {sec.show_greeting && (
              <div className="space-y-4">
                {data.religion_mode !== 'general' && (
                  <p className="text-2xl sm:text-3xl font-serif text-[#D4AF37]" dir="rtl">
                    بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                  </p>
                )}
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#FFF8EC]">
                  {data.greeting_title}
                </h2>
                <p className="text-sm sm:text-base text-[#E5DEC9]/80 leading-relaxed">{data.greeting_body}</p>
              </div>
            )}

            {sec.show_ayah && data.religion_mode !== 'general' && (
              <div className="py-10 px-6 sm:px-10 border-y border-[#D4AF37]/30 bg-[#1D120C]/60 space-y-5">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#D4AF37]">
                  {selectedAyah.surah} : Ayat {selectedAyah.ayahNumber}
                </p>
                <p className="text-2xl sm:text-3xl leading-[2.2] font-serif text-[#FFF8EC]" dir="rtl">
                  {selectedAyah.arabic}
                </p>
                <p className="text-sm sm:text-base italic text-[#E5DEC9]/85 leading-relaxed">
                  &ldquo;{selectedAyah.translation}&rdquo;
                </p>
              </div>
            )}
          </section>
        )}

        {/* BAB 4 — PERKENALAN MEMPELAI (EDITORIAL SPLIT) */}
        {sec.show_couple && (
          <section id="mempelai" className="jawa-scene space-y-20">
            <div className="text-center space-y-2">
              <img src="/themes/jawa/ornaments/fringe-band.svg" alt="" className="w-56 mx-auto opacity-75 mb-3" />
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Sang Mempelai</p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold">Mempelai Berbahagia</h2>
            </div>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5">
                <img
                  src={data.groom_photo}
                  alt={data.groom_name}
                  className="w-full h-[400px] object-cover rounded-t-[140px] rounded-b-xl border border-[#D4AF37]/50 shadow-2xl"
                />
              </div>
              <div className="md:col-span-7 space-y-3 md:pl-8">
                <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Calon Mempelai Pria</span>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold">{data.groom_name}</h3>
                {data.groom_bio && <p className="text-sm text-[#E5DEC9]/80 leading-relaxed">{data.groom_bio}</p>}
                <p className="text-xs text-[#D4AF37]/90 pt-3 border-t border-[#D4AF37]/20">{data.groom_parents}</p>
              </div>
            </div>

            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-3 md:pr-8 md:text-right order-2 md:order-1">
                <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Calon Mempelai Wanita</span>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold">{data.bride_name}</h3>
                {data.bride_bio && <p className="text-sm text-[#E5DEC9]/80 leading-relaxed">{data.bride_bio}</p>}
                <p className="text-xs text-[#D4AF37]/90 pt-3 border-t border-[#D4AF37]/20">{data.bride_parents}</p>
              </div>
              <div className="md:col-span-5 order-1 md:order-2">
                <img
                  src={data.bride_photo}
                  alt={data.bride_name}
                  className="w-full h-[400px] object-cover rounded-t-[140px] rounded-b-xl border border-[#D4AF37]/50 shadow-2xl"
                />
              </div>
            </div>
          </section>
        )}

        {/* BAB 5 — SURAT PERSONAL PASANGAN & DOA ORANG TUA (MANUSCRIPT LAYOUT) */}
        <section id="surat" className="jawa-scene space-y-12">
          <div className="text-center space-y-2">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Catatan Hati</p>
            <h2 className="font-serif text-4xl font-semibold">Surat &amp; Doa Restu</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {data.groom_letter && (
              <div className="p-7 sm:p-9 bg-[#22160F]/85 border border-[#D4AF37]/30 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37]">
                  Surat dari {data.groom_nickname || 'Mempelai Pria'}
                </p>
                <p className="font-serif text-lg italic leading-relaxed text-[#F7F3EB]/90">
                  &ldquo;{data.groom_letter}&rdquo;
                </p>
              </div>
            )}
            {data.bride_letter && (
              <div className="p-7 sm:p-9 bg-[#22160F]/85 border border-[#D4AF37]/30 space-y-3">
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37]">
                  Surat dari {data.bride_nickname || 'Mempelai Wanita'}
                </p>
                <p className="font-serif text-lg italic leading-relaxed text-[#F7F3EB]/90">
                  &ldquo;{data.bride_letter}&rdquo;
                </p>
              </div>
            )}
          </div>

          {data.parents_message && (
            <div className="p-8 sm:p-10 border-y border-[#D4AF37]/35 text-center max-w-3xl mx-auto space-y-3">
              <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">Pesan &amp; Doa Kedua Orang Tua</p>
              <p className="font-serif text-xl sm:text-2xl italic leading-relaxed">&ldquo;{data.parents_message}&rdquo;</p>
            </div>
          )}

          <div className="grid md:grid-cols-3 gap-6 text-sm">
            {data.proposal_moment && (
              <div className="border-l-2 border-[#D4AF37]/60 pl-5 space-y-1.5">
                <span className="text-[11px] uppercase tracking-widest text-[#D4AF37]">Momen Lamaran</span>
                <p className="text-[#E5DEC9]/80 leading-relaxed">{data.proposal_moment}</p>
              </div>
            )}
            {data.journey_to_wedding && (
              <div className="border-l-2 border-[#D4AF37]/60 pl-5 space-y-1.5">
                <span className="text-[11px] uppercase tracking-widest text-[#D4AF37]">Perjalanan Menuju Akad</span>
                <p className="text-[#E5DEC9]/80 leading-relaxed">{data.journey_to_wedding}</p>
              </div>
            )}
            {data.future_hopes && (
              <div className="border-l-2 border-[#D4AF37]/60 pl-5 space-y-1.5">
                <span className="text-[11px] uppercase tracking-widest text-[#D4AF37]">Harapan Masa Depan</span>
                <p className="text-[#E5DEC9]/80 leading-relaxed">{data.future_hopes}</p>
              </div>
            )}
          </div>
        </section>

        {/* BAB 6 — OUR LOVE STORY (ASYMMETRIC TIMELINE) */}
        {sec.show_love_story && data.love_story.length > 0 && (
          <section className="jawa-scene space-y-12">
            <div className="text-center space-y-3">
              <img src="/themes/jawa/ornaments/wayang.webp" alt="Wayang Jawa" className="w-16 mx-auto opacity-85" />
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Kisah Cinta</p>
              <h2 className="font-serif text-4xl font-semibold">Jejak Langkah Kami</h2>
            </div>

            <div className="space-y-12">
              {data.love_story.map((item, idx) => (
                <div key={idx} className="grid md:grid-cols-12 gap-6 items-center">
                  <div className={`md:col-span-6 ${idx % 2 === 1 ? 'md:order-2' : ''}`}>
                    {item.photo && (
                      <img
                        src={item.photo}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-64 object-cover rounded-2xl border border-[#D4AF37]/30"
                      />
                    )}
                  </div>
                  <div className={`md:col-span-6 space-y-2 ${idx % 2 === 1 ? 'md:order-1 md:text-right' : ''}`}>
                    <span className="font-serif text-3xl font-bold text-[#D4AF37]">{item.year}</span>
                    <h3 className="font-serif text-2xl font-semibold">{item.title}</h3>
                    <p className="text-sm text-[#E5DEC9]/80 leading-relaxed">{item.story}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BAB 7 — FILOSOFI & TRADISI PERNIKAHAN JAWA (INTERACTIVE EDITORIAL) */}
        {enabledTraditions.length > 0 && (
          <section id="filosofi" className="jawa-scene space-y-10">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Warisan Leluhur</p>
              <h2 className="font-serif text-4xl font-semibold">Filosofi &amp; Tradisi Pernikahan Jawa</h2>
              <p className="text-xs sm:text-sm text-[#E5DEC9]/75 max-w-2xl mx-auto">
                Setiap prosesi adat Jawa mengandung doa dan ajaran luhur bagi kehidupan rumah tangga.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2">
              {enabledTraditions.map((tr, idx) => (
                <button
                  key={tr.id}
                  onClick={() => setActiveTraditionIdx(idx)}
                  className={`px-3.5 py-2 rounded-full text-xs transition ${
                    activeTraditionIdx === idx
                      ? 'bg-[#D4AF37] text-[#0E0B09] font-semibold'
                      : 'bg-[#22160F] border border-[#D4AF37]/30 text-[#F3E5AB]/85 hover:border-[#D4AF37]'
                  }`}
                >
                  {tr.title.split(' &')[0]}
                </button>
              ))}
            </div>

            {activeTradition && (
              <div className="grid md:grid-cols-12 gap-8 items-center bg-[#1D120C]/85 border border-[#D4AF37]/35 p-6 sm:p-8 rounded-3xl">
                <div className="md:col-span-5">
                  <img
                    src={activeTradition.photo}
                    alt={activeTradition.title}
                    className="w-full h-72 object-cover rounded-2xl border border-[#D4AF37]/30"
                  />
                </div>
                <div className="md:col-span-7 space-y-3">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">
                    {activeTradition.javaneseTerm}
                  </span>
                  <h3 className="font-serif text-3xl font-semibold">{activeTradition.title}</h3>
                  <p className="text-sm sm:text-base text-[#E5DEC9]/85 leading-relaxed">{activeTradition.meaning}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* BAB 8 & 9 — COUNTDOWN & DUA LOKASI TERPISAH (AKAD + RESEPSI) */}
        {sec.show_schedule && (
          <section id="acara" className="jawa-scene space-y-14">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Waktu &amp; Tempat</p>
              <h2 className="font-serif text-4xl font-semibold">Rangkaian Acara &amp; Lokasi</h2>
            </div>

            {sec.show_countdown && (
              <div className="max-w-xl mx-auto text-center">
                {countdown.passed ? (
                  <div className="py-6 px-6 border-y border-[#D4AF37]/40">
                    <p className="font-serif text-2xl text-[#D4AF37]">
                      Hari Bahagia Telah Tiba — Terima Kasih Atas Doa Restu Anda
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Hari', val: countdown.days },
                      { label: 'Jam', val: countdown.hours },
                      { label: 'Menit', val: countdown.mins },
                      { label: 'Detik', val: countdown.secs },
                    ].map((c) => (
                      <div key={c.label} className="py-4 bg-[#1E130D]/90 border border-[#D4AF37]/35 rounded-xl">
                        <div className="font-serif text-3xl sm:text-4xl font-bold text-[#D4AF37]">{c.val}</div>
                        <div className="text-[10px] uppercase tracking-widest opacity-75">{c.label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* LOKASI 1: AKAD NIKAH */}
            <div className="grid md:grid-cols-12 gap-6 bg-[#1C120C]/90 border border-[#D4AF37]/35 rounded-3xl overflow-hidden">
              <div className="md:col-span-5 space-y-4 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Lokasi 01 • Prosesi Sakral</span>
                  <h3 className="font-serif text-3xl font-semibold">Akad Nikah</h3>
                  <p className="text-sm flex items-center gap-2"><Calendar className="w-4 h-4 text-[#D4AF37]" /> {formatIndonesianDay(data.akad_date)}</p>
                  <p className="text-sm flex items-center gap-2"><Clock className="w-4 h-4 text-[#D4AF37]" /> {data.akad_time}</p>
                  <p className="text-base font-semibold pt-2">{data.akad_venue}</p>
                  <p className="text-xs text-[#E5DEC9]/75">{data.akad_address}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleCopy(data.akad_address || data.akad_venue, 'akad-addr')}
                    className="px-3.5 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                  >
                    {copiedKey === 'akad-addr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'akad-addr' ? 'Tersalin' : 'Salin Alamat'}
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${akadQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Petunjuk Arah
                  </a>
                </div>
              </div>
              <div className="md:col-span-7 grid grid-rows-2">
                {data.akad_photo && (
                  <img src={data.akad_photo} alt={data.akad_venue} className="w-full h-48 object-cover" />
                )}
                <iframe
                  title="Peta Lokasi Akad Nikah"
                  src={`https://maps.google.com/maps?q=${akadQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-48 border-0"
                  loading="lazy"
                />
              </div>
            </div>

            {/* LOKASI 2: RESEPSI PERNIKAHAN */}
            <div className="grid md:grid-cols-12 gap-6 bg-[#1C120C]/90 border border-[#D4AF37]/35 rounded-3xl overflow-hidden">
              <div className="md:col-span-5 space-y-4 p-6 sm:p-8 flex flex-col justify-between">
                <div className="space-y-3">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#D4AF37]">Lokasi 02 • Perjamuan Agung</span>
                  <h3 className="font-serif text-3xl font-semibold">Resepsi Pernikahan</h3>
                  <p className="text-sm flex items-center gap-2"><Calendar className="w-4 h-4 text-[#D4AF37]" /> {formatIndonesianDay(data.resepsi_date)}</p>
                  <p className="text-sm flex items-center gap-2"><Clock className="w-4 h-4 text-[#D4AF37]" /> {data.resepsi_time}</p>
                  <p className="text-base font-semibold pt-2">{data.resepsi_venue}</p>
                  <p className="text-xs text-[#E5DEC9]/75">{data.resepsi_address}</p>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <button
                    onClick={() => handleCopy(data.resepsi_address || data.resepsi_venue, 'resepsi-addr')}
                    className="px-3.5 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                  >
                    {copiedKey === 'resepsi-addr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === 'resepsi-addr' ? 'Tersalin' : 'Salin Alamat'}
                  </button>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${resepsiQuery}`}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Petunjuk Arah
                  </a>
                </div>
              </div>
              <div className="md:col-span-7 grid grid-rows-2">
                {data.resepsi_photo && (
                  <img src={data.resepsi_photo} alt={data.resepsi_venue} className="w-full h-48 object-cover" />
                )}
                <iframe
                  title="Peta Lokasi Resepsi"
                  src={`https://maps.google.com/maps?q=${resepsiQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                  className="w-full h-48 border-0"
                  loading="lazy"
                />
              </div>
            </div>
          </section>
        )}

        {/* BAB 10 — GALERI MASONRY FULLSCREEN & VIDEO */}
        {sec.show_gallery && data.gallery_photos.length > 0 && (
          <section id="galeri" className="jawa-scene space-y-8">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Rekam Kenangan</p>
              <h2 className="font-serif text-4xl font-semibold">Galeri Adat Jawa</h2>
            </div>

            {data.video_url && (
              <div className="rounded-3xl overflow-hidden border border-[#D4AF37]/35">
                <video src={data.video_url} controls className="w-full max-h-[460px] object-cover" />
              </div>
            )}

            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {data.gallery_photos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxIdx(idx)}
                  className="block w-full overflow-hidden rounded-2xl border border-[#D4AF37]/25 group"
                >
                  <img
                    src={url}
                    alt={`Galeri Jawa ${idx + 1}`}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      idx % 2 === 0 ? 'h-60' : 'h-80'
                    }`}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* BAB 11 — DRESS CODE & FAQ TAMU */}
        <section className="jawa-scene space-y-12">
          {sec.show_dress_code && data.dress_code && (
            <div className="text-center max-w-xl mx-auto space-y-4 py-8 border-y border-[#D4AF37]/30">
              <p className="text-[11px] uppercase tracking-[0.3em] text-[#D4AF37]">Dress Code</p>
              <h3 className="font-serif text-3xl font-semibold">{data.dress_code.title}</h3>
              <p className="text-sm text-[#E5DEC9]/80">{data.dress_code.description}</p>
              <div className="flex justify-center gap-3 pt-2">
                {data.dress_code.colors.map((hex) => (
                  <span key={hex} className="w-9 h-9 rounded-full border border-white/25" style={{ backgroundColor: hex }} />
                ))}
              </div>
            </div>
          )}

          {data.guest_faqs && data.guest_faqs.length > 0 && (
            <div className="max-w-2xl mx-auto space-y-3">
              <h3 className="font-serif text-3xl text-center font-semibold mb-4">Informasi Tamu (FAQ)</h3>
              {data.guest_faqs.map((faq, idx) => (
                <div key={idx} className="border border-[#D4AF37]/30 rounded-2xl bg-[#1D120C]/80 overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full px-5 py-4 text-left flex justify-between items-center text-sm font-medium text-[#F3E5AB]"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 text-[#D4AF37] transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && <div className="px-5 pb-4 text-xs sm:text-sm text-[#E5DEC9]/80">{faq.a}</div>}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* BAB 12 — WEDDING GIFT (BERLABEL DEMO JIKA DEMO) */}
        {sec.show_gift && (
          <section className="jawa-scene text-center max-w-2xl mx-auto space-y-5">
            <Gift className="w-8 h-8 mx-auto text-[#D4AF37]" />
            <h2 className="font-serif text-4xl font-semibold">Tanda Kasih {isDemo && '(CONTOH DEMO)'}</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {data.bank_accounts.map((acc, idx) => (
                <div key={idx} className="p-6 rounded-2xl border border-[#D4AF37]/35 bg-[#1D120C]/85 space-y-2">
                  <div className="text-xs uppercase tracking-widest text-[#D4AF37]">{acc.bank}</div>
                  <div className="text-xl font-mono tracking-wider">{acc.number}</div>
                  <div className="text-xs opacity-75">a.n. {acc.holder}</div>
                  <button
                    onClick={() => handleCopy(acc.number, `bank-${idx}`)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs px-4 py-1.5 rounded-full border border-[#D4AF37]/50"
                  >
                    {copiedKey === `bank-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedKey === `bank-${idx}` ? 'Tersalin' : 'Salin Rekening'}
                  </button>
                </div>
              ))}
            </div>
            {data.qris_url && (
              <img src={data.qris_url} alt="QRIS" className="w-48 h-48 mx-auto rounded-2xl border border-[#D4AF37]/40 object-contain bg-white p-2" />
            )}
            {data.gift_address && <p className="text-xs text-[#E5DEC9]/75">{data.gift_address}</p>}
          </section>
        )}

        {/* BAB 13 & 14 — RSVP & BUKU TAMU DIGITAL */}
        {(sec.show_rsvp || sec.show_wishes) && (
          <section id="rsvp" className="jawa-scene max-w-2xl mx-auto space-y-8">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Doa &amp; Konfirmasi</p>
              <h2 className="font-serif text-4xl font-semibold">RSVP &amp; Buku Tamu Digital</h2>
            </div>

            {sec.show_rsvp && (
              <form onSubmit={handleRsvpSubmit} className="p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/40 bg-[#1D120C]/90 space-y-4">
                <input
                  type="text"
                  placeholder="Nama Lengkap Anda"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={attendance}
                    onChange={(e) => setAttendance(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                    className="px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm"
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
                    className="px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm"
                  />
                </div>
                <textarea
                  rows={3}
                  placeholder="Tuliskan doa dan ucapan hangat..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm bg-[#D4AF37] text-[#0E0B09] flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
                </button>
              </form>
            )}

            {sec.show_wishes && (
              <div className="space-y-4">
                {rsvps.slice(0, wishesLimit).map((r) => (
                  <motion.div
                    key={r.rsvp_id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-5 border-l-2 border-[#D4AF37] bg-[#1D120C]/75"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-serif text-lg font-semibold text-[#F3E5AB]">{r.guest_name}</span>
                      <span className="text-[10px] uppercase px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">
                        {r.attendance} • {r.guests_count} tamu
                      </span>
                    </div>
                    <p className="text-sm text-[#E5DEC9]/80">{r.message}</p>
                  </motion.div>
                ))}
                {rsvps.length > wishesLimit && (
                  <div className="text-center">
                    <button
                      onClick={() => setWishesLimit((prev) => prev + 6)}
                      className="px-6 py-2 rounded-full border border-[#D4AF37]/50 text-xs text-[#F3E5AB]"
                    >
                      Lihat Ucapan Lainnya ({rsvps.length - wishesLimit})
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </main>

      {/* BAB 15 — PENUTUP EMOSIONAL FULL-WIDTH PHOTOGRAPHY */}
      <footer className="relative py-24 px-5 text-center overflow-hidden border-t border-[#D4AF37]/30">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/themes/jawa/photos/footer.webp')` }}
        />
        <div className="relative z-10 max-w-xl mx-auto space-y-5">
          <img src="/themes/jawa/ornaments/gunungan.webp" alt="Gunungan Penutup" className="w-16 mx-auto opacity-90" />
          <p className="text-sm sm:text-base text-[#E5DEC9]/90 leading-relaxed">{data.closing_message}</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold text-[#D4AF37]">
            {data.groom_nickname || data.groom_name.split(' ')[0]} &amp;{' '}
            {data.bride_nickname || data.bride_name.split(' ')[0]}
          </p>
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#E5DEC9]/60">
            SHINE MOMENT • Royal Javanese Heritage
          </p>
        </div>
      </footer>

      {/* FULLSCREEN LIGHTBOX MODAL */}
      {lightboxIdx !== null && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxIdx(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx - 1 + data.gallery_photos.length) % data.gallery_photos.length);
            }}
            className="absolute left-4 p-2 rounded-full bg-white/10 text-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <img
            src={data.gallery_photos[lightboxIdx]}
            alt="Fullscreen Preview"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] max-w-[90vw] rounded-xl object-contain"
          />
          <button
            onClick={(e) => {
              e.stopPropagation();
              setLightboxIdx((lightboxIdx + 1) % data.gallery_photos.length);
            }}
            className="absolute right-4 p-2 rounded-full bg-white/10 text-white"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      )}
    </div>
  );
}
