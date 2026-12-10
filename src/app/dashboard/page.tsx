'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Calendar,
  Edit3,
  Camera,
  Users,
  Image as ImageIcon,
  Upload,
  Settings,
  LogOut,
  ExternalLink,
  Save,
  Plus,
  Trash2,
  Crown,
  Eye,
  EyeOff,
  CheckCircle2,
  Share2,
  QrCode,
  FolderOpen,
  Copy,
} from 'lucide-react';
import { EventRecord, GalleryItem, Guest, RSVP, SafeUser } from '@/types';
import { QURAN_AYAT_OPTIONS } from '@/lib/quranAyat';
import { JAVANESE_TRADITIONS } from '@/lib/javaneseTraditions';

const MENU = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'events', label: 'My Events', icon: Calendar },
  { id: 'editor', label: 'Invitation Editor', icon: Edit3 },
  { id: 'photobooth', label: 'Virtual Photobooth', icon: Camera },
  { id: 'rsvp', label: 'Guest & RSVP', icon: Users },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'upload', label: 'Media Upload', icon: Upload },
  { id: 'account', label: 'Account Settings', icon: Settings },
];

export default function ClientDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [user, setUser] = useState<SafeUser | null>(null);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [rsvps, setRsvps] = useState<RSVP[]>([]);
  const [guests, setGuests] = useState<Guest[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [newGuestName, setNewGuestName] = useState('');
  const [newGuestPhone, setNewGuestPhone] = useState('');
  const [qrInput, setQrInput] = useState('');

  const loadEventDetails = async (eventId: string) => {
    const res = await fetch(`/api/events/${eventId}`);
    if (res.ok) {
      const data = await res.json();
      setSelectedEvent(data.event);
      setRsvps(data.rsvps || []);
      setGuests(data.guests || []);
      setGallery(data.gallery || []);
    }
  };

  useEffect(() => {
    (async () => {
      const meRes = await fetch('/api/auth/me');
      if (!meRes.ok) {
        router.push('/login');
        return;
      }
      const meData = await meRes.json();
      setUser(meData.user);

      const evRes = await fetch('/api/events');
      const evData = await evRes.json();
      const list: EventRecord[] = evData.events || [];
      setEvents(list);
      if (list.length > 0) {
        await loadEventDetails(list[0].event_id);
      }
      setLoading(false);
    })();
  }, [router]);

  const handleSaveInvitation = async () => {
    if (!selectedEvent) return;
    const res = await fetch(`/api/events/${selectedEvent.event_id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event_name: selectedEvent.event_name,
        event_date: selectedEvent.event_date,
        status: selectedEvent.status,
        google_drive_folder_url: selectedEvent.google_drive_folder_url,
        invitation_data: selectedEvent.invitation_data,
      }),
    });
    if (res.ok) {
      setNotice('Perubahan undangan & link Google Drive berhasil disimpan dan langsung aktif!');
    }
  };

  const handleTogglePublish = async () => {
    if (!selectedEvent) return;
    const nextStatus = selectedEvent.status === 'active' ? 'draft' : 'active';
    const res = await fetch(`/api/events/${selectedEvent.event_id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setSelectedEvent({ ...selectedEvent, status: nextStatus });
      setNotice(nextStatus === 'active' ? 'Undangan telah dipublikasikan!' : 'Undangan diubah ke mode Draft.');
    }
  };

  const handleCheckIn = async (payload: { guest_id?: string; qr_token?: string; checked_in?: boolean }) => {
    if (!selectedEvent) return;
    const res = await fetch(`/api/events/${selectedEvent.event_id}/guests/checkin`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Check-in ${data.guest.name} berhasil diperbarui!`);
      setQrInput('');
      loadEventDetails(selectedEvent.event_id);
    } else {
      setNotice(data.error || 'QR Token tidak ditemukan.');
    }
  };

  const handleVenuePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedEvent || !e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    formData.append('event_id', selectedEvent.event_id);
    formData.append('subfolder', 'INVITATION');
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (res.ok) {
      const json = await res.json();
      setSelectedEvent({
        ...selectedEvent,
        invitation_data: { ...selectedEvent.invitation_data, venue_photo: json.media.url },
      });
      setNotice('Foto lokasi berhasil diunggah! Klik Simpan Perubahan untuk mempublikasikan.');
    }
  };

  const handleAddGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEvent || !newGuestName.trim()) return;
    const res = await fetch(`/api/events/${selectedEvent.event_id}/guests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newGuestName, phone: newGuestPhone }),
    });
    if (res.ok) {
      setNewGuestName('');
      setNewGuestPhone('');
      loadEventDetails(selectedEvent.event_id);
    }
  };

  const handleDeleteGuest = async (guestId: string) => {
    if (!selectedEvent) return;
    await fetch(`/api/events/${selectedEvent.event_id}/guests`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ guest_id: guestId }),
    });
    loadEventDetails(selectedEvent.event_id);
  };

  const handleToggleRsvpHidden = async (rsvpId: string, currentHidden?: boolean) => {
    if (!selectedEvent) return;
    await fetch(`/api/events/${selectedEvent.event_id}/rsvp`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rsvp_id: rsvpId, is_hidden: !currentHidden }),
    });
    loadEventDetails(selectedEvent.event_id);
  };

  const handleDeleteRsvp = async (rsvpId: string) => {
    if (!selectedEvent) return;
    await fetch(`/api/events/${selectedEvent.event_id}/rsvp`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rsvp_id: rsvpId }),
    });
    loadEventDetails(selectedEvent.event_id);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedEvent || !e.target.files?.[0]) return;
    const formData = new FormData();
    formData.append('file', e.target.files[0]);
    formData.append('event_id', selectedEvent.event_id);
    formData.append('subfolder', 'GALLERY');
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (res.ok) {
      setNotice('Foto berhasil diunggah ke folder event Anda!');
      loadEventDetails(selectedEvent.event_id);
    } else {
      const err = await res.json();
      setNotice(err.error || 'Gagal mengunggah file.');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0B09] text-[#F3E5AB] flex items-center justify-center">
        Memuat Client Dashboard...
      </div>
    );
  }

  const updateInv = (patch: Partial<EventRecord['invitation_data']>) => {
    if (!selectedEvent) return;
    setSelectedEvent({
      ...selectedEvent,
      invitation_data: { ...selectedEvent.invitation_data, ...patch },
    });
  };

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] flex">
      {/* SIDEBAR */}
      <aside className="w-64 shrink-0 border-r border-[#D4AF37]/20 bg-[#14100D] p-4 hidden lg:flex flex-col">
        <div className="flex items-center gap-2 px-3 py-3 mb-6">
          <Crown className="w-5 h-5 text-[#D4AF37]" />
          <span className="font-serif text-lg font-semibold gold-gradient-text">SHINE CLIENT</span>
        </div>
        <nav className="space-y-1 flex-1">
          {MENU.map((m) => (
            <button
              key={m.id}
              onClick={() => setTab(m.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition ${
                tab === m.id
                  ? 'bg-[#D4AF37] text-[#0E0B09] font-semibold'
                  : 'text-[#E5DEC9]/75 hover:bg-white/5'
              }`}
            >
              <m.icon className="w-4 h-4" />
              <span>{m.label}</span>
            </button>
          ))}
        </nav>
        <button
          onClick={handleLogout}
          className="mt-4 flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs text-red-300 hover:bg-red-500/10"
        >
          <LogOut className="w-4 h-4" /> Keluar
        </button>
      </aside>

      {/* MAIN */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#F3E5AB]">
              Selamat Datang, {user?.name}
            </h1>
            <p className="text-xs text-[#E5DEC9]/65">Kelola undangan digital & virtual photobooth Anda</p>
          </div>
          {selectedEvent && (
            <div className="flex gap-2">
              <Link
                href={`/invitation/${selectedEvent.invitation_slug}`}
                target="_blank"
                className="px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-xs text-[#F3E5AB] flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Preview Undangan
              </Link>
              <Link
                href={`/photobooth/${selectedEvent.event_id}`}
                target="_blank"
                className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-1.5"
              >
                <Camera className="w-3.5 h-3.5" /> Buka Photobooth
              </Link>
            </div>
          )}
        </div>

        {notice && (
          <div className="mb-6 p-4 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-xs text-[#F3E5AB] flex justify-between">
            <span>{notice}</span>
            <button onClick={() => setNotice('')}>✕</button>
          </div>
        )}

        {tab === 'overview' && selectedEvent && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="glass-luxury rounded-2xl p-5">
                <div className="text-xs text-[#E5DEC9]/70">Status Publikasi</div>
                <div className="font-serif text-xl text-[#F3E5AB] mt-1 uppercase">{selectedEvent.status}</div>
                <button
                  onClick={handleTogglePublish}
                  className="mt-2 px-3 py-1 rounded-lg bg-[#D4AF37]/20 text-[#D4AF37] text-[11px] font-semibold"
                >
                  {selectedEvent.status === 'active' ? 'Jadikan Draft' : 'Publikasikan'}
                </button>
              </div>
              <div className="glass-luxury rounded-2xl p-5">
                <div className="text-xs text-[#E5DEC9]/70">Pengunjung Undangan</div>
                <div className="font-serif text-3xl font-bold text-[#D4AF37] mt-1">
                  {selectedEvent.views_count || 0}
                </div>
              </div>
              <div className="glass-luxury rounded-2xl p-5">
                <div className="text-xs text-[#E5DEC9]/70">RSVP Hadir / Total</div>
                <div className="font-serif text-3xl font-bold text-[#D4AF37] mt-1">
                  {rsvps.filter((r) => r.attendance === 'hadir').length} / {rsvps.length}
                </div>
              </div>
              <div className="glass-luxury rounded-2xl p-5">
                <div className="text-xs text-[#E5DEC9]/70">Tamu Check-In</div>
                <div className="font-serif text-3xl font-bold text-[#D4AF37] mt-1">
                  {guests.filter((g) => g.checked_in).length} / {guests.length}
                </div>
              </div>
            </div>

            <div className="glass-luxury rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-xs text-[#D4AF37] uppercase tracking-wider">URL Undangan Unik Anda</div>
                <div className="text-sm font-mono text-[#F3E5AB]">
                  /invitation/{selectedEvent.invitation_slug}
                </div>
              </div>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/invitation/${selectedEvent.invitation_slug}`);
                  setNotice('Link undangan berhasil disalin!');
                }}
                className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Salin Link Undangan
              </button>
            </div>
          </div>
        )}

        {tab === 'events' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {events.map((ev) => (
              <div key={ev.event_id} className="glass-luxury rounded-2xl p-5 space-y-3">
                <div className="font-serif text-xl text-[#F3E5AB]">{ev.event_name}</div>
                <div className="text-xs text-[#E5DEC9]/70">Tanggal: {ev.event_date} • Status: {ev.status}</div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      loadEventDetails(ev.event_id);
                      setTab('editor');
                    }}
                    className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold"
                  >
                    Edit Undangan
                  </button>
                  <Link
                    href={`/invitation/${ev.invitation_slug}`}
                    target="_blank"
                    className="px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-xs"
                  >
                    Preview
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'editor' && selectedEvent && (
          <div className="glass-luxury rounded-2xl p-6 space-y-6 max-w-4xl">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl text-[#F3E5AB]">Invitation Editor Lengkap</h2>
              <button
                onClick={handleSaveInvitation}
                className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0E0B09] font-semibold text-xs flex items-center gap-2"
              >
                <Save className="w-4 h-4" /> Simpan Semua Perubahan
              </button>
            </div>

            {/* Google Drive Folder Link Per Client */}
            <div className="p-4 rounded-2xl bg-[#D4AF37]/10 space-y-2 border border-[#D4AF37]/35">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37] flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4" /> Link Google Drive Event Anda
              </h3>
              <p className="text-[11px] text-[#E5DEC9]/75">
                Tempel link folder Google Drive Anda sendiri (pastikan akses Editor/Anyone sesuai pengaturan Apps Script) agar foto undangan &amp; hasil Virtual Photobooth tamu langsung tersimpan ke Drive Anda.
              </p>
              <input
                type="text"
                placeholder="https://drive.google.com/drive/folders/..."
                value={selectedEvent.google_drive_folder_url || ''}
                onChange={(e) => setSelectedEvent({ ...selectedEvent, google_drive_folder_url: e.target.value })}
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-[#D4AF37]/35 text-xs"
              />
            </div>

            {/* Salam & Ayat Suci */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Salam Pembuka &amp; Ayat Suci</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Mode Agama</label>
                  <select
                    value={selectedEvent.invitation_data.religion_mode || 'islam'}
                    onChange={(e) => updateInv({ religion_mode: e.target.value as 'islam' | 'general' })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  >
                    <option value="islam">Islam (Bismillah &amp; Ayat Al-Qur&apos;an)</option>
                    <option value="general">Umum / Nasional</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Pilih Ayat Al-Qur&apos;an</label>
                  <select
                    value={selectedEvent.invitation_data.ayah_id || 'ar-rum-21'}
                    onChange={(e) =>
                      updateInv({ ayah_id: e.target.value as 'ar-rum-21' | 'an-nisa-1' | 'al-furqan-74' })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  >
                    {QURAN_AYAT_OPTIONS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.surah} Ayat {a.ayahNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Mempelai */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Data Mempelai</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Nama Mempelai Pria</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.groom_name}
                    onChange={(e) => updateInv({ groom_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Nama Mempelai Wanita</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.bride_name}
                    onChange={(e) => updateInv({ bride_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Lokasi & Google Maps */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Lokasi Acara, Foto Venue &amp; Google Maps</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Nama Tempat / Venue</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.venue_name || ''}
                    onChange={(e) => updateInv({ venue_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Link Google Maps</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.maps_url}
                    onChange={(e) => updateInv({ maps_url: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Latitude</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.venue_lat || ''}
                    onChange={(e) => updateInv({ venue_lat: e.target.value })}
                    placeholder="-7.8053"
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Longitude</label>
                  <input
                    type="text"
                    value={selectedEvent.invitation_data.venue_lng || ''}
                    onChange={(e) => updateInv({ venue_lng: e.target.value })}
                    placeholder="110.3642"
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#E5DEC9]/70 block mb-1">Alamat Lengkap</label>
                <input
                  type="text"
                  value={selectedEvent.invitation_data.venue_address || ''}
                  onChange={(e) => updateInv({ venue_address: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-[#E5DEC9]/70 block mb-1">Unggah Foto Venue (ke Google Drive Event)</label>
                <input type="file" accept="image/*" onChange={handleVenuePhotoUpload} className="text-xs" />
              </div>
            </div>

            {/* Personal Letters */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Surat Mempelai &amp; Doa Orang Tua</h3>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Surat Mempelai Pria</label>
                  <textarea
                    rows={3}
                    value={selectedEvent.invitation_data.groom_letter || ''}
                    onChange={(e) => updateInv({ groom_letter: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#E5DEC9]/70 block mb-1">Surat Mempelai Wanita</label>
                  <textarea
                    rows={3}
                    value={selectedEvent.invitation_data.bride_letter || ''}
                    onChange={(e) => updateInv({ bride_letter: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-[#E5DEC9]/70 block mb-1">Pesan &amp; Doa Orang Tua</label>
                <textarea
                  rows={2}
                  value={selectedEvent.invitation_data.parents_message || ''}
                  onChange={(e) => updateInv({ parents_message: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs"
                />
              </div>
            </div>

            {/* Tradisi Jawa Toggles */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Tradisi Adat Jawa yang Ditampilkan</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {JAVANESE_TRADITIONS.map((tr) => {
                  const enabled = selectedEvent.invitation_data.traditions_enabled || JAVANESE_TRADITIONS.map((x) => x.id);
                  const checked = enabled.includes(tr.id);
                  return (
                    <label key={tr.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const next = e.target.checked
                            ? [...enabled, tr.id]
                            : enabled.filter((id) => id !== tr.id);
                          updateInv({ traditions_enabled: next });
                        }}
                      />
                      <span>{tr.title.split(' &')[0]}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Section Visibility Toggles */}
            <div className="p-4 rounded-2xl bg-black/30 space-y-3 border border-white/10">
              <h3 className="text-xs uppercase tracking-widest text-[#D4AF37]">Aktif / Nonaktifkan Bagian Undangan</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {(
                  [
                    ['show_greeting', 'Salam Pembuka'],
                    ['show_ayah', 'Ayat Suci'],
                    ['show_couple', 'Mempelai'],
                    ['show_love_story', 'Love Story'],
                    ['show_quote', 'Kutipan Cinta'],
                    ['show_schedule', 'Jadwal Acara'],
                    ['show_countdown', 'Countdown'],
                    ['show_location', 'Foto & Maps'],
                    ['show_gallery', 'Galeri'],
                    ['show_dress_code', 'Dress Code'],
                    ['show_gift', 'Wedding Gift'],
                    ['show_rsvp', 'RSVP'],
                    ['show_wishes', 'Buku Tamu'],
                  ] as const
                ).map(([key, label]) => {
                  const cfg = selectedEvent.invitation_data.sections_config || {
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
                  return (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={cfg[key]}
                        onChange={(e) =>
                          updateInv({
                            sections_config: { ...cfg, [key]: e.target.checked },
                          })
                        }
                      />
                      <span>{label}</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {tab === 'photobooth' && selectedEvent && (
          <div className="glass-luxury rounded-2xl p-6 max-w-xl space-y-4">
            <h2 className="font-serif text-2xl text-[#F3E5AB]">Pengaturan Virtual Photobooth</h2>
            <div>
              <label className="text-xs text-[#D4AF37] block mb-1">Judul Event di Frame</label>
              <input
                type="text"
                value={selectedEvent.invitation_data.photobooth_config.event_title}
                onChange={(e) =>
                  updateInv({
                    photobooth_config: {
                      ...selectedEvent.invitation_data.photobooth_config,
                      event_title: e.target.value,
                    },
                  })
                }
                className="w-full px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-sm"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={handleSaveInvitation}
                className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0E0B09] font-semibold text-xs"
              >
                Simpan Konfigurasi
              </button>
              <Link
                href={`/photobooth/${selectedEvent.event_id}`}
                target="_blank"
                className="px-5 py-2.5 rounded-xl border border-[#D4AF37]/40 text-xs"
              >
                Buka Halaman Photobooth Tamu
              </Link>
            </div>
          </div>
        )}

        {tab === 'rsvp' && (
          <div className="space-y-6">
            {/* QR Check-In Scanner / Lookup */}
            <div className="glass-luxury rounded-2xl p-4 flex flex-wrap items-center gap-3">
              <QrCode className="w-5 h-5 text-[#D4AF37]" />
              <input
                type="text"
                placeholder="Masukkan / Scan Kode QR Tamu (misal: SM-001-...)"
                value={qrInput}
                onChange={(e) => setQrInput(e.target.value)}
                className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs flex-1"
              />
              <button
                onClick={() => handleCheckIn({ qr_token: qrInput.trim(), checked_in: true })}
                className="px-4 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-semibold flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4" /> Check-In QR
              </button>
            </div>

            <form onSubmit={handleAddGuest} className="glass-luxury rounded-2xl p-4 flex flex-wrap gap-3">
              <input
                type="text"
                placeholder="Nama Tamu"
                value={newGuestName}
                onChange={(e) => setNewGuestName(e.target.value)}
                required
                className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs flex-1"
              />
              <input
                type="text"
                placeholder="No. WhatsApp (misal: 62812...)"
                value={newGuestPhone}
                onChange={(e) => setNewGuestPhone(e.target.value)}
                className="px-3 py-2 rounded-xl bg-black/40 border border-white/15 text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Tambah Tamu
              </button>
            </form>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="glass-luxury rounded-2xl p-5 space-y-3">
                <h3 className="font-serif text-xl text-[#F3E5AB]">Daftar Tamu &amp; WhatsApp ({guests.length})</h3>
                {guests.map((g) => {
                  const invUrl =
                    typeof window !== 'undefined' && selectedEvent
                      ? `${window.location.origin}/invitation/${selectedEvent.invitation_slug}?to=${encodeURIComponent(g.name)}`
                      : '';
                  const waText = encodeURIComponent(
                    `Kepada Yth. ${g.name}, kami mengundang Anda menghadiri pernikahan kami. Buka undangan: ${invUrl}`
                  );
                  const cleanPhone = g.phone.replace(/^0/, '62').replace(/\D/g, '');
                  return (
                    <div key={g.guest_id} className="p-3 rounded-xl bg-black/30 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium flex items-center gap-2">
                            <span>{g.name}</span>
                            {g.checked_in && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px]">
                                Checked-In
                              </span>
                            )}
                          </div>
                          <div className="text-[#E5DEC9]/60">
                            {g.phone} {g.qr_token ? `• QR: ${g.qr_token}` : ''}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCheckIn({ guest_id: g.guest_id, checked_in: !g.checked_in })}
                            className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px]"
                          >
                            {g.checked_in ? 'Batal Check-In' : 'Check-In'}
                          </button>
                          <a
                            href={`https://wa.me/${cleanPhone}?text=${waText}`}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center gap-1 text-[10px]"
                          >
                            <Share2 className="w-3 h-3" /> WA
                          </a>
                          <button onClick={() => handleDeleteGuest(g.guest_id)} className="text-red-400">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="glass-luxury rounded-2xl p-5 space-y-3">
                <h3 className="font-serif text-xl text-[#F3E5AB]">Moderasi RSVP &amp; Ucapan ({rsvps.length})</h3>
                {rsvps.map((r) => (
                  <div key={r.rsvp_id} className="p-3 rounded-xl bg-black/30 text-xs space-y-1.5">
                    <div className="flex justify-between font-medium items-center">
                      <span>{r.guest_name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[#D4AF37] uppercase">{r.attendance}</span>
                        <button
                          onClick={() => handleToggleRsvpHidden(r.rsvp_id, r.is_hidden)}
                          title={r.is_hidden ? 'Tampilkan Ucapan' : 'Sembunyikan Ucapan'}
                          className="text-[#F3E5AB]"
                        >
                          {r.is_hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                        <button onClick={() => handleDeleteRsvp(r.rsvp_id)} className="text-red-400">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[#E5DEC9]/75">{r.message}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'gallery' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {gallery.map((g) => (
              <div key={g.media_id} className="glass-luxury rounded-2xl overflow-hidden">
                <img src={g.url} alt={g.caption} className="w-full h-40 object-cover" />
                <div className="p-2 text-xs truncate">{g.caption}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'upload' && (
          <div className="glass-luxury rounded-2xl p-8 max-w-lg text-center space-y-4">
            <Upload className="w-10 h-10 text-[#D4AF37] mx-auto" />
            <h3 className="font-serif text-xl text-[#F3E5AB]">Unggah Foto ke Folder Event</h3>
            <p className="text-xs text-[#E5DEC9]/70">Format: JPG, PNG, WEBP (Maks. 10 MB)</p>
            <input type="file" accept="image/*" onChange={handleFileUpload} className="text-xs" />
          </div>
        )}

        {tab === 'account' && user && (
          <div className="glass-luxury rounded-2xl p-6 max-w-md space-y-2 text-sm">
            <div><span className="text-[#D4AF37]">Nama:</span> {user.name}</div>
            <div><span className="text-[#D4AF37]">Email:</span> {user.email}</div>
            <div><span className="text-[#D4AF37]">Role:</span> {user.role}</div>
            <div><span className="text-[#D4AF37]">Status:</span> {user.status}</div>
          </div>
        )}
      </main>
    </div>
  );
}
