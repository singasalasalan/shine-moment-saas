'use client';

import { useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import {
  Camera,
  RefreshCw,
  Download,
  Save,
  Sparkles,
  ArrowLeft,
  Zap,
  Upload,
  QrCode,
  RotateCcw,
  Mic,
  Square,
} from 'lucide-react';

const STUDIO_FILTERS = [
  { id: 'none', label: 'Normal', css: 'none' },
  { id: 'warm', label: 'Warm Gold', css: 'sepia(0.22) saturate(1.18) brightness(1.03)' },
  { id: 'soft', label: 'Soft Glow', css: 'brightness(1.07) contrast(0.95) saturate(1.05)' },
  { id: 'bw', label: 'Classic B&W', css: 'grayscale(1) contrast(1.12)' },
];

const CULTURAL_FRAMES = [
  { id: 'jawa', label: 'Keraton Jawa', border: '#D4AF37', bg: '#1D120C', subtitle: 'Pawiwahan Agung' },
  { id: 'sunda', label: 'Sunda Parahyangan', border: '#C5A059', bg: '#183324', subtitle: 'Taman Asri' },
  { id: 'minang', label: 'Songket Minang', border: '#D4AF37', bg: '#3B0D0D', subtitle: 'Baralek Gadang' },
  { id: 'bali', label: 'Puri Agung Bali', border: '#D4AF37', bg: '#21150E', subtitle: 'Pawiwahan Suci' },
  { id: 'gold', label: 'Champagne Gold', border: '#D4AF37', bg: '#14100D', subtitle: 'Shine Moment' },
];

const LAYOUT_MODES = [
  { id: 'single', label: '1 Foto Portrait', slots: 1 },
  { id: 'strip3', label: '3-Photo Strip', slots: 3 },
  { id: 'grid4', label: '2x2 Grid (4 Foto)', slots: 4 },
];

function drawCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  filterCss: string
) {
  ctx.save();
  if (filterCss !== 'none') ctx.filter = filterCss;
  const imgRatio = img.width / img.height;
  const targetRatio = w / h;
  let sx = 0,
    sy = 0,
    sW = img.width,
    sH = img.height;
  if (imgRatio > targetRatio) {
    sW = img.height * targetRatio;
    sx = (img.width - sW) / 2;
  } else {
    sH = img.width / targetRatio;
    sy = (img.height - sH) / 2;
  }
  ctx.drawImage(img, sx, sy, sW, sH, x, y, w, h);
  ctx.restore();
}

