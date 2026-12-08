'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard,
  Users,
  Calendar,
  ShoppingBag,
  Palette,
  Camera,
  Package as PackageIcon,
  Image as ImageIcon,
  FolderOpen,
  CreditCard,
  Settings,
  Shield,
  Activity,
  LogOut,
  Crown,
  CheckCircle,
  XCircle,
  KeyRound,
} from 'lucide-react';
import {
  ActivityLog,
  EventRecord,
  GalleryItem,
  InvitationTheme,
  Order,
  Package,
  Payment,
  PhotoboothTheme,
  SafeUser,
  SiteSettings,
} from '@/types';

const MENU = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'events', label: 'Events', icon: Calendar },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'themes', label: 'Invitation Themes', icon: Palette },
  { id: 'photobooth', label: 'Photobooth Themes', icon: Camera },
  { id: 'packages', label: 'Packages & Pricing', icon: PackageIcon },
  { id: 'gallery', label: 'Gallery', icon: ImageIcon },
  { id: 'media', label: 'Media Library', icon: FolderOpen },
  { id: 'transactions', label: 'Transactions', icon: CreditCard },
  { id: 'settings', label: 'Website Settings', icon: Settings },
  { id: 'users', label: 'User Management', icon: Shield },
  { id: 'logs', label: 'Activity Logs', icon: Activity },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [tab, setTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Record<string, number>>({});
  const [users, setUsers] = useState<SafeUser[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [themes, setThemes] = useState<InvitationTheme[]>([]);
  const [pbThemes, setPbThemes] = useState<PhotoboothTheme[]>([]);
  const [packages, setPackages] = useState<Package[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [notice, setNotice] = useState('');

  const loadData = async () => {
    const res = await fetch('/api/admin/overview');
    if (res.status === 401 || res.status === 403) {
      router.push('/login');
      return;
    }
    const data = await res.json();
    setStats(data.stats || {});
    setUsers(data.users || []);
    setEvents(data.events || []);
    setOrders(data.orders || []);
    setThemes(data.themes || []);
    setPbThemes(data.photoboothThemes || []);
    setPackages(data.packages || []);
    setGallery(data.gallery || []);
    setPayments(data.payments || []);
    setLogs(data.logs || []);
    setSettings(data.settings || null);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApproveOrder = async (orderId: string, status: 'approved' | 'rejected') => {
    const res = await fetch('/api/orders', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        order_id: orderId,
        order_status: status,
        payment_status: status === 'approved' ? 'paid' : 'failed',
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(
        status === 'approved'
          ? `Order ${orderId} disetujui! Event ${data.createdEvent?.event_id} dibuat.${
              data.generatedPassword ? ` Password akun baru: ${data.generatedPassword}` : ''
            }`
          : `Order ${orderId} ditolak.`
      );
      loadData();
    }
  };

  const adminAction = async (entity: string, action: string, payload: Record<string, unknown>) => {
    const res = await fetch('/api/admin/manage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity, action, payload }),
    });
    if (res.ok) {
      setNotice(`Perubahan ${entity} berhasil disimpan.`);
      loadData();
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0E0B09] text-[#F3E5AB] flex items-center justify-center">
        Memuat Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] flex">
      {/* SIDEBAR */}
      <aside className="w-64 shrink-0 border-r border-[#D4AF37]/20 bg-[#14100D] p-4 hidden lg:flex flex-col">
        <div className="flex items-center gap-2 px-3 py-3 mb-6">
          <Crown className="w-5 h-5 text-[#D4AF37]" />
          <span className="font-serif text-lg font-semibold gold-gradient-text">SHINE ADMIN</span>
        </div>
        <nav className="space-y-1 flex-1 overflow-y-auto">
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

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6 sm:p-8 overflow-y-auto">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#F3E5AB] capitalize">
              {MENU.find((m) => m.id === tab)?.label}
            </h1>
            <p className="text-xs text-[#E5DEC9]/65">Shine Moment SaaS Control Center</p>
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <select
              value={tab}
              onChange={(e) => setTab(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#1A1412] border border-[#D4AF37]/30 text-xs"
            >
              {MENU.map((m) => (
                <option key={m.id} value={m.id}>{m.label}</option>
              ))}
            </select>
            <button onClick={handleLogout} className="p-2 rounded-xl bg-red-500/20 text-red-300">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {notice && (
          <div className="mb-6 p-4 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-xs text-[#F3E5AB] flex items-center justify-between">
            <span>{notice}</span>
            <button onClick={() => setNotice('')} className="text-[#D4AF37] font-bold">✕</button>
          </div>
        )}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Total Pelanggan', val: stats.totalCustomers },
                { label: 'Total Event', val: stats.totalEvents },
                { label: 'Undangan Aktif', val: stats.activeInvitations },
                { label: 'Pesanan Baru', val: stats.newOrders },
                { label: 'Menunggu Bayar', val: stats.pendingPayments },
                { label: 'Photobooth Aktif', val: stats.activePhotobooths },
                { label: 'Total Pendapatan', val: `Rp ${(stats.totalRevenue || 0).toLocaleString('id-ID')}` },
              ].map((kpi) => (
                <div key={kpi.label} className="glass-luxury rounded-2xl p-5">
                  <div className="text-xs text-[#E5DEC9]/70 mb-1">{kpi.label}</div>
                  <div className="font-serif text-2xl font-bold text-[#D4AF37]">{kpi.val}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {(tab === 'customers' || tab === 'users') && (
          <div className="glass-luxury rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D4AF37]/20 text-[#D4AF37]">
                <tr>
                  <th className="p-4">Nama</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.user_id} className="border-b border-white/5">
                    <td className="p-4 font-medium">{u.name}</td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4 uppercase">{u.role}</td>
                    <td className="p-4">{u.status}</td>
                    <td className="p-4 flex gap-2">
                      <button
                        onClick={() => adminAction('user', 'toggle_status', { user_id: u.user_id })}
                        className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20"
                      >
                        {u.status === 'active' ? 'Nonaktifkan' : 'Aktifkan'}
                      </button>
                      <button
                        onClick={() => adminAction('user', 'reset_password', { user_id: u.user_id })}
                        className="px-3 py-1 rounded-lg bg-[#D4AF37]/20 text-[#F3E5AB] flex items-center gap-1"
                      >
                        <KeyRound className="w-3 h-3" /> Reset PW
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'events' && (
          <div className="glass-luxury rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D4AF37]/20 text-[#D4AF37]">
                <tr>
                  <th className="p-4">Event ID</th>
                  <th className="p-4">Nama Event</th>
                  <th className="p-4">Owner ID</th>
                  <th className="p-4">Slug</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {events.map((ev) => (
                  <tr key={ev.event_id} className="border-b border-white/5">
                    <td className="p-4 font-mono">{ev.event_id}</td>
                    <td className="p-4 font-medium">{ev.event_name}</td>
                    <td className="p-4 font-mono">{ev.owner_id}</td>
                    <td className="p-4">
                      <Link href={`/invitation/${ev.invitation_slug}`} target="_blank" className="text-[#D4AF37] underline">
                        /invitation/{ev.invitation_slug}
                      </Link>
                    </td>
                    <td className="p-4">{ev.status}</td>
                    <td className="p-4">
                      <Link href={`/photobooth/${ev.event_id}`} target="_blank" className="px-3 py-1 rounded-lg bg-[#D4AF37]/20 text-[#F3E5AB]">
                        Photobooth
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'orders' && (
          <div className="glass-luxury rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D4AF37]/20 text-[#D4AF37]">
                <tr>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Pelanggan</th>
                  <th className="p-4">Event</th>
                  <th className="p-4">Total</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Verifikasi</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.order_id} className="border-b border-white/5">
                    <td className="p-4 font-mono">{o.order_id}</td>
                    <td className="p-4">
                      <div className="font-medium">{o.customer_name}</div>
                      <div className="text-[#E5DEC9]/60">{o.customer_email}</div>
                    </td>
                    <td className="p-4">{o.event_name}</td>
                    <td className="p-4">Rp {o.amount.toLocaleString('id-ID')}</td>
                    <td className="p-4">{o.order_status} ({o.payment_status})</td>
                    <td className="p-4 flex gap-2">
                      {o.order_status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApproveOrder(o.order_id, 'approved')}
                            className="px-3 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 flex items-center gap-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" /> Approve
                          </button>
                          <button
                            onClick={() => handleApproveOrder(o.order_id, 'rejected')}
                            className="px-3 py-1 rounded-lg bg-red-500/20 text-red-300 flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" /> Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'themes' && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {themes.map((t) => (
              <div key={t.theme_id} className="glass-luxury rounded-2xl p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-serif text-lg text-[#F3E5AB]">{t.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#D4AF37]">
                    {t.adat_label}
                  </span>
                </div>
                <p className="text-xs text-[#E5DEC9]/70">{t.description}</p>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xs font-semibold">Rp {t.price.toLocaleString('id-ID')}</span>
                  <button
                    onClick={() => adminAction('theme', 'toggle', { theme_id: t.theme_id })}
                    className="px-3 py-1 rounded-lg bg-white/10 text-xs"
                  >
                    {t.is_active ? 'Aktif' : 'Nonaktif'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'photobooth' && (
          <div className="grid sm:grid-cols-2 gap-4">
            {pbThemes.map((pb) => (
              <div key={pb.pb_theme_id} className="glass-luxury rounded-2xl p-5 flex justify-between items-center">
                <div>
                  <div className="font-serif text-lg text-[#F3E5AB]">{pb.name}</div>
                  <div className="text-xs text-[#E5DEC9]/70">Kategori: {pb.adat_category} • Style: {pb.frame_style}</div>
                </div>
                <span className="w-6 h-6 rounded-full border border-white/20" style={{ backgroundColor: pb.accent_color }} />
              </div>
            ))}
          </div>
        )}

        {tab === 'packages' && (
          <div className="grid md:grid-cols-3 gap-4">
            {packages.map((p) => (
              <div key={p.package_id} className="glass-luxury rounded-2xl p-5 space-y-3">
                <div className="font-serif text-xl text-[#F3E5AB]">{p.name}</div>
                <div className="text-2xl font-bold text-[#D4AF37]">Rp {p.price.toLocaleString('id-ID')}</div>
                <div className="text-xs text-[#E5DEC9]/70">Durasi: {p.duration_days} hari</div>
                <button
                  onClick={() => adminAction('package', 'update', { package_id: p.package_id, price: p.price + 50000 })}
                  className="px-3 py-1.5 rounded-lg bg-[#D4AF37]/20 text-xs text-[#F3E5AB]"
                >
                  + Rp 50.000
                </button>
              </div>
            ))}
          </div>
        )}

        {(tab === 'gallery' || tab === 'media') && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {gallery.map((g) => (
              <div key={g.media_id} className="glass-luxury rounded-2xl overflow-hidden">
                <img src={g.url} alt={g.caption} className="w-full h-40 object-cover" />
                <div className="p-3 text-xs truncate">{g.caption}</div>
              </div>
            ))}
          </div>
        )}

        {tab === 'transactions' && (
          <div className="glass-luxury rounded-2xl overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#D4AF37]/20 text-[#D4AF37]">
                <tr>
                  <th className="p-4">Payment ID</th>
                  <th className="p-4">Order ID</th>
                  <th className="p-4">Jumlah</th>
                  <th className="p-4">Metode</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((pay) => (
                  <tr key={pay.payment_id} className="border-b border-white/5">
                    <td className="p-4 font-mono">{pay.payment_id}</td>
                    <td className="p-4 font-mono">{pay.order_id}</td>
                    <td className="p-4">Rp {pay.amount.toLocaleString('id-ID')}</td>
                    <td className="p-4">{pay.method}</td>
                    <td className="p-4">{pay.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === 'settings' && settings && (
          <div className="glass-luxury rounded-2xl p-6 max-w-2xl space-y-4">
            <div>
              <label className="text-xs text-[#D4AF37] block mb-1">Hero Title</label>
              <input
                type="text"
                value={settings.hero_title}
                onChange={(e) => setSettings({ ...settings, hero_title: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-[#D4AF37] block mb-1">Hero Subtitle</label>
              <textarea
                rows={3}
                value={settings.hero_subtitle}
                onChange={(e) => setSettings({ ...settings, hero_subtitle: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-black/40 border border-white/15 text-sm"
              />
            </div>
            <button
              onClick={() => adminAction('settings', 'update', settings as unknown as Record<string, unknown>)}
              className="px-6 py-2.5 rounded-xl bg-[#D4AF37] text-[#0E0B09] font-semibold text-xs"
            >
              Simpan Pengaturan Website
            </button>
          </div>
        )}

        {tab === 'logs' && (
          <div className="glass-luxury rounded-2xl p-4 space-y-2 max-h-[600px] overflow-y-auto">
            {logs.map((l) => (
              <div key={l.log_id} className="p-3 rounded-xl bg-black/30 text-xs flex justify-between gap-4">
                <div>
                  <span className="text-[#D4AF37] font-mono mr-2">[{l.action}]</span>
                  <span>{l.details}</span>
                </div>
                <span className="text-[#E5DEC9]/50 shrink-0">{l.created_at.slice(0, 19)}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
