export interface CulturalConfig {
  id: string;
  title: string;
  subtitle: string;
  coverType: 'pendopo-gate' | 'garden-petals' | 'rumah-gadang' | 'siger-tapis' | 'malay-palace' | 'gorga-ulos' | 'gowa-royal' | 'pinisi-silk' | 'candi-bentar' | 'gigi-balang';
  openingButtonText: string;
  scrollAtmosphere: string;
  patternCss: React.CSSProperties;
}

export const CULTURAL_CONFIGS: Record<string, CulturalConfig> = {
  jawa: {
    id: 'jawa',
    title: 'Royal Javanese Heritage',
    subtitle: 'Pawiwahan Agung Keraton',
    coverType: 'pendopo-gate',
    openingButtonText: 'Buka Gerbang Pendopo',
    scrollAtmosphere: 'Memasuki Pendopo Agung Keraton Jawa',
    patternCss: {
      backgroundImage: 'url("/themes/jawa/patterns/batik.svg")',
      backgroundSize: '260px',
      backgroundRepeat: 'repeat',
    },
  },
  sunda: {
    id: 'sunda',
    title: 'Sunda Romantic Garden',
    subtitle: 'Wilujeng Sumping di Taman Asri',
    coverType: 'garden-petals',
    openingButtonText: 'Masuki Taman Pernikahan',
    scrollAtmosphere: 'Berjalan di Taman Romantis Parahyangan',
    patternCss: {
      backgroundImage: 'radial-gradient(circle at 20% 20%, rgba(45,90,60,0.12) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(197,160,89,0.12) 0%, transparent 50%)',
    },
  },
  minangkabau: {
    id: 'minangkabau',
    title: 'Minangkabau Royal Heritage',
    subtitle: 'Baralek Gadang Ranah Minang',
    coverType: 'rumah-gadang',
    openingButtonText: 'Masuki Rumah Gadang',
    scrollAtmosphere: 'Menyambut Tamu di Halaman Rumah Gadang',
    patternCss: {
      backgroundImage: 'repeating-linear-gradient(45deg, rgba(212,175,55,0.06) 0px, rgba(212,175,55,0.06) 2px, transparent 2px, transparent 24px)',
    },
  },
  lampung: {
    id: 'lampung',
    title: 'Siger Tapis Elegance',
    subtitle: 'Begawi Adat Lampung Pepadun',
    coverType: 'siger-tapis',
    openingButtonText: 'Buka Tirai Tapis',
    scrollAtmosphere: 'Kemegahan Siger dan Sulaman Kain Tapis',
    patternCss: {
      backgroundImage: 'repeating-linear-gradient(0deg, rgba(200,157,60,0.08) 0px, rgba(200,157,60,0.08) 1px, transparent 1px, transparent 18px)',
    },
  },
  melayu: {
    id: 'melayu',
    title: 'Malay Royal Elegance',
    subtitle: 'Majlis Persandingan Diraja',
    coverType: 'malay-palace',
    openingButtonText: 'Masuki Balai Perjamuan',
    scrollAtmosphere: 'Keanggunan Pucuk Rebung & Songket Melayu',
    patternCss: {
      backgroundImage: 'radial-gradient(rgba(212,175,55,0.14) 1px, transparent 1px)',
      backgroundSize: '28px 28px',
    },
  },
  batak: {
    id: 'batak',
    title: 'Batak Gorga Heritage',
    subtitle: 'Pesta Unjuk Adat Batak',
    coverType: 'gorga-ulos',
    openingButtonText: 'Buka Ukiran Gorga',
    scrollAtmosphere: 'Kekuatan Ulos & Ukiran Gorga Nusantara',
    patternCss: {
      backgroundImage: 'repeating-linear-gradient(-45deg, rgba(168,28,28,0.1) 0px, rgba(168,28,28,0.1) 4px, transparent 4px, transparent 20px)',
    },
  },
  makassar: {
    id: 'makassar',
    title: 'Sulawesi Royal Heritage',
    subtitle: 'Mappabotting Kerajaan Gowa',
    coverType: 'gowa-royal',
    openingButtonText: 'Masuki Balla Lompoa',
    scrollAtmosphere: 'Kemegahan Kerajaan Gowa Sulawesi Selatan',
    patternCss: {
      backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(212,175,55,0.12), transparent 60%)',
    },
  },
  bugis: {
    id: 'bugis',
    title: 'Bugis Heritage',
    subtitle: 'Mappenre Botting Lipa Sabbe',
    coverType: 'pinisi-silk',
    openingButtonText: 'Berlayar Menuju Pelaminan',
    scrollAtmosphere: 'Keanggunan Lipa Sabbe & Layar Pinisi',
    patternCss: {
      backgroundImage: 'repeating-linear-gradient(90deg, rgba(212,175,55,0.05) 0px, rgba(212,175,55,0.05) 1px, transparent 1px, transparent 32px)',
    },
  },
  bali: {
    id: 'bali',
    title: 'Balinese Sacred Elegance',
    subtitle: 'Pawiwahan Suci Puri Agung',
    coverType: 'candi-bentar',
    openingButtonText: 'Buka Gapura Candi Bentar',
    scrollAtmosphere: 'Memasuki Gapura Suci Puri Bali',
    patternCss: {
      backgroundImage: 'radial-gradient(circle at 50% 50%, rgba(184,134,11,0.12) 0%, transparent 65%)',
    },
  },
  betawi: {
    id: 'betawi',
    title: 'Betawi Heritage',
    subtitle: 'Palang Pintu & Rumah Kebaya',
    coverType: 'gigi-balang',
    openingButtonText: 'Buka Palang Pintu',
    scrollAtmosphere: 'Keceriaan Ornamen Gigi Balang Betawi',
    patternCss: {
      backgroundImage: 'repeating-linear-gradient(60deg, rgba(217,119,6,0.07) 0px, rgba(217,119,6,0.07) 2px, transparent 2px, transparent 22px)',
    },
  },
};
