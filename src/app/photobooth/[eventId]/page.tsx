'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Camera, RefreshCw, Download, Save, Sparkles, ArrowLeft } from 'lucide-react';

const FILTERS = [
  { id: 'none', label: 'Normal', css: 'none' },
  { id: 'warm', label: 'Warm Gold', css: 'sepia(0.25) saturate(1.2) brightness(1.05)' },
  { id: 'vintage', label: 'Vintage', css: 'sepia(0.55) contrast(1.1)' },
  { id: 'bw', label: 'Classic B&W', css: 'grayscale(1) contrast(1.15)' },
];

const FRAMES = [
  { id: 'gold', label: 'Champagne Gold', border: '#D4AF37', bg: '#1A1412' },
  { id: 'jawa', label: 'Keraton Jawa', border: '#C5A059', bg: '#2A1810' },
  { id: 'maroon', label: 'Songket Minang', border: '#D4AF37', bg: '#3B0D0D' },
  { id: 'sunda', label: 'Sunda Floral', border: '#C5A059', bg: '#1E3A2A' },
  { id: 'bali', label: 'Puri Agung Bali', border: '#B8860B', bg: '#1C1410' },
];

export default function VirtualPhotoboothPage() {
  const params = useParams();
  const eventId = String(params?.eventId || 'evt-001');
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [filter, setFilter] = useState(FILTERS[0]);
  const [frame, setFrame] = useState(FRAMES[0]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturedUrl, setCapturedUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        setCameraError('');
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        setCameraError('Izin kamera diperlukan untuk menggunakan Virtual Photobooth.');
      }
    })();

    return () => {
      stream?.getTracks().forEach((t) => t.stop());
    };
  }, [facingMode]);

  const takePhoto = () => {
    setCountdown(3);
    let count = 3;
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdown(count);
      } else {
        clearInterval(timer);
        setCountdown(null);
        captureToCanvas();
      }
    }, 1000);
  };

  const captureToCanvas = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const w = 720;
    const h = 900;
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Frame background
    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, w, h);

    // Gold border
    ctx.strokeStyle = frame.border;
    ctx.lineWidth = 12;
    ctx.strokeRect(24, 24, w - 48, h - 48);

    // Draw video frame
    ctx.save();
    ctx.filter = filter.css;
    ctx.drawImage(video, 56, 64, w - 112, h - 220);
    ctx.restore();

    // Event Caption
    ctx.fillStyle = frame.border;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHINE MOMENT PHOTOBOOTH', w / 2, h - 92);
    ctx.fillStyle = '#F7F3EB';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Event: ${eventId} • ${new Date().toLocaleDateString('id-ID')}`, w / 2, h - 58);

    setCapturedUrl(canvas.toDataURL('image/png'));
  };

  const handleSaveToGallery = async () => {
    if (!capturedUrl) return;
    setSaving(true);
    setSavedMsg('');
    try {
      const blob = await (await fetch(capturedUrl)).blob();
      const formData = new FormData();
      formData.append('file', new File([blob], `photobooth-${Date.now()}.png`, { type: 'image/png' }));
      formData.append('event_id', eventId);
      formData.append('subfolder', 'PHOTOBOOTH');
      formData.append('photobooth_guest', 'true');
      formData.append('caption', 'Virtual Photobooth Guest');

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (res.ok) {
        setSavedMsg('Foto berhasil disimpan ke Galeri Event!');
      } else {
        setSavedMsg('Gagal menyimpan ke galeri.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs text-[#E5DEC9]/75 hover:text-[#D4AF37] flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Link>
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Sparkles className="w-4 h-4" />
            <span className="font-serif text-lg font-semibold">Virtual Photobooth</span>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 items-start">
          {/* CAMERA / RESULT */}
          <div className="glass-luxury rounded-3xl p-4 relative overflow-hidden">
            {cameraError ? (
              <div className="aspect-[4/5] flex items-center justify-center text-center p-6 text-sm text-red-300">
                {cameraError}
              </div>
            ) : capturedUrl ? (
              <img src={capturedUrl} alt="Photobooth Result" className="w-full rounded-2xl" />
            ) : (
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                  style={{ filter: filter.css }}
                />
                {countdown !== null && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="font-serif text-8xl font-bold text-[#D4AF37] animate-ping">
                      {countdown}
                    </span>
                  </div>
                )}
              </div>
            )}
            <canvas ref={canvasRef} className="hidden" />
          </div>

          {/* CONTROLS */}
          <div className="glass-luxury rounded-3xl p-6 space-y-6">
            <div>
              <label className="text-xs text-[#D4AF37] uppercase tracking-wider block mb-2">Pilih Frame</label>
              <div className="flex flex-wrap gap-2">
                {FRAMES.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFrame(f)}
                    className={`px-3 py-1.5 rounded-xl text-xs border ${
                      frame.id === f.id ? 'bg-[#D4AF37] text-[#0E0B09] border-[#D4AF37] font-semibold' : 'border-white/15'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-[#D4AF37] uppercase tracking-wider block mb-2">Filter Foto</label>
              <div className="flex flex-wrap gap-2">
                {FILTERS.map((fl) => (
                  <button
                    key={fl.id}
                    onClick={() => setFilter(fl)}
                    className={`px-3 py-1.5 rounded-xl text-xs border ${
                      filter.id === fl.id ? 'bg-[#D4AF37] text-[#0E0B09] border-[#D4AF37] font-semibold' : 'border-white/15'
                    }`}
                  >
                    {fl.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {!capturedUrl ? (
                <>
                  <button
                    onClick={takePhoto}
                    disabled={countdown !== null || Boolean(cameraError)}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Ambil Foto
                  </button>
                  <button
                    onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
                    className="px-4 py-3 rounded-xl border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" /> Putar Kamera
                  </button>
                </>
              ) : (
                <>
                  <a
                    href={capturedUrl}
                    download={`shine-moment-${Date.now()}.png`}
                    className="flex-1 py-3 rounded-xl bg-[#D4AF37] text-[#0E0B09] font-semibold text-xs flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download
                  </a>
                  <button
                    onClick={handleSaveToGallery}
                    disabled={saving}
                    className="flex-1 py-3 rounded-xl border border-[#D4AF37] text-[#F3E5AB] font-semibold text-xs flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan ke Galeri'}
                  </button>
                  <button
                    onClick={() => {
                      setCapturedUrl(null);
                      setSavedMsg('');
                    }}
                    className="w-full py-2.5 rounded-xl bg-white/10 text-xs"
                  >
                    Foto Ulang
                  </button>
                </>
              )}
            </div>

            {savedMsg && <p className="text-xs text-emerald-300">{savedMsg}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
