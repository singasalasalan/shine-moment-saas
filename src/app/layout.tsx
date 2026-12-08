import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'SHINE MOMENT | Every Moment Deserves to Shine.',
  description:
    'Platform SaaS Undangan Pernikahan Digital Adat Indonesia & Virtual Photobooth Premium dengan Pengalaman 3D Interaktif.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className="scroll-smooth">
      <body className="bg-[#0E0B09] text-[#F7F3EB] font-sans antialiased selection:bg-[#D4AF37]/30 selection:text-[#F3E5AB]">
        {children}
      </body>
    </html>
  );
}
