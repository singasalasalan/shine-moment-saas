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
} from 'lucide-react';
import { InvitationData, InvitationTheme, RSVP } from '@/types';
import { CULTURAL_CONFIGS } from '@/lib/culturalThemes';
import { QURAN_AYAT_OPTIONS } from '@/lib/quranAyat';
import CulturalCover from '@/components/themes/CulturalCover';
import { CulturalDivider } from '@/components/themes/CulturalDecor';
import JawaInvitation from '@/components/themes/JawaInvitation';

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
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

export default function InvitationRenderer({ eventId, theme, data, isDemo = false, guestTitle, initialRsvps = [] }: Props) {
  if (theme.adat_category === 'jawa') {
    return (
      <JawaInvitation
        eventId={eventId}
        theme={theme}
        data={data}
        isDemo={isDemo}
        guestTitle={guestTitle}
        initialRsvps={initialRsvps}
      />
    );
  }

  const audioRef = useRef<HTMLAudioElement>(null);
  const mainRef = useRef<HTMLDivElement>(null);

  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  const [rsvps, setRsvps] = useState<RSVP[]>(initialRsvps.filter((r) => !r.is_hidden));
  const [wishesLimit, setWishesLimit] = useState(4);
  const [guestName, setGuestName] = useState('');
  const [attendance, setAttendance] = useState<'hadir' | 'tidak_hadir' | 'ragu'>('hadir');
  const [guestsCount, setGuestsCount] = useState(2);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0, passed: false });

  const p = theme.palette;
  const cat = theme.adat_category;
  const cfg = CULTURAL_CONFIGS[cat] || CULTURAL_CONFIGS.jawa;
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

  useEffect(() => {
    const target = new Date(data.akad_date || '2026-10-18').getTime();
    const updateTimer = () => {
      const diff = target - Date.now();
      if (diff <= 0) {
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
    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [data.akad_date]);

  useEffect(() => {
    if (!opened || !mainRef.current) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.editorial-scene').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 36 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });
    }, mainRef);

    return () => ctx.revert();
  }, [opened]);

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

  const selectedAyah =
    QURAN_AYAT_OPTIONS.find((a) => a.id === (data.ayah_id || 'ar-rum-21')) || QURAN_AYAT_OPTIONS[0];

  const mapsQuery =
    data.venue_lat && data.venue_lng
      ? `${data.venue_lat},${data.venue_lng}`
      : encodeURIComponent(data.venue_address || data.resepsi_venue);
  const embedMapSrc = `https://maps.google.com/maps?q=${mapsQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  const directionsHref = `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}`;

  return (
    <div
      ref={mainRef}
      className="min-h-screen relative overflow-x-hidden"
      style={{ backgroundColor: p.bg, color: p.accent, ...cfg.patternCss }}
    >
      <audio
        ref={audioRef}
        src={data.music_url || ''}
        loop
      />

      {isDemo && (
        <div className="fixed top-0 inset-x-0 z-50 bg-black/85 backdrop-blur-md border-b border-[#D4AF37]/40 px-4 py-2.5 flex items-center justify-between">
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

      {/* BAGIAN 1 — CINEMATIC OPENING COVER */}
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

      {/* FLOATING CONTROLS */}
      {opened && (
        <div className="fixed bottom-6 right-6 z-40 flex flex-col gap-3">
          <button
            onClick={() => {
              const next = !musicOn;
              setMusicOn(next);
              if (next) audioRef.current?.play().catch(() => {});
              else audioRef.current?.pause();
            }}
            className="w-11 h-11 rounded-full flex items-center justify-center shadow-lg border backdrop-blur-md"
            style={{ backgroundColor: `${p.secondary}DD`, borderColor: p.primary, color: p.accent }}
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

      {/* MAIN EDITORIAL JOURNEY */}
      <main className="max-w-4xl mx-auto px-5 sm:px-8 pt-24 pb-28 space-y-24">
        {/* HERO TITLE SCENE */}
        <section className="editorial-scene text-center pt-6 space-y-6">
          <p className="text-[11px] uppercase tracking-[0.35em]" style={{ color: p.primary }}>
            {cfg.scrollAtmosphere}
          </p>
          <h1 className="font-serif text-5xl sm:text-7xl font-semibold tracking-tight leading-none">
            {data.groom_nickname || data.groom_name.split(' ')[0]}{' '}
            <span className="italic font-normal opacity-80">&amp;</span>{' '}
            {data.bride_nickname || data.bride_name.split(' ')[0]}
          </h1>
          <p className="text-xs sm:text-sm tracking-[0.2em] uppercase opacity-75">
            {formatIndonesianDay(data.akad_date)}
          </p>
          <div className="max-w-2xl mx-auto pt-4">
            <img
              src={data.cover_photo}
              alt="Wedding Editorial Cover"
              className="w-full h-[380px] sm:h-[460px] object-cover shadow-2xl"
              style={{
                borderRadius: cat === 'sunda' ? '48px' : '12px',
                border: `1px solid ${p.primary}55`,
              }}
            />
          </div>
        </section>

        {/* BAGIAN 2 — SALAM PEMBUKA */}
        {sec.show_greeting && (
          <section className="editorial-scene text-center max-w-2xl mx-auto space-y-4">
            <CulturalDivider category={cat} color={p.primary} />
            {data.religion_mode !== 'general' && (
              <p className="text-2xl sm:text-3xl leading-loose font-serif" dir="rtl" style={{ color: p.primary }}>
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
            )}
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              {data.greeting_title || "Assalamu'alaikum Warahmatullahi Wabarakatuh"}
            </h2>
            <p className="text-sm sm:text-base opacity-80 leading-relaxed">
              {data.greeting_body ||
                'Dengan memohon rahmat dan ridho Tuhan Yang Maha Esa, kami bermaksud mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami.'}
            </p>
          </section>
        )}

        {/* BAGIAN 3 — AYAT SUCI & MAKNA PERNIKAHAN */}
        {sec.show_ayah && data.religion_mode !== 'general' && (
          <section
            className="editorial-scene max-w-3xl mx-auto py-12 px-6 sm:px-12 text-center border-y"
            style={{ borderColor: `${p.primary}44` }}
          >
            <p className="text-[11px] uppercase tracking-[0.28em] mb-6" style={{ color: p.primary }}>
              Firman Suci • {selectedAyah.surah} : {selectedAyah.ayahNumber}
            </p>
            <p className="text-2xl sm:text-3xl leading-[2.1] mb-6 font-serif" dir="rtl">
              {selectedAyah.arabic}
            </p>
            <p className="text-sm sm:text-base italic opacity-85 leading-relaxed max-w-2xl mx-auto">
              &ldquo;{selectedAyah.translation}&rdquo;
            </p>
          </section>
        )}

        {/* BAGIAN 4 — PERKENALAN KEDUA MEMPELAI (EDITORIAL ASYMMETRIC) */}
        {sec.show_couple && (
          <section className="editorial-scene space-y-16">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Mempelai Berbahagia
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl font-semibold">Sang Mempelai</h2>
            </div>

            {/* Groom */}
            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-5">
                <img
                  src={data.groom_photo}
                  alt={data.groom_name}
                  loading="lazy"
                  className="w-full h-[380px] object-cover shadow-xl"
                  style={{
                    borderRadius: '16px',
                    border: `1px solid ${p.primary}66`,
                  }}
                />
              </div>
              <div className="md:col-span-7 space-y-3 md:pl-6 text-left">
                <span className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
                  Mempelai Pria
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold">{data.groom_name}</h3>
                {data.groom_bio && <p className="text-sm opacity-80 leading-relaxed">{data.groom_bio}</p>}
                <p className="text-xs opacity-70 pt-2 border-t border-white/10">{data.groom_parents}</p>
              </div>
            </div>

            {/* Bride */}
            <div className="grid md:grid-cols-12 gap-8 items-center">
              <div className="md:col-span-7 space-y-3 md:pr-6 text-left md:text-right order-2 md:order-1">
                <span className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
                  Mempelai Wanita
                </span>
                <h3 className="font-serif text-3xl sm:text-4xl font-semibold">{data.bride_name}</h3>
                {data.bride_bio && <p className="text-sm opacity-80 leading-relaxed">{data.bride_bio}</p>}
                <p className="text-xs opacity-70 pt-2 border-t border-white/10">{data.bride_parents}</p>
              </div>
              <div className="md:col-span-5 order-1 md:order-2">
                <img
                  src={data.bride_photo}
                  alt={data.bride_name}
                  loading="lazy"
                  className="w-full h-[380px] object-cover shadow-xl"
                  style={{
                    borderRadius: '16px',
                    border: `1px solid ${p.primary}66`,
                  }}
                />
              </div>
            </div>
          </section>
        )}

        {/* BAGIAN 5 — OUR LOVE STORY (CINEMATIC TIMELINE) */}
        {sec.show_love_story && data.love_story.length > 0 && (
          <section className="editorial-scene space-y-12">
            <CulturalDivider category={cat} color={p.primary} />
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Perjalanan Kisah
              </p>
              <h2 className="font-serif text-4xl font-semibold">Jejak Langkah Kami</h2>
            </div>

            <div className="space-y-12 relative before:hidden md:before:block before:absolute before:left-1/2 before:top-0 before:bottom-0 before:w-px before:bg-white/15">
              {data.love_story.map((item, idx) => (
                <div key={idx} className="grid md:grid-cols-2 gap-6 items-center">
                  <div className={idx % 2 === 0 ? 'md:text-right md:pr-10' : 'md:order-2 md:pl-10'}>
                    <span className="font-serif text-2xl font-bold" style={{ color: p.primary }}>
                      {item.year}
                    </span>
                    <h3 className="font-serif text-2xl font-semibold mt-1 mb-2">{item.title}</h3>
                    <p className="text-sm opacity-80 leading-relaxed">{item.story}</p>
                  </div>
                  <div className={idx % 2 === 0 ? 'md:pl-10' : 'md:order-1 md:pr-10'}>
                    {item.photo && (
                      <img
                        src={item.photo}
                        alt={item.title}
                        loading="lazy"
                        className="w-full h-56 object-cover rounded-2xl shadow-lg"
                        style={{ border: `1px solid ${p.primary}33` }}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* BAGIAN 6 — KUTIPAN & UCAPAN CINTA */}
        {sec.show_quote && data.quote_text && (
          <section className="editorial-scene py-14 px-6 text-center max-w-2xl mx-auto space-y-4">
            <p className="font-serif text-2xl sm:text-3xl italic leading-relaxed">
              &ldquo;{data.quote_text}&rdquo;
            </p>
            {data.quote_author && (
              <p className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
                — {data.quote_author}
              </p>
            )}
          </section>
        )}

        {/* BAGIAN 7 & 8 — DETAIL ACARA & COUNTDOWN */}
        {sec.show_schedule && (
          <section className="editorial-scene space-y-12">
            <CulturalDivider category={cat} color={p.primary} />
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Rangkaian Acara
              </p>
              <h2 className="font-serif text-4xl font-semibold">Waktu &amp; Kehadiran</h2>
            </div>

            {sec.show_countdown && (
              <div className="max-w-lg mx-auto text-center">
                {countdown.passed ? (
                  <p className="font-serif text-xl italic" style={{ color: p.primary }}>
                    Alhamdulillah, momen bahagia kami telah berlangsung dengan penuh keberkahan.
                  </p>
                ) : (
                  <div className="grid grid-cols-4 gap-3">
                    {[
                      { label: 'Hari', val: countdown.days },
                      { label: 'Jam', val: countdown.hours },
                      { label: 'Menit', val: countdown.mins },
                      { label: 'Detik', val: countdown.secs },
                    ].map((c) => (
                      <div key={c.label} className="py-4 border-y" style={{ borderColor: `${p.primary}44` }}>
                        <div className="font-serif text-3xl sm:text-4xl font-bold" style={{ color: p.primary }}>
                          {c.val}
                        </div>
                        <div className="text-[10px] uppercase tracking-widest opacity-75">{c.label}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-10 pt-4">
              <div className="space-y-3 border-l-2 pl-6" style={{ borderColor: p.primary }}>
                <span className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
                  Prosesi Sakral
                </span>
                <h3 className="font-serif text-3xl font-semibold">Akad Nikah</h3>
                <p className="text-sm flex items-center gap-2 opacity-90">
                  <Calendar className="w-4 h-4 shrink-0" style={{ color: p.primary }} />
                  {formatIndonesianDay(data.akad_date)}
                </p>
                <p className="text-sm flex items-center gap-2 opacity-90">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: p.primary }} />
                  {data.akad_time}
                </p>
                <p className="text-sm font-medium pt-1">{data.akad_venue}</p>
                {data.akad_address && <p className="text-xs opacity-70">{data.akad_address}</p>}
              </div>

              <div className="space-y-3 border-l-2 pl-6" style={{ borderColor: p.primary }}>
                <span className="text-xs uppercase tracking-[0.25em]" style={{ color: p.primary }}>
                  Perjamuan Resepsi
                </span>
                <h3 className="font-serif text-3xl font-semibold">Resepsi Pernikahan</h3>
                <p className="text-sm flex items-center gap-2 opacity-90">
                  <Calendar className="w-4 h-4 shrink-0" style={{ color: p.primary }} />
                  {formatIndonesianDay(data.resepsi_date)}
                </p>
                <p className="text-sm flex items-center gap-2 opacity-90">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: p.primary }} />
                  {data.resepsi_time}
                </p>
                <p className="text-sm font-medium pt-1">{data.resepsi_venue}</p>
                {data.resepsi_address && <p className="text-xs opacity-70">{data.resepsi_address}</p>}
              </div>
            </div>
          </section>
        )}

        {/* BAGIAN 9 — LOKASI ACARA DENGAN FOTO VENUE & GOOGLE MAPS INTERAKTIF */}
        {sec.show_location && (
          <section className="editorial-scene space-y-8">
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Panduan Lokasi
              </p>
              <h2 className="font-serif text-4xl font-semibold">
                {data.venue_name || data.resepsi_venue}
              </h2>
            </div>

            {data.venue_photo && (
              <div className="relative overflow-hidden rounded-3xl">
                <img
                  src={data.venue_photo}
                  alt={data.venue_name || 'Lokasi Acara'}
                  loading="lazy"
                  className="w-full h-72 sm:h-96 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex items-end p-6 sm:p-8">
                  <div className="text-left space-y-1 max-w-xl">
                    <p className="text-sm sm:text-base font-medium text-white">
                      {data.venue_address || data.resepsi_address}
                    </p>
                    {data.venue_description && (
                      <p className="text-xs text-white/80 leading-relaxed">{data.venue_description}</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="rounded-3xl overflow-hidden border" style={{ borderColor: `${p.primary}44` }}>
              <iframe
                title="Google Maps Lokasi Acara"
                src={embedMapSrc}
                className="w-full h-72 sm:h-80 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="flex flex-wrap justify-center gap-4">
              <a
                href={data.maps_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold text-[#0E0B09]"
                style={{ backgroundColor: p.primary }}
              >
                <MapPin className="w-4 h-4" /> Buka Google Maps
              </a>
              <a
                href={directionsHref}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-semibold border"
                style={{ borderColor: p.primary, color: p.accent }}
              >
                <Navigation className="w-4 h-4" /> Petunjuk Arah
              </a>
            </div>
          </section>
        )}

        {/* BAGIAN 10 — GALLERY MASONRY + LIGHTBOX */}
        {sec.show_gallery && data.gallery_photos.length > 0 && (
          <section className="editorial-scene space-y-8">
            <CulturalDivider category={cat} color={p.primary} />
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Rekam Kenangan
              </p>
              <h2 className="font-serif text-4xl font-semibold">Galeri Editorial</h2>
            </div>

            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {data.gallery_photos.map((url, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setLightboxUrl(url)}
                  className="block w-full overflow-hidden rounded-2xl group focus:outline-none"
                >
                  <img
                    src={url}
                    alt={`Galeri ${idx + 1}`}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
                      idx % 2 === 0 ? 'h-64' : 'h-80'
                    }`}
                  />
                </button>
              ))}
            </div>
          </section>
        )}

        {/* BAGIAN 11 — DRESS CODE (OPSIONAL) */}
        {sec.show_dress_code && data.dress_code && (
          <section className="editorial-scene text-center max-w-xl mx-auto space-y-5 py-8 border-y" style={{ borderColor: `${p.primary}33` }}>
            <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
              Dress Code
            </p>
            <h3 className="font-serif text-3xl font-semibold">{data.dress_code.title}</h3>
            <p className="text-sm opacity-80">{data.dress_code.description}</p>
            <div className="flex justify-center gap-3 pt-2">
              {data.dress_code.colors.map((hex) => (
                <span
                  key={hex}
                  className="w-10 h-10 rounded-full border border-white/25 shadow-md"
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>
          </section>
        )}

        {/* BAGIAN 12 — WEDDING GIFT */}
        {sec.show_gift && (
          <section className="editorial-scene space-y-6 text-center max-w-2xl mx-auto">
            <Gift className="w-8 h-8 mx-auto" style={{ color: p.primary }} />
            <h2 className="font-serif text-4xl font-semibold">Tanda Kasih</h2>
            <p className="text-sm opacity-80">
              Doa restu Anda merupakan karunia terindah bagi kami. Namun jika Anda berkenan memberikan tanda kasih,
              berikut informasi rekening resmi kami:
            </p>
            <div className="grid sm:grid-cols-2 gap-4 pt-2">
              {data.bank_accounts.map((acc, idx) => (
                <div key={idx} className="p-6 rounded-2xl border bg-black/25 space-y-2" style={{ borderColor: `${p.primary}44` }}>
                  <div className="text-xs uppercase tracking-widest" style={{ color: p.primary }}>{acc.bank}</div>
                  <div className="text-xl font-mono tracking-wider">{acc.number}</div>
                  <div className="text-xs opacity-75">a.n. {acc.holder}</div>
                  <button
                    onClick={() => handleCopy(acc.number, idx)}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs px-4 py-1.5 rounded-full border"
                    style={{ borderColor: p.primary }}
                  >
                    {copiedIdx === idx ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedIdx === idx ? 'Tersalin' : 'Salin Nomor'}
                  </button>
                </div>
              ))}
            </div>
            {data.gift_address && (
              <p className="text-xs opacity-75 pt-2">Alamat Pengiriman Hadiah: {data.gift_address}</p>
            )}
          </section>
        )}

        {/* BAGIAN 13 & 14 — RSVP & BUKU TAMU DIGITAL */}
        {(sec.show_rsvp || sec.show_wishes) && (
          <section className="editorial-scene space-y-10 max-w-2xl mx-auto">
            <CulturalDivider category={cat} color={p.primary} />
            <div className="text-center space-y-2">
              <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: p.primary }}>
                Konfirmasi &amp; Doa Restu
              </p>
              <h2 className="font-serif text-4xl font-semibold">Buku Tamu Digital</h2>
            </div>

            {sec.show_rsvp && (
              <form
                onSubmit={handleRsvpSubmit}
                className="p-6 sm:p-8 rounded-3xl border bg-black/30 space-y-4"
                style={{ borderColor: `${p.primary}44` }}
              >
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
                  placeholder="Tuliskan doa dan ucapan hangat untuk kedua mempelai..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-black/40 border border-white/15 text-sm focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-xl font-semibold text-sm text-[#0E0B09] flex items-center justify-center gap-2"
                  style={{ backgroundColor: p.primary }}
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Mengirim...' : 'Kirim Konfirmasi & Ucapan'}
                </button>
              </form>
            )}

            {sec.show_wishes && (
              <div className="space-y-4">
                {rsvps.slice(0, wishesLimit).map((r) => (
                  <div
                    key={r.rsvp_id}
                    className="p-5 border-l-2 bg-black/20"
                    style={{ borderColor: p.primary }}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-serif text-lg font-semibold">{r.guest_name}</span>
                      <span className="text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded-full bg-white/10">
                        {r.attendance}
                      </span>
                    </div>
                    <p className="text-sm opacity-80 leading-relaxed">{r.message}</p>
                  </div>
                ))}
                {rsvps.length > wishesLimit && (
                  <div className="text-center pt-2">
                    <button
                      onClick={() => setWishesLimit((prev) => prev + 6)}
                      className="px-6 py-2 rounded-full border text-xs"
                      style={{ borderColor: p.primary }}
                    >
                      Lihat Ucapan Lainnya ({rsvps.length - wishesLimit})
                    </button>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* BAGIAN 15 — PENUTUP EMOSIONAL */}
        <section className="editorial-scene pt-10 text-center space-y-5 max-w-xl mx-auto">
          <CulturalDivider category={cat} color={p.primary} />
          <p className="text-sm sm:text-base opacity-85 leading-relaxed">{data.closing_message}</p>
          <p className="font-serif text-3xl sm:text-4xl font-semibold" style={{ color: p.primary }}>
            {data.groom_nickname || data.groom_name.split(' ')[0]} &amp;{' '}
            {data.bride_nickname || data.bride_name.split(' ')[0]}
          </p>
          <p className="text-[11px] uppercase tracking-[0.3em] opacity-60 pt-4">
            SHINE MOMENT • {theme.adat_label}
          </p>
        </section>
      </main>

      {/* LIGHTBOX MODAL */}
      {lightboxUrl && (
        <div
          onClick={() => setLightboxUrl(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-white/10 text-white"
          >
            <X className="w-6 h-6" />
          </button>
          <img src={lightboxUrl} alt="Gallery Preview" className="max-h-[88vh] max-w-full rounded-xl object-contain" />
        </div>
      )}
    </div>
  );
}
