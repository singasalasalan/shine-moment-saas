'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, CheckCircle, Crown } from 'lucide-react';
import { InvitationTheme, Package } from '@/types';

function OrderFormContent() {
  const searchParams = useSearchParams();
  const [themes, setThemes] = useState<InvitationTheme[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [themeId, setThemeId] = useState(searchParams.get('theme') || 'theme-jawa');
  const [packageId, setPackageId] = useState(searchParams.get('package') || 'pkg-gold');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [eventName, setEventName] = useState('');
  const [eventDate, setEventDate] = useState('2026-10-18');
  const [submittedOrder, setSubmittedOrder] = useState<{ order_id: string; amount: number } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch('/api/public')
      .then((r) => r.json())
      .then((data) => {
        setThemes(data.themes || []);
        setPackages(data.packages || []);
      });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_name: customerName,
          customer_email: customerEmail,
          customer_phone: customerPhone,
          package_id: packageId,
          theme_id: themeId,
          event_name: eventName,
          event_date: eventDate,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmittedOrder(data.order);
      }
    } finally {
      setLoading(false);
    }
  };

  if (submittedOrder) {
    return (
      <div className="max-w-lg mx-auto glass-luxury rounded-3xl p-8 text-center space-y-4">
        <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
        <h2 className="font-serif text-3xl text-[#F3E5AB]">Pesanan Berhasil Dibuat!</h2>
        <p className="text-sm text-[#E5DEC9]/80">
          Nomor Pesanan: <strong className="text-[#D4AF37]">{submittedOrder.order_id}</strong>
        </p>
        <p className="text-sm text-[#E5DEC9]/80">
          Total Tagihan: <strong>Rp {submittedOrder.amount.toLocaleString('id-ID')}</strong>
        </p>
        <p className="text-xs text-[#E5DEC9]/65">
          Admin Shine Moment akan memverifikasi pesanan Anda. Setelah disetujui, akun Client Dashboard dan
          folder Google Drive event Anda akan aktif secara otomatis.
        </p>
        <Link
          href="/"
          className="inline-block px-6 py-2.5 rounded-full bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold"
        >
          Kembali ke Beranda
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl mx-auto glass-luxury rounded-3xl p-8 space-y-5">
      <div className="flex items-center justify-between">
        <Link href="/" className="text-xs text-[#E5DEC9]/70 hover:text-[#D4AF37] flex items-center gap-1">
          <ArrowLeft className="w-3.5 h-3.5" /> Beranda
        </Link>
        <Crown className="w-6 h-6 text-[#D4AF37]" />
      </div>
      <h1 className="font-serif text-3xl font-semibold gold-gradient-text">Pesan Layanan Shine Moment</h1>

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-xs text-[#D4AF37] block mb-1">Pilih Tema Adat</label>
          <select
            value={themeId}
            onChange={(e) => setThemeId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
          >
            {themes.map((t) => (
              <option key={t.theme_id} value={t.theme_id}>
                {t.name} ({t.adat_label})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="text-xs text-[#D4AF37] block mb-1">Pilih Paket</label>
          <select
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
          >
            {packages.map((p) => (
              <option key={p.package_id} value={p.package_id}>
                {p.name} - Rp {p.price.toLocaleString('id-ID')}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <input
          type="text"
          placeholder="Nama Lengkap Anda"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
          className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
        />
        <input
          type="email"
          placeholder="Email Aktif"
          value={customerEmail}
          onChange={(e) => setCustomerEmail(e.target.value)}
          required
          className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
        />
        <input
          type="text"
          placeholder="No. WhatsApp"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          required
          className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
        />
        <input
          type="date"
          value={eventDate}
          onChange={(e) => setEventDate(e.target.value)}
          required
          className="px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
        />
      </div>

      <input
        type="text"
        placeholder="Nama Event (misal: Pernikahan Budi & Sari)"
        value={eventName}
        onChange={(e) => setEventName(e.target.value)}
        required
        className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm"
      >
        {loading ? 'Memproses Pesanan...' : 'Kirim Pesanan'}
      </button>
    </form>
  );
}

export default function OrderPage() {
  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] py-16 px-4">
      <Suspense fallback={<div className="text-center text-sm">Memuat form pemesanan...</div>}>
        <OrderFormContent />
      </Suspense>
    </div>
  );
}