export default function VirtualPhotoboothPage() {
  const params = useParams();
  const eventId = String(params?.eventId || 'demo');
  const isDemo = eventId === 'demo';
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirror, setMirror] = useState(true);
  const [flashEnabled, setFlashEnabled] = useState(true);
  const [isFlashActive, setIsFlashActive] = useState(false);

  const [filter, setFilter] = useState(STUDIO_FILTERS[0]);
  const [frame, setFrame] = useState(CULTURAL_FRAMES[0]);
  const [layout, setLayout] = useState(LAYOUT_MODES[1]);

  const [shots, setShots] = useState<string[]>([]);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [composedUrl, setComposedUrl] = useState<string | null>(null);
  const [cameraError, setCameraError] = useState('');

  const [saving, setSaving] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [savedMsg, setSavedMsg] = useState('');

  // Voice Note state
  const [recordingVoice, setRecordingVoice] = useState(false);
  const [voiceUrl, setVoiceUrl] = useState<string | null>(null);
  const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    (async () => {
      try {
        setCameraError('');
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 1600 } },
          audio: false,
        });
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        setCameraError('Kamera tidak tersedia. Gunakan tombol Upload Galeri di bawah.');
      }
    })();

    return () => stream?.getTracks().forEach((t) => t.stop());
  }, [facingMode]);

  const composeFinalStrip = async (captured: string[]) => {
    const canvas = document.createElement('canvas');
    const isGrid = layout.slots === 4;
    const isStrip = layout.slots === 3;
    canvas.width = isGrid ? 900 : 720;
    canvas.height = isStrip ? 1480 : 1080;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Frame Background
    ctx.fillStyle = frame.bg;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Double Luxury Border
    ctx.strokeStyle = frame.border;
    ctx.lineWidth = 10;
    ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 34, canvas.width - 68, canvas.height - 68);

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement>((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      });

    const imgs = await Promise.all(captured.map(loadImg));

    if (layout.slots === 1 && imgs[0]) {
      drawCover(ctx, imgs[0], 60, 64, 600, 820, filter.css);
    } else if (isStrip) {
      for (let i = 0; i < 3; i++) {
        if (imgs[i]) drawCover(ctx, imgs[i], 68, 64 + i * 405, 584, 380, filter.css);
      }
    } else if (isGrid) {
      const coords = [
        [60, 64],
        [462, 64],
        [60, 480],
        [462, 480],
      ];
      for (let i = 0; i < 4; i++) {
        if (imgs[i]) drawCover(ctx, imgs[i], coords[i][0], coords[i][1], 378, 396, filter.css);
      }
    }

    // Branding Footer
    ctx.fillStyle = frame.border;
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SHINE MOMENT', canvas.width / 2, canvas.height - 92);
    ctx.fillStyle = '#F7F3EB';
    ctx.font = '16px sans-serif';
    ctx.fillText(
      `${frame.label} • ${frame.subtitle} • ${new Date().toLocaleDateString('id-ID')}`,
      canvas.width / 2,
      canvas.height - 58
    );

    setComposedUrl(canvas.toDataURL('image/png'));
  };

  const captureSingleShot = (): string | null => {
    const video = videoRef.current;
    if (!video) return null;
    if (flashEnabled) {
      setIsFlashActive(true);
      setTimeout(() => setIsFlashActive(false), 180);
    }
    const c = document.createElement('canvas');
    c.width = video.videoWidth || 720;
    c.height = video.videoHeight || 960;
    const ctx = c.getContext('2d');
    if (!ctx) return null;
    if (mirror && facingMode === 'user') {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.9);
  };

  const runSession = () => {
    setShots([]);
    setComposedUrl(null);
    setSavedUrl(null);
    setSavedMsg('');

    const collected: string[] = [];
    const takeNext = () => {
      let count = 3;
      setCountdown(count);
      const timer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
        } else {
          clearInterval(timer);
          setCountdown(null);
          const shot = captureSingleShot();
          if (shot) {
            collected.push(shot);
            setShots([...collected]);
          }
          if (collected.length < layout.slots) {
            setTimeout(takeNext, 600);
          } else {
            composeFinalStrip(collected);
          }
        }
      }, 900);
    };
    takeNext();
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, layout.slots);
    if (!files.length) return;
    Promise.all(
      files.map(
        (f) =>
          new Promise<string>((res) => {
            const reader = new FileReader();
            reader.onload = () => res(String(reader.result));
            reader.readAsDataURL(f);
          })
      )
    ).then((urls) => {
      const filled = [...Array(layout.slots)].map((_, idx) => urls[idx] || urls[0]);
      setShots(filled);
      composeFinalStrip(filled);
    });
  };

  const toggleVoiceNote = async () => {
    if (recordingVoice && mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setRecordingVoice(false);
      return;
    }
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(audioStream);
      const chunks: BlobPart[] = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        setVoiceBlob(blob);
        setVoiceUrl(URL.createObjectURL(blob));
        audioStream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecordingVoice(true);
    } catch {
      setSavedMsg('Izin mikrofon diperlukan untuk merekam Voice Note.');
    }
  };

  const handleSaveToDrive = async () => {
    if (!composedUrl || isDemo) return;
    setSaving(true);
    setSavedMsg('');
    try {
      const blob = await (await fetch(composedUrl)).blob();
      const formData = new FormData();
      formData.append('file', new File([blob], `shine-photobooth-${Date.now()}.png`, { type: 'image/png' }));
      formData.append('event_id', eventId);
      formData.append('subfolder', 'PHOTOBOOTH');
      formData.append('photobooth_guest', 'true');
      formData.append('caption', `${frame.label} (${layout.label})`);

      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();

      if (voiceBlob) {
        const vForm = new FormData();
        vForm.append('file', new File([voiceBlob], `voicenote-${Date.now()}.webm`, { type: 'audio/webm' }));
        vForm.append('event_id', eventId);
        vForm.append('subfolder', 'PHOTOBOOTH');
        vForm.append('photobooth_guest', 'true');
        vForm.append('caption', 'Voice Note Ucapan');
        await fetch('/api/upload', { method: 'POST', body: vForm });
      }

      if (res.ok && data.media) {
        const fullUrl = data.media.url.startsWith('http')
          ? data.media.url
          : `${window.location.origin}${data.media.url}`;
        setSavedUrl(fullUrl);
        setSavedMsg('Foto & Voice Note berhasil disimpan ke Google Drive Event!');
      } else {
        setSavedMsg(data.error || 'Gagal menyimpan foto.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] p-4 sm:p-8">
      {isFlashActive && <div className="fixed inset-0 z-50 bg-white/90 pointer-events-none" />}

      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs text-[#E5DEC9]/75 hover:text-[#D4AF37] flex items-center gap-1.5">
            <ArrowLeft className="w-4 h-4" /> Kembali
          </Link>
          <div className="flex items-center gap-2 text-[#D4AF37]">
            <Sparkles className="w-4 h-4" />
            <span className="font-serif text-lg font-semibold">
              SHINE MOMENT • {isDemo ? 'Demo Virtual Photobooth' : 'Virtual Photobooth'}
            </span>
          </div>
        </div>

        {isDemo && (
          <div className="p-3.5 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 text-xs text-[#F3E5AB] text-center">
            Mode Demo: Anda dapat mencoba seluruh frame, filter, dan voice note. Hasil tidak disimpan ke database kami—langsung download ke HP Anda.
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* CAMERA / RESULT */}
          <div className="lg:col-span-7 glass-luxury rounded-3xl p-4 relative overflow-hidden">
            {composedUrl ? (
              <img src={composedUrl} alt="Photobooth Result" className="w-full max-h-[650px] object-contain rounded-2xl mx-auto" />
            ) : cameraError ? (
              <div className="aspect-[4/5] flex flex-col items-center justify-center text-center p-6 space-y-4">
                <p className="text-sm text-red-300">{cameraError}</p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-[#0E0B09] text-xs font-semibold flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" /> Upload Foto dari Galeri
                </button>
              </div>
            ) : (
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-black">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${mirror && facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                  style={{ filter: filter.css }}
                />
                {shots.length > 0 && countdown === null && (
                  <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 text-xs text-[#F3E5AB]">
                    Foto {shots.length} / {layout.slots}
                  </div>
                )}
                {countdown !== null && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                    <span className="font-serif text-8xl font-bold text-[#D4AF37]">{countdown}</span>
                  </div>
                )}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleGalleryUpload}
              className="hidden"
            />
          </div>

          {/* CONTROLS */}
          <div className="lg:col-span-5 glass-luxury rounded-3xl p-6 space-y-5">
            <div>
              <label className="text-[11px] text-[#D4AF37] uppercase tracking-wider block mb-2">Layout Foto</label>
              <div className="flex flex-wrap gap-2">
                {LAYOUT_MODES.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setLayout(m)}
                    className={`px-3 py-1.5 rounded-xl text-xs border ${
                      layout.id === m.id ? 'bg-[#D4AF37] text-[#0E0B09] border-[#D4AF37] font-semibold' : 'border-white/15'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-[11px] text-[#D4AF37] uppercase tracking-wider block mb-2">Frame Budaya</label>
              <div className="flex flex-wrap gap-2">
                {CULTURAL_FRAMES.map((f) => (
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
              <label className="text-[11px] text-[#D4AF37] uppercase tracking-wider block mb-2">Filter Studio</label>
              <div className="flex flex-wrap gap-2">
                {STUDIO_FILTERS.map((fl) => (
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

            <div className="flex flex-wrap gap-2 pt-1 text-xs">
              <button
                onClick={() => setFlashEnabled(!flashEnabled)}
                className={`px-3 py-1.5 rounded-xl border flex items-center gap-1 ${
                  flashEnabled ? 'border-[#D4AF37] text-[#F3E5AB]' : 'border-white/15 text-white/50'
                }`}
              >
                <Zap className="w-3.5 h-3.5" /> Flash {flashEnabled ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={() => setMirror(!mirror)}
                className={`px-3 py-1.5 rounded-xl border ${
                  mirror ? 'border-[#D4AF37] text-[#F3E5AB]' : 'border-white/15 text-white/50'
                }`}
              >
                Mirror {mirror ? 'ON' : 'OFF'}
              </button>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-3 py-1.5 rounded-xl border border-white/15 flex items-center gap-1"
              >
                <Upload className="w-3.5 h-3.5" /> Galeri
              </button>
            </div>

            {/* Voice Note Recorder */}
            <div className="p-3.5 rounded-2xl bg-black/35 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-[#D4AF37]">Voice Note Ucapan</span>
                <button
                  onClick={toggleVoiceNote}
                  className={`px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1.5 ${
                    recordingVoice ? 'bg-red-500 text-white animate-pulse' : 'bg-white/10 text-[#F3E5AB]'
                  }`}
                >
                  {recordingVoice ? <Square className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                  {recordingVoice ? 'Stop Rekam' : 'Rekam Suara'}
                </button>
              </div>
              {voiceUrl && (
                <audio src={voiceUrl} controls className="w-full h-8" />
              )}
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {!composedUrl ? (
                <>
                  <button
                    onClick={runSession}
                    disabled={countdown !== null || Boolean(cameraError)}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Mulai Foto ({layout.slots}x)
                  </button>
                  <button
                    onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
                    className="px-4 py-3 rounded-xl border border-[#D4AF37]/40 text-xs flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" /> Kamera
                  </button>
                </>
              ) : (
                <>
                  <a
                    href={composedUrl}
                    download={`shine-moment-${Date.now()}.png`}
                    className="flex-1 py-3 rounded-xl bg-[#D4AF37] text-[#0E0B09] font-semibold text-xs flex items-center justify-center gap-2"
                  >
                    <Download className="w-4 h-4" /> Download ke HP
                  </a>
                  {!isDemo && (
                    <button
                      onClick={handleSaveToDrive}
                      disabled={saving}
                      className="flex-1 py-3 rounded-xl border border-[#D4AF37] text-[#F3E5AB] font-semibold text-xs flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" /> {saving ? 'Menyimpan...' : 'Simpan ke Drive'}
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setComposedUrl(null);
                      setShots([]);
                      setSavedUrl(null);
                      setSavedMsg('');
                    }}
                    className="w-full py-2.5 rounded-xl bg-white/10 text-xs flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" /> Foto Ulang
                  </button>
                </>
              )}
            </div>

            {savedMsg && <p className="text-xs text-emerald-300">{savedMsg}</p>}
            {savedUrl && (
              <div className="p-4 rounded-2xl bg-black/40 border border-[#D4AF37]/30 flex items-center gap-4">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(savedUrl)}`}
                  alt="QR Bagikan Foto"
                  className="w-20 h-20 rounded-lg bg-white p-1"
                />
                <div className="text-xs space-y-1">
                  <div className="font-semibold text-[#F3E5AB] flex items-center gap-1">
                    <QrCode className="w-3.5 h-3.5 text-[#D4AF37]" /> Scan QR untuk Unduh
                  </div>
                  <p className="text-[#E5DEC9]/70">Tamu dapat scan QR ini untuk membuka &amp; menyimpan foto langsung di HP.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
