'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Camera,
  Palette,
  ShieldCheck,
  Smartphone,
  LayoutDashboard,
  ChevronDown,
  ArrowRight,
  Check,
  Eye,
  Heart,
  Crown,
} from 'lucide-react';
import Hero3DCanvas from '@/components/Hero3DCanvas';
import { InvitationTheme, Package, SiteSettings, GalleryItem } from '@/types';

export default function HomePage() {
  const [themes, setThemes] = useState<InvitationTheme[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedAdat, setSelectedAdat] = useState<string>('all');

  useEffect(() => {
    fetch('/api/public')
      .then((r) => r.json())
      .then((data) => {
        setThemes(data.themes || []);
        setPackages(data.packages || []);
        setSettings(data.settings || null);
        setGallery(data.gallery || []);
      })
      .catch(console.error);
  }, []);

  const filteredThemes =
    selectedAdat === 'all' ? themes : themes.filter((t) => t.adat_category === selectedAdat);

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] overflow-x-hidden">
      {/* NAVBAR */}
      <header className="fixed top-0 inset-x-0 z-50 glass-luxury border-b border-[#D4AF37]/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Crown className="w-6 h-6 text-[#D4AF37]" />
            <span className="font-serif text-xl sm:text-2xl tracking-[0.2em] font-semibold gold-gradient-text">
              {settings?.brand_name || 'SHINE MOMENT'}
            </span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-[#E5DEC9]/80">
            <a href="#themes" className="hover:text-[#D4AF37] transition">Tema Adat</a>
            <a href="#photobooth" className="hover:text-[#D4AF37] transition">Virtual Photobooth</a>
            <a href="#features" className="hover:text-[#D4AF37] transition">Keunggulan</a>
            <a href="#pricing" className="hover:text-[#D4AF37] transition">Paket</a>
            <a href="#faq" className="hover:text-[#D4AF37] transition">FAQ</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-xs sm:text-sm rounded-full border border-[#D4AF37]/40 text-[#F3E5AB] hover:bg-[#D4AF37]/10 transition"
            >
              Masuk
            </Link>
            <Link
              href="/order"
              className="px-4 py-2 text-xs sm:text-sm rounded-full bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold hover:shadow-[0_0_20px_rgba(212,175,55,0.4)] transition"
            >
              Pesan Sekarang
            </Link>
          </div>
        </div>
      </header>

      {/* A. HERO SECTION */}
      <section className="relative min-h-screen flex items-center pt-20 pb-16 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 scale-105"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1519741497674-611481863552?w=1600&q=80')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0E0B09]/80 via-[#0E0B09]/70 to-[#0E0B09]" />
        <Hero3DCanvas />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass-luxury text-xs tracking-[0.2em] uppercase text-[#F3E5AB] mb-6">
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>{settings?.tagline || 'Every Moment Deserves to Shine.'}</span>
            </div>

            <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.08] tracking-tight mb-6">
              <span className="gold-gradient-text">
                {settings?.hero_title || 'Create Your Beautiful Moments'}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#E5DEC9]/85 leading-relaxed mb-10 max-w-2xl">
              {settings?.hero_subtitle ||
                'Rayakan setiap momen istimewa dengan undangan digital dan pengalaman virtual photobooth yang dirancang khusus untuk cerita Anda.'}
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="#themes"
                className="group px-7 py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm flex items-center gap-2 hover:shadow-[0_0_30px_rgba(212,175,55,0.45)] transition-all"
              >
                Explore Invitation
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </a>
              <Link
                href="/photobooth/evt-001"
                className="px-7 py-3.5 rounded-full glass-luxury text-[#F3E5AB] text-sm font-medium hover:border-[#D4AF37] transition flex items-center gap-2"
              >
                <Camera className="w-4 h-4 text-[#D4AF37]" />
                Explore Photobooth
              </Link>
              <a
                href="#themes"
                className="px-7 py-3.5 rounded-full border border-[#F7F3EB]/20 text-[#F7F3EB] text-sm font-medium hover:bg-white/5 transition"
              >
                See Our Themes
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* B. INVITATION THEMES SHOWCASE */}
      <section id="themes" className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">
            10 Warisan Budaya Nusantara
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl font-semibold mb-4">
            Koleksi Tema Adat Indonesia
          </h2>
          <p className="text-sm sm:text-base text-[#E5DEC9]/75">
            Setiap tema dirancang dengan layout, ornamen, animasi, dan karakter budaya yang berbeda.
            Coba Live Demo secara langsung sebelum memesan.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-10">
          <button
            onClick={() => setSelectedAdat('all')}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
              selectedAdat === 'all'
                ? 'bg-[#D4AF37] text-[#0E0B09]'
                : 'glass-luxury text-[#E5DEC9] hover:border-[#D4AF37]/60'
            }`}
          >
            Semua ({themes.length})
          </button>
          {themes.map((t) => (
            <button
              key={t.theme_id}
              onClick={() => setSelectedAdat(t.adat_category)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition ${
                selectedAdat === t.adat_category
                  ? 'bg-[#D4AF37] text-[#0E0B09]'
                  : 'glass-luxury text-[#E5DEC9] hover:border-[#D4AF37]/60'
              }`}
            >
              {t.adat_label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 perspective-1000">
          {filteredThemes.map((theme, idx) => (
            <motion.div
              key={theme.theme_id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -8, rotateX: 2, rotateY: -2 }}
              className="group rounded-2xl glass-luxury overflow-hidden flex flex-col transition-shadow hover:shadow-[0_20px_50px_rgba(212,175,55,0.18)]"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={theme.thumbnail_url}
                  alt={theme.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0B09] via-transparent to-transparent" />
                <span
                  className="absolute top-4 left-4 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider"
                  style={{ backgroundColor: theme.palette.primary, color: '#fff' }}
                >
                  {theme.adat_label}
                </span>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-baseline justify-between mb-2">
                  <h3 className="font-serif text-2xl font-semibold text-[#F3E5AB]">{theme.name}</h3>
                  <span className="text-xs text-[#D4AF37] font-semibold">
                    Rp {theme.price.toLocaleString('id-ID')}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#E5DEC9]/75 mb-6 flex-1">{theme.description}</p>
                <div className="grid grid-cols-2 gap-3">
                  <Link
                    href={`/demo/${theme.demo_slug}`}
                    className="py-2.5 px-3 rounded-xl border border-[#D4AF37]/40 text-[#F3E5AB] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#D4AF37]/10 transition"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Live Demo
                  </Link>
                  <Link
                    href={`/order?theme=${theme.theme_id}`}
                    className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] text-xs font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition"
                  >
                    Gunakan Tema
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* C. VIRTUAL PHOTOBOOTH SHOWCASE */}
      <section id="photobooth" className="py-24 bg-[#14100D] border-y border-[#D4AF37]/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">
              Interactive Event Experience
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl font-semibold mb-5">
              Virtual Photobooth Terintegrasi
            </h2>
            <p className="text-sm sm:text-base text-[#E5DEC9]/80 leading-relaxed mb-6">
              Hadirkan keseruan photobooth langsung dari smartphone atau laptop tamu undangan Anda.
              Dilengkapi kamera depan/belakang, countdown otomatis, filter estetik, pilihan layout 1/3/4 foto,
              dan frame eksklusif sesuai tema adat Anda.
            </p>
            <ul className="space-y-3 text-sm text-[#E5DEC9]/85 mb-8">
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#D4AF37]" /> Frame Adat Jawa, Minang, Bali & Gold Luxury
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#D4AF37]" /> Langsung Download & Tersimpan ke Galeri Event
              </li>
              <li className="flex items-center gap-3">
                <Check className="w-4 h-4 text-[#D4AF37]" /> Akses Tamu Tanpa Perlu Login Dashboard
              </li>
            </ul>
            <Link
              href="/photobooth/evt-001"
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm hover:shadow-[0_0_25px_rgba(212,175,55,0.4)] transition"
            >
              <Camera className="w-4 h-4" />
              Coba Demo Photobooth
            </Link>
          </div>
          <div className="glass-luxury rounded-3xl p-6 sm:p-8 relative">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 aspect-[3/4] relative">
                <img
                  src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&q=80"
                  alt="Photobooth Sample 1"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 inset-x-2 text-center bg-black/60 backdrop-blur-sm py-1 rounded text-[10px] text-[#F3E5AB]">
                  Batik Keraton Frame
                </div>
              </div>
              <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/30 aspect-[3/4] relative mt-6">
                <img
                  src="https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=80"
                  alt="Photobooth Sample 2"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 inset-x-2 text-center bg-black/60 backdrop-blur-sm py-1 rounded text-[10px] text-[#F3E5AB]">
                  Champagne Gold Strip
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* D. HOW IT WORKS */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Proses Cepat & Mudah</p>
          <h2 className="font-serif text-4xl font-semibold">4 Langkah Menuju Momen Istimewa</h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'Pilih Tema', desc: 'Jelajahi 10 tema adat Indonesia dan coba Live Demo sepuasnya.' },
            { step: '02', title: 'Pesan Layanan', desc: 'Pilih paket layanan dan isi detail acara Anda dengan mudah.' },
            { step: '03', title: 'Dapatkan Akun', desc: 'Setelah verifikasi, akun Client Dashboard & Google Drive siap digunakan.' },
            { step: '04', title: 'Edit & Bagikan', desc: 'Sesuaikan konten undangan secara visual dan bagikan ke tamu.' },
          ].map((item) => (
            <div key={item.step} className="glass-luxury rounded-2xl p-6 relative">
              <span className="font-serif text-4xl font-bold text-[#D4AF37]/30 block mb-3">
                {item.step}
              </span>
              <h3 className="font-serif text-xl font-semibold text-[#F3E5AB] mb-2">{item.title}</h3>
              <p className="text-xs sm:text-sm text-[#E5DEC9]/75">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* E. PREMIUM FEATURES */}
      <section id="features" className="py-24 bg-[#14100D] border-y border-[#D4AF37]/15 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Keunggulan Platform</p>
            <h2 className="font-serif text-4xl font-semibold">Dirancang Seperti Produk Luxury</h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Sparkles, title: 'Interactive 3D Experience', desc: 'Efek 3D Three.js, parallax halus, dan transisi sinematik.' },
              { icon: Palette, title: '10 Tema Adat Autentik', desc: 'Desain unik untuk Jawa, Sunda, Minang, Lampung, Melayu, Batak, Makassar, Bugis, Bali, Betawi.' },
              { icon: Camera, title: 'Virtual Photobooth', desc: 'Ambil foto langsung dari browser tamu dengan frame adat & filter.' },
              { icon: LayoutDashboard, title: 'Personal Event Dashboard', desc: 'Kelola undangan, tamu, RSVP, dan galeri dalam satu dashboard.' },
              { icon: ShieldCheck, title: 'Multi-Tenant Security', desc: 'Isolasi data ketat per pelanggan dengan Google Drive & Sheets.' },
              { icon: Smartphone, title: 'Responsive on All Devices', desc: 'Tampilan sempurna di smartphone, tablet, laptop, dan desktop.' },
            ].map((f) => (
              <div key={f.title} className="glass-luxury rounded-2xl p-6">
                <f.icon className="w-7 h-7 text-[#D4AF37] mb-4" />
                <h3 className="font-serif text-xl font-semibold text-[#F3E5AB] mb-2">{f.title}</h3>
                <p className="text-xs sm:text-sm text-[#E5DEC9]/75">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* F. GALLERY */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Inspirasi Momen</p>
          <h2 className="font-serif text-4xl font-semibold">Galeri Undangan & Photobooth</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {(gallery.length > 0
            ? gallery
            : [
                { media_id: '1', url: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=600&q=80', caption: 'Keraton Jawa' },
                { media_id: '2', url: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=600&q=80', caption: 'Siger Sunda' },
                { media_id: '3', url: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?w=600&q=80', caption: 'Minangkabau' },
                { media_id: '4', url: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?w=600&q=80', caption: 'Puri Bali' },
              ]
          ).map((item) => (
            <div key={item.media_id} className="group relative rounded-2xl overflow-hidden aspect-square">
              <img
                src={item.url}
                alt={item.caption}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-end p-4">
                <span className="text-xs text-[#F3E5AB] font-medium">{item.caption}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* G. PRICING / PACKAGES */}
      <section id="pricing" className="py-24 bg-[#14100D] border-y border-[#D4AF37]/15 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Investasi Momen Anda</p>
            <h2 className="font-serif text-4xl font-semibold">Pilihan Paket Layanan</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {packages.map((pkg) => (
              <div
                key={pkg.package_id}
                className={`rounded-3xl p-8 flex flex-col ${
                  pkg.is_popular
                    ? 'bg-gradient-to-b from-[#2A2019] to-[#14100D] border-2 border-[#D4AF37] shadow-[0_0_40px_rgba(212,175,55,0.15)]'
                    : 'glass-luxury'
                }`}
              >
                {pkg.is_popular && (
                  <span className="self-start px-3 py-1 rounded-full bg-[#D4AF37] text-[#0E0B09] text-[10px] font-bold uppercase tracking-wider mb-4">
                    Paling Populer
                  </span>
                )}
                <h3 className="font-serif text-2xl font-semibold text-[#F3E5AB] mb-2">{pkg.name}</h3>
                <div className="text-3xl font-bold text-white mb-6">
                  Rp {pkg.price.toLocaleString('id-ID')}
                  <span className="text-xs font-normal text-[#E5DEC9]/60"> / {pkg.duration_days} hari</span>
                </div>
                <ul className="space-y-3 text-sm text-[#E5DEC9]/85 mb-8 flex-1">
                  {pkg.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/order?package=${pkg.package_id}`}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm text-center hover:opacity-90 transition"
                >
                  Pilih Paket Ini
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* H. FAQ & FOOTER */}
      <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] mb-3">Pertanyaan Umum</p>
          <h2 className="font-serif text-4xl font-semibold">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-4">
          {(settings?.faqs || []).map((faq, idx) => (
            <div key={idx} className="glass-luxury rounded-2xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between font-medium text-sm sm:text-base text-[#F3E5AB]"
              >
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-[#D4AF37] transition-transform ${
                    openFaq === idx ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-5 text-xs sm:text-sm text-[#E5DEC9]/80 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-[#D4AF37]/20 py-12 px-4 sm:px-6 lg:px-8 bg-[#090706]">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <Heart className="w-5 h-5 text-[#D4AF37]" />
            <span className="font-serif text-xl tracking-[0.2em] gold-gradient-text font-semibold">
              SHINE MOMENT
            </span>
          </div>
          <p className="text-xs text-[#E5DEC9]/60">
            © {new Date().getFullYear()} Shine Moment SaaS Platform. Every Moment Deserves to Shine.
          </p>
          <div className="flex gap-6 text-xs text-[#E5DEC9]/70">
            <Link href="/login" className="hover:text-[#D4AF37]">Login</Link>
            <Link href="/order" className="hover:text-[#D4AF37]">Order</Link>
            <Link href="/photobooth/evt-001" className="hover:text-[#D4AF37]">Photobooth</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
