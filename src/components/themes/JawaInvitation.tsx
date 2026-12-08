'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  MapPin,
  Copy,
  Check,
  Music,
  VolumeX,
  Camera,
  Navigation,
  X,
  ArrowUp,
  ChevronDown,
  CalendarPlus,
  ChevronLeft,
  ChevronRight,
  Send,
} from 'lucide-react';
import { InvitationData, InvitationTheme, RSVP } from '@/types';
import { QURAN_AYAT_OPTIONS } from '@/lib/quranAyat';
import { JAVANESE_TRADITIONS } from '@/lib/javaneseTraditions';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  eventId: string;
  theme: InvitationTheme;
  data: InvitationData;
  isDemo?: boolean;
  guestTitle?: string;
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
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${cleanDate}T080000/${cleanDate}T150000`,
    details,
    location: venue,
    ctz: 'Asia/Jakarta',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export default function JawaInvitation({
  eventId,
  theme,
  data,
  isDemo = false,
  guestTitle,
  initialRsvps = [],
}: Props) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeStoryPhoto, setActiveStoryPhoto] = useState(
    data.love_story[0]?.photo || '/themes/jawa/photos/story-1.jpg'
  );
  const [activeTraditionIdx, setActiveTraditionIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [showBackTop, setShowBackTop] = useState(false);

  const [rsvps, setRsvps] = useState<RSVP[]>(initialRsvps.filter((r) => !r.is_hidden));
  const [wishesLimit, setWishesLimit] = useState(4);
  const [guestName, setGuestName] = useState(guestTitle || '');
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestsCount, setGuestsCount] = useState(2);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [rsvpSentMsg, setRsvpSentMsg] = useState('');

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0, passed: false });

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

  const groomFirst = data.groom_nickname || data.groom_name.split(' ')[0];
  const brideFirst = data.bride_nickname || data.bride_name.split(' ')[0];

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
    const onScroll = () => setShowBackTop(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!opened || !rootRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.chapter-reveal').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.95,
            ease: 'power2.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          }
        );
      });
    }, rootRef);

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
    setRsvpSentMsg('');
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
        setMessage('');
        setRsvpSentMsg('Terima kasih, konfirmasi dan doa Anda telah tercatat.');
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
    `Pernikahan ${groomFirst} & ${brideFirst}`,
    data.akad_date || '2027-06-14',
    data.resepsi_venue,
    `Akad Nikah: ${data.akad_venue} (${data.akad_time}) | Resepsi: ${data.resepsi_venue} (${data.resepsi_time})`
  );

  return (
    <div ref={rootRef} className="min-h-screen bg-[#160E09] text-[#F5EAD7] overflow-x-hidden">
      <audio ref={audioRef} src={data.music_url || '/themes/jawa/audio/gending.mp3'} loop />

      {/* DEMO NOTICE BAR */}
      {isDemo && (
        <div className="fixed top-0 inset-x-0 z-50 bg-[#120B07]/90 backdrop-blur-md border-b border-[#C5A059]/30 px-4 py-2 flex items-center justify-between">
          <span className="text-[11px] sm:text-xs tracking-wider text-[#E5DEC9]">
            DEMO • <strong className="text-[#D4AF37]">{theme.name}</strong> (Adat Jawa)
          </span>
          <Link
            href={`/order?theme=${theme.theme_id}`}
            className="px-4 py-1.5 rounded-full bg-[#D4AF37] text-[#120B07] text-xs font-semibold hover:opacity-90 transition"
          >
            Gunakan Tema Ini
          </Link>
        </div>
      )}

      {/* BAB 01 — THE ROYAL OPENING GATE (GEBYOK & GUNUNGAN) */}
      <AnimatePresence>
        {!opened && (
          <motion.div
            exit={{ opacity: 0, scale: 1.06 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-40 flex items-center justify-center p-6 text-center bg-[#140C08]"
          >
            <div
              className="absolute inset-0 bg-cover bg-center opacity-30"
              style={{ backgroundImage: `url('${data.cover_photo}')` }}
            />
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage: 'url("/themes/jawa/patterns/batik.svg")',
                backgroundSize: '260px',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#140C08]/75 via-[#140C08]/45 to-[#140C08]" />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1 }}
              className="relative z-10 max-w-lg w-full px-6 py-12 space-y-6"
            >
              <div className="flex items-center justify-center gap-4">
                <img src="/themes/jawa/ornaments/wing-left.webp" alt="" className="w-12 sm:w-14 opacity-80" />
                <img
                  src="/themes/jawa/ornaments/gunungan.webp"
                  alt="Gunungan Keraton Jawa"
                  className="w-24 sm:w-28 drop-shadow-[0_0_25px_rgba(212,175,55,0.35)]"
                />
                <img src="/themes/jawa/ornaments/wing-right.webp" alt="" className="w-12 sm:w-14 opacity-80" />
              </div>

              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.38em] text-[#D4AF37]">
                  Pawiwahan Agung
                </p>
                <h1 className="font-serif text-5xl sm:text-6xl font-semibold text-[#FFF7E8] tracking-tight">
                  {groomFirst} <span className="italic font-normal text-[#D4AF37]">&amp;</span> {brideFirst}
                </h1>
                <p className="text-xs tracking-[0.25em] uppercase text-[#E5DEC9]/75 pt-1">
                  {formatIndonesianDay(data.akad_date)}
                </p>
              </div>

              {guestTitle && (
                <div className="pt-2 space-y-1">
                  <p className="text-[11px] uppercase tracking-widest text-[#E5DEC9]/65">
                    Kepada Yth. Bapak/Ibu/Saudara/i
                  </p>
                  <p className="font-serif text-xl text-[#F3E5AB]">{guestTitle}</p>
                </div>
              )}

              <div className="pt-4">
                <button
                  onClick={() => {
                    setOpened(true);
                    setMusicOn(true);
                    audioRef.current?.play().catch(() => {});
                  }}
                  className="px-9 py-3.5 rounded-full bg-[#D4AF37] text-[#140C08] text-xs sm:text-sm font-semibold tracking-wider uppercase hover:bg-[#E4C25B] transition shadow-2xl"
                >
                  Buka Undangan
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUBTLE CHAPTER NAVIGATION & AUDIO/BACK-TO-TOP */}
      {opened && (
        <>
          <nav className="hidden xl:flex fixed left-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-3 text-[10px] tracking-[0.25em] uppercase mix-blend-difference text-white/70">
            {[
              ['#bab-opening', '01 Opening'],
              ['#bab-couple', '02 Mempelai'],
              ['#bab-story', '03 Kisah'],
              ['#bab-heritage', '04 Budaya'],
              ['#bab-celebration', '05 Acara'],
              ['#bab-memories', '06 Kenangan'],
              ['#bab-finale', '07 Penutup'],
            ].map(([href, label]) => (
              <a key={href} href={href} className="hover:text-[#D4AF37] transition">
                {label}
              </a>
            ))}
          </nav>

          <div className="fixed bottom-5 right-5 z-40 flex flex-col gap-2.5">
            {showBackTop && (
              <button
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="w-10 h-10 rounded-full bg-[#1C120B]/85 backdrop-blur-md border border-[#D4AF37]/40 text-[#F3E5AB] flex items-center justify-center shadow-lg"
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
              className="w-10 h-10 rounded-full bg-[#1C120B]/85 backdrop-blur-md border border-[#D4AF37]/50 text-[#F3E5AB] flex items-center justify-center shadow-lg"
              title="Musik Gending"
            >
              {musicOn ? <Music className="w-4 h-4 animate-pulse" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <Link
              href={`/photobooth/${eventId}`}
              className="w-10 h-10 rounded-full bg-[#D4AF37] text-[#140C08] flex items-center justify-center shadow-lg"
              title="Virtual Photobooth"
            >
              <Camera className="w-4 h-4" />
            </Link>
          </div>
        </>
      )}

      {/* ========================================================= */}
      {/* BAB 01 — ARRIVAL IN THE PENDOPO (FULLSCREEN CINEMA)       */}
      {/* ========================================================= */}
      <section id="bab-opening" className="relative min-h-screen flex items-end pb-20 pt-28 px-6">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${data.cover_photo}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#160E09] via-[#160E09]/40 to-[#160E09]/60" />

        <div className="relative z-10 max-w-5xl mx-auto w-full flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-3">
            <p className="text-[11px] uppercase tracking-[0.38em] text-[#D4AF37]">
              Bab 01 — The Royal Opening
            </p>
            <h2 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-semibold text-[#FFF8EC] leading-[0.95]">
              {groomFirst}
              <br />
              <span className="italic font-normal text-[#D4AF37]">&amp;</span> {brideFirst}
            </h2>
          </div>
          <div className="space-y-4 md:text-right">
            <p className="text-xs sm:text-sm tracking-[0.25em] uppercase text-[#E5DEC9]">
              {formatIndonesianDay(data.akad_date)}
            </p>
            <p className="text-xs text-[#E5DEC9]/75">Yogyakarta, Indonesia</p>
            <a
              href={gcalHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#D4AF37]/60 text-xs text-[#F3E5AB] hover:bg-[#D4AF37]/15 transition"
            >
              <CalendarPlus className="w-3.5 h-3.5 text-[#D4AF37]" /> Simpan Tanggal
            </a>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* BAB 02 — THE COUPLE (WARM IVORY EDITORIAL MANUSCRIPT)     */}
      {/* ========================================================= */}
      <section id="bab-couple" className="bg-[#F4EDE1] text-[#2A1D15] py-28 px-6">
        <div className="max-w-5xl mx-auto space-y-28">
          {/* Salam & Ayat — Quiet Reverent Typography */}
          {(sec.show_greeting || sec.show_ayah) && (
            <div className="chapter-reveal max-w-3xl mx-auto text-center space-y-10">
              {sec.show_greeting && (
                <div className="space-y-4">
                  {data.religion_mode !== 'general' && (
                    <p className="text-2xl sm:text-3xl font-serif text-[#7A5A2B]" dir="rtl">
                      بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                    </p>
                  )}
                  <h2 className="font-serif text-3xl sm:text-4xl font-semibold">{data.greeting_title}</h2>
                  <p className="text-sm sm:text-base text-[#4A382B] leading-relaxed">{data.greeting_body}</p>
                </div>
              )}

              {sec.show_ayah && data.religion_mode !== 'general' && (
                <div className="pt-8 border-t border-[#2A1D15]/15 space-y-5">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#8C6A36]">
                    {selectedAyah.surah} : Ayat {selectedAyah.ayahNumber}
                  </p>
                  <p className="text-2xl sm:text-3xl leading-[2.2] font-serif text-[#2A1D15]" dir="rtl">
                    {selectedAyah.arabic}
                  </p>
                  <p className="text-sm sm:text-base italic text-[#4A382B] leading-relaxed">
                    &ldquo;{selectedAyah.translation}&rdquo;
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Editorial Couple Portraits — Zero Boxes */}
          {sec.show_couple && (
            <div className="space-y-24">
              {/* Groom Editorial */}
              <div className="chapter-reveal grid md:grid-cols-12 gap-10 items-center">
                <div className="md:col-span-6">
                  <img
                    src={data.groom_photo}
                    alt={data.groom_name}
                    loading="lazy"
                    className="w-full h-[460px] sm:h-[540px] object-cover"
                  />
                </div>
                <div className="md:col-span-6 md:pl-8 space-y-4">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#8C6A36]">Mempelai Pria</p>
                  <h3 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
                    {data.groom_name}
                  </h3>
                  {data.groom_bio && (
                    <p className="text-sm sm:text-base text-[#4A382B] leading-relaxed">{data.groom_bio}</p>
                  )}
                  <p className="text-xs sm:text-sm text-[#6E5644] pt-4 border-t border-[#2A1D15]/15">
                    {data.groom_parents}
                  </p>
                </div>
              </div>

              {/* Bride Editorial */}
              <div className="chapter-reveal grid md:grid-cols-12 gap-10 items-center">
                <div className="md:col-span-6 md:pr-8 md:text-right space-y-4 order-2 md:order-1">
                  <p className="text-[11px] uppercase tracking-[0.3em] text-[#8C6A36]">Mempelai Wanita</p>
                  <h3 className="font-serif text-4xl sm:text-5xl font-semibold leading-tight">
                    {data.bride_name}
                  </h3>
                  {data.bride_bio && (
                    <p className="text-sm sm:text-base text-[#4A382B] leading-relaxed">{data.bride_bio}</p>
                  )}
                  <p className="text-xs sm:text-sm text-[#6E5644] pt-4 border-t border-[#2A1D15]/15">
                    {data.bride_parents}
                  </p>
                </div>
                <div className="md:col-span-6 order-1 md:order-2">
                  <img
                    src={data.bride_photo}
                    alt={data.bride_name}
                    loading="lazy"
                    className="w-full h-[460px] sm:h-[540px] object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* BAB 03 — OUR STORY (STICKY STORYTELLING + LETTERS)        */}
      {/* ========================================================= */}
      <section id="bab-story" className="bg-[#1C120C] text-[#F5EAD7] py-28 px-6">
        <div className="max-w-5xl mx-auto space-y-24">
          <div className="chapter-reveal space-y-2 max-w-xl">
            <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Bab 03 — Our Story</p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold">Perjalanan Menuju Satu Atap</h2>
          </div>

          {/* Sticky Photo + Narrative Scroll */}
          {sec.show_love_story && data.love_story.length > 0 && (
            <div className="grid md:grid-cols-12 gap-10 items-start">
              <div className="md:col-span-6 md:sticky md:top-24">
                <img
                  src={activeStoryPhoto}
                  alt="Love Story Visual"
                  className="w-full h-[380px] sm:h-[480px] object-cover transition-all duration-500"
                />
              </div>
              <div className="md:col-span-6 space-y-14 py-4">
                {data.love_story.map((item, idx) => (
                  <div
                    key={idx}
                    onMouseEnter={() => item.photo && setActiveStoryPhoto(item.photo)}
                    onClick={() => item.photo && setActiveStoryPhoto(item.photo)}
                    className="chapter-reveal cursor-pointer border-l border-[#D4AF37]/40 pl-6 space-y-2 hover:border-[#D4AF37] transition"
                  >
                    <span className="font-serif text-2xl text-[#D4AF37]">{item.year}</span>
                    <h3 className="font-serif text-2xl sm:text-3xl font-semibold">{item.title}</h3>
                    <p className="text-sm text-[#E5DEC9]/80 leading-relaxed">{item.story}</p>
                    {item.photo && (
                      <img
                        src={item.photo}
                        alt={item.title}
                        loading="lazy"
                        className="md:hidden w-full h-56 object-cover mt-3"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Personal Letters & Parents Blessing — Open Editorial Typography */}
          <div className="chapter-reveal pt-12 border-t border-[#D4AF37]/20 grid md:grid-cols-2 gap-12">
            {data.groom_letter && (
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">
                  Catatan {groomFirst}
                </p>
                <p className="font-serif text-xl italic leading-relaxed text-[#FFF7E8]">
                  &ldquo;{data.groom_letter}&rdquo;
                </p>
              </div>
            )}
            {data.bride_letter && (
              <div className="space-y-3">
                <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">
                  Catatan {brideFirst}
                </p>
                <p className="font-serif text-xl italic leading-relaxed text-[#FFF7E8]">
                  &ldquo;{data.bride_letter}&rdquo;
                </p>
              </div>
            )}
          </div>

          {data.parents_message && (
            <div className="chapter-reveal max-w-3xl mx-auto text-center py-8 space-y-3">
              <p className="text-[11px] uppercase tracking-[0.3em] text-[#D4AF37]">Restu Kedua Orang Tua</p>
              <p className="font-serif text-2xl sm:text-3xl italic leading-relaxed text-[#F5EAD7]">
                &ldquo;{data.parents_message}&rdquo;
              </p>
            </div>
          )}

          {(data.proposal_moment || data.future_hopes) && (
            <div className="chapter-reveal grid md:grid-cols-2 gap-10 text-sm text-[#E5DEC9]/80 leading-relaxed">
              {data.proposal_moment && (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37]">Momen Lamaran</p>
                  <p>{data.proposal_moment}</p>
                </div>
              )}
              {data.future_hopes && (
                <div className="space-y-2">
                  <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37]">Harapan Kami</p>
                  <p>{data.future_hopes}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* BAB 04 — THE JAVANESE HERITAGE (CULTURAL EDITORIAL)       */}
      {/* ========================================================= */}
      {enabledTraditions.length > 0 && (
        <section id="bab-heritage" className="bg-[#EFE7D8] text-[#261B13] py-28 px-6">
          <div className="max-w-5xl mx-auto space-y-20">
            <div className="chapter-reveal max-w-2xl space-y-3">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#8C6A36]">
                Bab 04 — The Javanese Heritage
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold">
                Makna &amp; Tata Cara Adat Jawa
              </h2>
              <p className="text-sm sm:text-base text-[#4A382B] leading-relaxed">
                Rangkaian prosesi yang kami jalani berakar pada nilai keselarasan, bakti kepada orang tua, dan doa keselamatan.
              </p>
            </div>

            {/* Full-Width Cultural Photography Moment */}
            <div className="chapter-reveal grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7">
                <img
                  src="/themes/jawa/photos/slide-2.jpg"
                  alt="Prosesi Adat Jawa"
                  loading="lazy"
                  className="w-full h-[380px] sm:h-[460px] object-cover"
                />
              </div>
              <div className="md:col-span-5 space-y-4">
                <img src="/themes/jawa/ornaments/wayang.webp" alt="Wayang Kulit" className="w-16 opacity-80" />
                <p className="text-[11px] uppercase tracking-[0.25em] text-[#8C6A36]">Laku Budaya</p>
                <h3 className="font-serif text-3xl font-semibold">Harmoni Tradisi &amp; Doa</h3>
                <p className="text-sm text-[#4A382B] leading-relaxed">
                  Dari penyucian diri pada Siraman hingga ikrar bakti dalam Sungkeman, setiap detail busana Paes Ageng, kain Batik Sido Mukti, dan ronce melati memancarkan harapan baik.
                </p>
              </div>
            </div>

            {/* Interactive Cultural Folio */}
            <div className="chapter-reveal space-y-8 pt-6 border-t border-[#261B13]/15">
              <div className="flex flex-wrap gap-x-6 gap-y-2 border-b border-[#261B13]/15 pb-4">
                {enabledTraditions.map((tr, idx) => (
                  <button
                    key={tr.id}
                    onClick={() => setActiveTraditionIdx(idx)}
                    className={`text-xs sm:text-sm pb-1 transition ${
                      activeTraditionIdx === idx
                        ? 'font-semibold text-[#261B13] border-b-2 border-[#8C6A36]'
                        : 'text-[#6E5644] hover:text-[#261B13]'
                    }`}
                  >
                    {tr.title.split(' &')[0]}
                  </button>
                ))}
              </div>

              {activeTradition && (
                <div className="grid md:grid-cols-12 gap-8 items-center">
                  <div className="md:col-span-5">
                    <img
                      src={activeTradition.photo}
                      alt={activeTradition.title}
                      className="w-full h-80 object-cover"
                    />
                  </div>
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.28em] text-[#8C6A36]">
                      {activeTradition.javaneseTerm}
                    </p>
                    <h3 className="font-serif text-3xl sm:text-4xl font-semibold">{activeTradition.title}</h3>
                    <p className="text-sm sm:text-base text-[#4A382B] leading-relaxed">{activeTradition.meaning}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* BAB 05 — THE CELEBRATION (COUNTDOWN, AKAD, RESEPSI, MAPS) */}
      {/* ========================================================= */}
      {sec.show_schedule && (
        <section id="bab-celebration" className="bg-[#140D09] text-[#F5EAD7] py-28 px-6">
          <div className="max-w-5xl mx-auto space-y-24">
            <div className="chapter-reveal text-center space-y-3">
              <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">
                Bab 05 — The Celebration
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold">Waktu &amp; Tempat Bahagia</h2>
            </div>

            {/* Countdown */}
            {sec.show_countdown && (
              <div className="chapter-reveal max-w-2xl mx-auto text-center">
                {countdown.passed ? (
                  <p className="font-serif text-2xl sm:text-3xl text-[#D4AF37]">
                    Hari Bahagia Telah Berlangsung — Terima Kasih Atas Doa Restu Anda
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-4 border-y border-[#D4AF37]/25 py-8">
                    {[
                      { label: 'Hari', val: countdown.days },
                      { label: 'Jam', val: countdown.hours },
                      { label: 'Menit', val: countdown.mins },
                      { label: 'Detik', val: countdown.secs },
                    ].map((c) => (
                      <div key={c.label}>
                        <div className="font-serif text-4xl sm:text-5xl font-semibold text-[#D4AF37]">
                          {String(c.val).padStart(2, '0')}
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.25em] text-[#E5DEC9]/70 mt-1">
                          {c.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Venue 1: Akad Nikah */}
            <div className="chapter-reveal space-y-6">
              <div className="grid md:grid-cols-12 gap-8 items-end">
                <div className="md:col-span-5 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">01 • Prosesi Ijab Kabul</p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold">Akad Nikah</h3>
                  <p className="text-sm text-[#E5DEC9]/85">{formatIndonesianDay(data.akad_date)}</p>
                  <p className="text-sm text-[#D4AF37]">{data.akad_time}</p>
                  <p className="text-base font-medium pt-2">{data.akad_venue}</p>
                  <p className="text-xs text-[#E5DEC9]/70 leading-relaxed">{data.akad_address}</p>
                  <div className="flex flex-wrap gap-2.5 pt-3">
                    <button
                      onClick={() => handleCopy(data.akad_address || data.akad_venue, 'akad-addr')}
                      className="px-4 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                    >
                      {copiedKey === 'akad-addr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 'akad-addr' ? 'Tersalin' : 'Salin Alamat'}
                    </button>
                    <a
                      href={data.akad_maps_url || `https://maps.google.com/?q=${akadQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5" /> Buka Maps
                    </a>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${akadQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#140D09] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Petunjuk Arah
                    </a>
                  </div>
                </div>
                <div className="md:col-span-7 grid sm:grid-cols-2 gap-4">
                  {data.akad_photo && (
                    <img src={data.akad_photo} alt={data.akad_venue} loading="lazy" className="w-full h-64 object-cover" />
                  )}
                  <iframe
                    title="Peta Lokasi Akad Nikah"
                    src={`https://maps.google.com/maps?q=${akadQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                    className="w-full h-64 border-0"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {/* Venue 2: Resepsi Pernikahan */}
            <div className="chapter-reveal space-y-6 pt-12 border-t border-[#D4AF37]/20">
              <div className="grid md:grid-cols-12 gap-8 items-end">
                <div className="md:col-span-5 space-y-3">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">02 • Perjamuan Agung</p>
                  <h3 className="font-serif text-3xl sm:text-4xl font-semibold">Resepsi Pernikahan</h3>
                  <p className="text-sm text-[#E5DEC9]/85">{formatIndonesianDay(data.resepsi_date)}</p>
                  <p className="text-sm text-[#D4AF37]">{data.resepsi_time}</p>
                  <p className="text-base font-medium pt-2">{data.resepsi_venue}</p>
                  <p className="text-xs text-[#E5DEC9]/70 leading-relaxed">{data.resepsi_address}</p>
                  <div className="flex flex-wrap gap-2.5 pt-3">
                    <button
                      onClick={() => handleCopy(data.resepsi_address || data.resepsi_venue, 'resepsi-addr')}
                      className="px-4 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                    >
                      {copiedKey === 'resepsi-addr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === 'resepsi-addr' ? 'Tersalin' : 'Salin Alamat'}
                    </button>
                    <a
                      href={data.resepsi_maps_url || `https://maps.google.com/?q=${resepsiQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                    >
                      <MapPin className="w-3.5 h-3.5" /> Buka Maps
                    </a>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${resepsiQuery}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-4 py-2 rounded-full bg-[#D4AF37] text-[#140D09] text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Navigation className="w-3.5 h-3.5" /> Petunjuk Arah
                    </a>
                  </div>
                </div>
                <div className="md:col-span-7 grid sm:grid-cols-2 gap-4">
                  {data.resepsi_photo && (
                    <img src={data.resepsi_photo} alt={data.resepsi_venue} loading="lazy" className="w-full h-64 object-cover" />
                  )}
                  <iframe
                    title="Peta Lokasi Resepsi"
                    src={`https://maps.google.com/maps?q=${resepsiQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                    className="w-full h-64 border-0"
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            {/* Dress Code (Optional) */}
            {sec.show_dress_code && data.dress_code && (
              <div className="chapter-reveal pt-10 border-t border-[#D4AF37]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="space-y-1 max-w-lg">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[#D4AF37]">Dress Code</p>
                  <h4 className="font-serif text-2xl font-semibold">{data.dress_code.title}</h4>
                  <p className="text-xs sm:text-sm text-[#E5DEC9]/75">{data.dress_code.description}</p>
                </div>
                <div className="flex gap-3">
                  {data.dress_code.colors.map((hex) => (
                    <span key={hex} className="w-9 h-9 rounded-full border border-white/25" style={{ backgroundColor: hex }} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* ========================================================= */}
      {/* BAB 06 — THE MEMORIES (GALLERY, GIFT, RSVP & GUESTBOOK)   */}
      {/* ========================================================= */}
      <section id="bab-memories" className="bg-[#F4EDE1] text-[#2A1D15] py-28 px-6">
        <div className="max-w-5xl mx-auto space-y-24">
          {/* Editorial Gallery */}
          {sec.show_gallery && data.gallery_photos.length > 0 && (
            <div className="chapter-reveal space-y-10">
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-[0.35em] text-[#8C6A36]">Bab 06 — The Memories</p>
                <h2 className="font-serif text-4xl sm:text-5xl font-semibold">Galeri Kenangan</h2>
              </div>

              {data.video_url && (
                <video src={data.video_url} controls className="w-full max-h-[480px] object-cover" />
              )}

              <div className="columns-2 md:columns-3 gap-4 space-y-4">
                {data.gallery_photos.map((url, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLightboxIdx(idx)}
                    className="block w-full overflow-hidden group"
                  >
                    <img
                      src={url}
                      alt={`Kenangan ${idx + 1}`}
                      loading="lazy"
                      className={`w-full object-cover transition-transform duration-700 group-hover:scale-105 ${
                        idx % 3 === 0 ? 'h-80' : 'h-60'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* FAQ Tamu */}
          {data.guest_faqs && data.guest_faqs.length > 0 && (
            <div className="chapter-reveal max-w-3xl mx-auto space-y-4">
              <h3 className="font-serif text-3xl font-semibold text-center pb-2">Informasi Untuk Tamu</h3>
              {data.guest_faqs.map((faq, idx) => (
                <div key={idx} className="border-b border-[#2A1D15]/15">
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full py-4 text-left flex justify-between items-center text-sm sm:text-base font-medium"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown className={`w-4 h-4 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
                  </button>
                  {openFaq === idx && <p className="pb-4 text-xs sm:text-sm text-[#4A382B]">{faq.a}</p>}
                </div>
              ))}
            </div>
          )}

          {/* Wedding Gift */}
          {sec.show_gift && (
            <div className="chapter-reveal max-w-2xl mx-auto text-center space-y-6">
              <h3 className="font-serif text-3xl sm:text-4xl font-semibold">
                Tanda Kasih {isDemo && '(CONTOH DEMO)'}
              </h3>
              <p className="text-sm text-[#4A382B]">
                Kehadiran dan doa restu Anda adalah anugerah terbesar bagi kami.
              </p>
              <div className="grid sm:grid-cols-2 gap-6 text-left pt-2">
                {data.bank_accounts.map((acc, idx) => (
                  <div key={idx} className="p-6 border border-[#2A1D15]/20 space-y-2">
                    <p className="text-[11px] uppercase tracking-widest text-[#8C6A36]">{acc.bank}</p>
                    <p className="text-xl font-mono">{acc.number}</p>
                    <p className="text-xs text-[#4A382B]">a.n. {acc.holder}</p>
                    <button
                      onClick={() => handleCopy(acc.number, `bank-${idx}`)}
                      className="mt-2 inline-flex items-center gap-1.5 text-xs underline underline-offset-4"
                    >
                      {copiedKey === `bank-${idx}` ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedKey === `bank-${idx}` ? 'Tersalin' : 'Salin Rekening'}
                    </button>
                  </div>
                ))}
              </div>
              {data.qris_url && (
                <img src={data.qris_url} alt="QRIS" className="w-44 h-44 mx-auto object-contain border border-[#2A1D15]/15 p-2 bg-white" />
              )}
              {data.gift_address && <p className="text-xs text-[#6E5644]">{data.gift_address}</p>}
            </div>
          )}

          {/* RSVP & Digital Prayer Guestbook */}
          {(sec.show_rsvp || sec.show_wishes) && (
            <div className="chapter-reveal max-w-2xl mx-auto space-y-10">
              <div className="text-center space-y-2">
                <p className="text-[11px] uppercase tracking-[0.3em] text-[#8C6A36]">Konfirmasi &amp; Doa</p>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold">Lembar Doa &amp; RSVP</h3>
              </div>

              {sec.show_rsvp && (
                <form onSubmit={handleRsvpSubmit} className="space-y-4">
                  <input
                    type="text"
                    placeholder="Nama Lengkap Anda"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    required
                    className="w-full px-4 py-3 bg-transparent border-b border-[#2A1D15]/30 text-sm focus:outline-none focus:border-[#8C6A36]"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <select
                      value={attendance}
                      onChange={(e) => setAttendance(e.target.value as 'hadir' | 'tidak_hadir' | 'ragu')}
                      className="px-3 py-3 bg-transparent border-b border-[#2A1D15]/30 text-sm focus:outline-none"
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
                      className="px-3 py-3 bg-transparent border-b border-[#2A1D15]/30 text-sm focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Tuliskan ucapan dan doa restu untuk kedua mempelai..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-4 py-3 bg-transparent border-b border-[#2A1D15]/30 text-sm focus:outline-none focus:border-[#8C6A36]"
                  />
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-[#2A1D15] text-[#F4EDE1] text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 hover:bg-[#3B2A1F] transition"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Doa'}
                  </button>
                  {rsvpSentMsg && <p className="text-xs text-emerald-800 text-center">{rsvpSentMsg}</p>}
                </form>
              )}

              {sec.show_wishes && (
                <div className="space-y-6 pt-4">
                  {rsvps.slice(0, wishesLimit).map((r) => (
                    <motion.div
                      key={r.rsvp_id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="border-l-2 border-[#8C6A36] pl-5 py-1 space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-serif text-lg font-semibold">{r.guest_name}</span>
                        <span className="text-[10px] uppercase tracking-widest text-[#8C6A36]">
                          {r.attendance} • {r.guests_count} tamu
                        </span>
                      </div>
                      <p className="text-sm text-[#4A382B] leading-relaxed">{r.message}</p>
                    </motion.div>
                  ))}
                  {rsvps.length > wishesLimit && (
                    <div className="text-center">
                      <button
                        onClick={() => setWishesLimit((prev) => prev + 6)}
                        className="px-6 py-2 rounded-full border border-[#2A1D15]/30 text-xs"
                      >
                        Lihat Ucapan Lainnya ({rsvps.length - wishesLimit})
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ========================================================= */}
      {/* BAB 07 — THE FINALE (QUIET PENDOPO CANDLELIGHT CLOSING)   */}
      {/* ========================================================= */}
      <footer id="bab-finale" className="relative py-28 px-6 text-center bg-[#120B07] text-[#F5EAD7] overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url('/themes/jawa/photos/footer.webp')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#120B07] via-[#120B07]/60 to-[#120B07]" />
        <div className="relative z-10 max-w-xl mx-auto space-y-6">
          <img
            src="/themes/jawa/ornaments/gunungan.webp"
            alt="Gunungan Penutup"
            className="w-16 mx-auto opacity-85"
          />
          <p className="text-[11px] uppercase tracking-[0.35em] text-[#D4AF37]">Bab 07 — The Finale</p>
          <p className="text-sm sm:text-base text-[#E5DEC9]/85 leading-relaxed">{data.closing_message}</p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-[#FFF7E8]">
            {groomFirst} <span className="italic font-normal text-[#D4AF37]">&amp;</span> {brideFirst}
          </h2>
          <p className="text-xs tracking-[0.25em] uppercase text-[#E5DEC9]/65">
            {formatIndonesianDay(data.akad_date)} • Yogyakarta
          </p>
          <p className="text-[10px] uppercase tracking-[0.35em] text-[#D4AF37]/70 pt-6">
            SHINE MOMENT • Every Moment Deserves to Shine.
          </p>
        </div>
      </footer>

      {/* FULLSCREEN LIGHTBOX */}
      {lightboxIdx !== null && (
        <div
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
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
            className="max-h-[88vh] max-w-[90vw] object-contain"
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
