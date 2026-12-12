export interface Point3D {
  x: number;
  y: number;
  z: number;
}

export interface FingerExtensions {
  thumb: number;  // 0 to 100
  index: number;  // 0 to 100
  middle: number; // 0 to 100
  ring: number;   // 0 to 100
  pinky: number;  // 0 to 100
}

export type SibiCategory = 'vokal' | 'konsonan' | 'kata';

export interface SibiSignDefinition {
  code: string;
  title: string;
  outputText: string;
  category: SibiCategory;
  fingerProfile: FingerExtensions;
  spreadFactor: number; // 0 (rapat) to 1 (terbuka lebar)
  thumbMode: 'side' | 'across' | 'pinch-index' | 'pinch-middle' | 'between-index-middle' | 'out';
  wristTilt: number; // radians
  description: string;
  fingerRules: {
    thumb: string;
    index: string;
    middle: string;
    ring: string;
    pinky: string;
  };
  exampleWord: string;
}

export interface ClassificationResult {
  sign: SibiSignDefinition;
  confidence: number;
  extensions: FingerExtensions;
  pinchDistance: number;
  spreadAngle: number;
  candidates: Array<{ code: string; title: string; confidence: number }>;
}

export const HAND_CONNECTIONS: Array<[number, number]> = [
  // Ibu jari (Thumb)
  [0, 1], [1, 2], [2, 3], [3, 4],
  // Telunjuk (Index)
  [0, 5], [5, 6], [6, 7], [7, 8],
  // Jari Tengah (Middle)
  [0, 9], [9, 10], [10, 11], [11, 12],
  // Jari Manis (Ring)
  [0, 13], [13, 14], [14, 15], [15, 16],
  // Kelingking (Pinky)
  [0, 17], [17, 18], [18, 19], [19, 20],
  // Telapak (Palm knuckles)
  [5, 9], [9, 13], [13, 17],
];

export const LANDMARK_NAMES: string[] = [
  '0: Pergelangan (WRIST)',
  '1: Pangkal Ibu Jari (CMC)',
  '2: Sendi Ibu Jari (MCP)',
  '3: Ruas Ibu Jari (IP)',
  '4: Ujung Ibu Jari (TIP)',
  '5: Pangkal Telunjuk (MCP)',
  '6: Ruas Bawah Telunjuk (PIP)',
  '7: Ruas Atas Telunjuk (DIP)',
  '8: Ujung Telunjuk (TIP)',
  '9: Pangkal Tengah (MCP)',
  '10: Ruas Bawah Tengah (PIP)',
  '11: Ruas Atas Tengah (DIP)',
  '12: Ujung Tengah (TIP)',
  '13: Pangkal Manis (MCP)',
  '14: Ruas Bawah Manis (PIP)',
  '15: Ruas Atas Manis (DIP)',
  '16: Ujung Manis (TIP)',
  '17: Pangkal Kelingking (MCP)',
  '18: Ruas Bawah Kelingking (PIP)',
  '19: Ruas Atas Kelingking (DIP)',
  '20: Ujung Kelingking (TIP)',
];

export const SIBI_DICTIONARY: SibiSignDefinition[] = [
  {
    code: 'A',
    title: 'Huruf A',
    outputText: 'A',
    category: 'vokal',
    fingerProfile: { thumb: 88, index: 8, middle: 8, ring: 8, pinky: 8 },
    spreadFactor: 0.15,
    thumbMode: 'side',
    wristTilt: 0,
    description: 'Tangan mengepal rapat menghadap depan, ibu jari menempel tegak di sisi luar jari telunjuk.',
    fingerRules: {
      thumb: 'Tegak menempel di samping telunjuk',
      index: 'Menekuk penuh ke telapak',
      middle: 'Menekuk penuh ke telapak',
      ring: 'Menekuk penuh ke telapak',
      pinky: 'Menekuk penuh ke telapak',
    },
    exampleWord: 'AKU, APA, AMAN',
  },
  {
    code: 'B',
    title: 'Huruf B',
    outputText: 'B',
    category: 'konsonan',
    fingerProfile: { thumb: 15, index: 98, middle: 98, ring: 98, pinky: 96 },
    spreadFactor: 0.08,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Keempat jari (telunjuk hingga kelingking) berdiri lurus dan rapat, ibu jari ditekuk melintang di depan telapak tangan.',
    fingerRules: {
      thumb: 'Melintang di depan telapak tangan',
      index: 'Lurus tegak rapat',
      middle: 'Lurus tegak rapat',
      ring: 'Lurus tegak rapat',
      pinky: 'Lurus tegak rapat',
    },
    exampleWord: 'BUKU, BISA, BAIK',
  },
  {
    code: 'C',
    title: 'Huruf C',
    outputText: 'C',
    category: 'konsonan',
    fingerProfile: { thumb: 62, index: 58, middle: 58, ring: 58, pinky: 58 },
    spreadFactor: 0.2,
    thumbMode: 'out',
    wristTilt: 0.08,
    description: 'Kelima jari melengkung setengah lingkaran menyerupai bentuk huruf C.',
    fingerRules: {
      thumb: 'Melengkung di bawah membentuk busur',
      index: 'Melengkung setengah (58%)',
      middle: 'Melengkung setengah (58%)',
      ring: 'Melengkung setengah (58%)',
      pinky: 'Melengkung setengah (58%)',
    },
    exampleWord: 'CINTA, CERITA, CEPAT',
  },
  {
    code: 'D',
    title: 'Huruf D',
    outputText: 'D',
    category: 'konsonan',
    fingerProfile: { thumb: 45, index: 98, middle: 22, ring: 20, pinky: 20 },
    spreadFactor: 0.15,
    thumbMode: 'pinch-middle',
    wristTilt: 0,
    description: 'Jari telunjuk berdiri lurus ke atas, sedangkan ujung ibu jari menyentuh ujung jari tengah, manis, dan kelingking yang melengkung.',
    fingerRules: {
      thumb: 'Menyentuh ujung jari tengah',
      index: 'Lurus penuh menunjuk ke atas',
      middle: 'Melengkung bertemu ibu jari',
      ring: 'Menekuk mengikuti jari tengah',
      pinky: 'Menekuk mengikuti jari manis',
    },
    exampleWord: 'DARI, DEKAT, DUNIA',
  },
  {
    code: 'E',
    title: 'Huruf E',
    outputText: 'E',
    category: 'vokal',
    fingerProfile: { thumb: 20, index: 30, middle: 30, ring: 30, pinky: 30 },
    spreadFactor: 0.12,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Keempat jari ditekuk setengah rapat di atas ibu jari yang dilipat melintang di telapak tangan.',
    fingerRules: {
      thumb: 'Dilipat di tengah telapak',
      index: 'Menekuk cakar rapat (30%)',
      middle: 'Menekuk cakar rapat (30%)',
      ring: 'Menekuk cakar rapat (30%)',
      pinky: 'Menekuk cakar rapat (30%)',
    },
    exampleWord: 'EMPAT, ENAM, ESOK',
  },
  {
    code: 'F',
    title: 'Huruf F',
    outputText: 'F',
    category: 'konsonan',
    fingerProfile: { thumb: 48, index: 35, middle: 96, ring: 95, pinky: 94 },
    spreadFactor: 0.35,
    thumbMode: 'pinch-index',
    wristTilt: 0,
    description: 'Ujung jari telunjuk dan ibu jari bertemu membentuk lingkaran (OK), sementara jari tengah, manis, dan kelingking lurus terbuka.',
    fingerRules: {
      thumb: 'Menyentuh ujung jari telunjuk',
      index: 'Melengkung bertemu ibu jari',
      middle: 'Lurus tegak ke atas',
      ring: 'Lurus tegak ke atas',
      pinky: 'Lurus tegak ke atas',
    },
    exampleWord: 'FOTO, FOKUS, FAJAR',
  },
  {
    code: 'G',
    title: 'Huruf G',
    outputText: 'G',
    category: 'konsonan',
    fingerProfile: { thumb: 78, index: 88, middle: 10, ring: 10, pinky: 10 },
    spreadFactor: 0.2,
    thumbMode: 'side',
    wristTilt: -0.35,
    description: 'Jari telunjuk dan ibu jari lurus sejajar mengarah ke samping, ketiga jari lainnya mengepal.',
    fingerRules: {
      thumb: 'Sejajar dengan telunjuk ke samping',
      index: 'Lurus mengarah horizontal',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'GURU, GEMBIRA, GERAK',
  },
  {
    code: 'H',
    title: 'Huruf H',
    outputText: 'H',
    category: 'konsonan',
    fingerProfile: { thumb: 25, index: 92, middle: 92, ring: 10, pinky: 10 },
    spreadFactor: 0.08,
    thumbMode: 'across',
    wristTilt: -0.32,
    description: 'Jari telunjuk dan jari tengah lurus merapat mengarah ke samping horizontal, jari lainnya mengepal.',
    fingerRules: {
      thumb: 'Menahan jari manis',
      index: 'Lurus rapat ke samping',
      middle: 'Lurus rapat sejajar telunjuk',
      ring: 'Mengepal ke telapak',
      pinky: 'Mengepal ke telapak',
    },
    exampleWord: 'HARI, HIDUP, HARAP',
  },
  {
    code: 'I',
    title: 'Huruf I',
    outputText: 'I',
    category: 'vokal',
    fingerProfile: { thumb: 22, index: 10, middle: 10, ring: 10, pinky: 98 },
    spreadFactor: 0.15,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Jari kelingking berdiri tegak lurus ke atas, sedangkan empat jari lainnya mengepal rapat.',
    fingerRules: {
      thumb: 'Menekan jari telunjuk & tengah',
      index: 'Mengepal penuh',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Lurus tegak ke atas (98%)',
    },
    exampleWord: 'IBU, INI, INDAH',
  },
  {
    code: 'J',
    title: 'Huruf J',
    outputText: 'J',
    category: 'konsonan',
    fingerProfile: { thumb: 25, index: 12, middle: 12, ring: 12, pinky: 92 },
    spreadFactor: 0.2,
    thumbMode: 'across',
    wristTilt: 0.28,
    description: 'Dimulai dari posisi huruf I (kelingking tegak) lalu diayunkan membentuk kait huruf J di udara.',
    fingerRules: {
      thumb: 'Menekan tiga jari tengah',
      index: 'Mengepal penuh',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Lurus mengayun membentuk kait J',
    },
    exampleWord: 'JALAN, JAUH, JUMPA',
  },
  {
    code: 'K',
    title: 'Huruf K',
    outputText: 'K',
    category: 'konsonan',
    fingerProfile: { thumb: 72, index: 96, middle: 84, ring: 10, pinky: 10 },
    spreadFactor: 0.35,
    thumbMode: 'between-index-middle',
    wristTilt: 0,
    description: 'Jari telunjuk dan tengah lurus membentuk sudut, dengan ujung ibu jari menyentuh pangkal jari tengah.',
    fingerRules: {
      thumb: 'Menyentuh sela telunjuk & tengah',
      index: 'Lurus tegak ke atas',
      middle: 'Condong ke depan / terbuka',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'KAMI, KITA, KATA',
  },
  {
    code: 'L',
    title: 'Huruf L',
    outputText: 'L',
    category: 'konsonan',
    fingerProfile: { thumb: 98, index: 98, middle: 8, ring: 8, pinky: 8 },
    spreadFactor: 0.7,
    thumbMode: 'out',
    wristTilt: 0,
    description: 'Jari telunjuk lurus ke atas dan ibu jari terentang 90 derajat ke samping membentuk siku huruf L.',
    fingerRules: {
      thumb: 'Terentang horizontal 90°',
      index: 'Lurus vertikal ke atas',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'LIMA, LAGI, LIHAT',
  },
  {
    code: 'M',
    title: 'Huruf M',
    outputText: 'M',
    category: 'konsonan',
    fingerProfile: { thumb: 18, index: 22, middle: 22, ring: 22, pinky: 8 },
    spreadFactor: 0.1,
    thumbMode: 'across',
    wristTilt: 0.05,
    description: 'Ibu jari diselipkan di bawah lipatan jari telunjuk, jari tengah, dan jari manis.',
    fingerRules: {
      thumb: 'Diselipkan di bawah 3 jari',
      index: 'Melipat di atas ibu jari',
      middle: 'Melipat di atas ibu jari',
      ring: 'Melipat di atas ibu jari',
      pinky: 'Mengepal di sisi bawah',
    },
    exampleWord: 'MAKAN, MARI, MUDAH',
  },
  {
    code: 'N',
    title: 'Huruf N',
    outputText: 'N',
    category: 'konsonan',
    fingerProfile: { thumb: 22, index: 24, middle: 24, ring: 10, pinky: 8 },
    spreadFactor: 0.1,
    thumbMode: 'between-index-middle',
    wristTilt: 0.05,
    description: 'Ibu jari diselipkan di bawah lipatan dua jari (telunjuk dan tengah), sementara manis dan kelingking mengepal.',
    fingerRules: {
      thumb: 'Muncul di antara tengah & manis',
      index: 'Melipat di atas ibu jari',
      middle: 'Melipat di atas ibu jari',
      ring: 'Mengepal rapat',
      pinky: 'Mengepal rapat',
    },
    exampleWord: 'NAMA, NANTI, NYATA',
  },
  {
    code: 'O',
    title: 'Huruf O',
    outputText: 'O',
    category: 'vokal',
    fingerProfile: { thumb: 50, index: 44, middle: 44, ring: 44, pinky: 44 },
    spreadFactor: 0.1,
    thumbMode: 'pinch-index',
    wristTilt: 0,
    description: 'Kelima ujung jari dipertemukan melengkung sehingga membentuk bulatan utuh huruf O.',
    fingerRules: {
      thumb: 'Bertemu seluruh ujung jari',
      index: 'Melengkung bulat bertemu ibu jari',
      middle: 'Melengkung bulat rapat',
      ring: 'Melengkung bulat rapat',
      pinky: 'Melengkung bulat rapat',
    },
    exampleWord: 'ORANG, OBAT, OLAH',
  },
  {
    code: 'P',
    title: 'Huruf P',
    outputText: 'P',
    category: 'konsonan',
    fingerProfile: { thumb: 68, index: 90, middle: 75, ring: 12, pinky: 12 },
    spreadFactor: 0.3,
    thumbMode: 'between-index-middle',
    wristTilt: -0.4,
    description: 'Bentuk jari seperti huruf K namun pergelangan tangan diarahkan condong ke bawah.',
    fingerRules: {
      thumb: 'Menumpu jari tengah',
      index: 'Lurus mengarah ke depan-bawah',
      middle: 'Menekuk 45° ke bawah',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'PAGI, PAHAM, PESAN',
  },
  {
    code: 'Q',
    title: 'Huruf Q',
    outputText: 'Q',
    category: 'konsonan',
    fingerProfile: { thumb: 75, index: 80, middle: 10, ring: 10, pinky: 10 },
    spreadFactor: 0.25,
    thumbMode: 'out',
    wristTilt: -0.45,
    description: 'Ibu jari dan telunjuk terbuka mengarah ke bawah seperti mencubit vertikal.',
    fingerRules: {
      thumb: 'Mengarah ke bawah',
      index: 'Sejajar ibu jari ke bawah',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'QURAN, Qasar',
  },
  {
    code: 'R',
    title: 'Huruf R',
    outputText: 'R',
    category: 'konsonan',
    fingerProfile: { thumb: 28, index: 94, middle: 94, ring: 10, pinky: 10 },
    spreadFactor: 0.02,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Jari telunjuk dan jari tengah berdiri lurus dan saling menyilang rapat, jari lain mengepal.',
    fingerRules: {
      thumb: 'Menahan jari manis & kelingking',
      index: 'Lurus tegak menyilang jari tengah',
      middle: 'Menyilang di belakang telunjuk',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'RUMAH, RAMAH, RASA',
  },
  {
    code: 'S',
    title: 'Huruf S',
    outputText: 'S',
    category: 'konsonan',
    fingerProfile: { thumb: 12, index: 6, middle: 6, ring: 6, pinky: 6 },
    spreadFactor: 0.05,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Tangan mengepal bulat dengan ibu jari mengunci melintang di depan keempat jari.',
    fingerRules: {
      thumb: 'Melintang mengunci di depan kepalan',
      index: 'Mengepal penuh (6%)',
      middle: 'Mengepal penuh (6%)',
      ring: 'Mengepal penuh (6%)',
      pinky: 'Mengepal penuh (6%)',
    },
    exampleWord: 'SAYA, SATU, SEHAT',
  },
  {
    code: 'T',
    title: 'Huruf T',
    outputText: 'T',
    category: 'konsonan',
    fingerProfile: { thumb: 35, index: 18, middle: 10, ring: 10, pinky: 10 },
    spreadFactor: 0.1,
    thumbMode: 'between-index-middle',
    wristTilt: 0,
    description: 'Tangan mengepal dengan ujung ibu jari menyembul di sela antara jari telunjuk dan jari tengah.',
    fingerRules: {
      thumb: 'Menyembul di sela telunjuk & tengah',
      index: 'Menekuk mengapit ibu jari',
      middle: 'Menekuk di sisi ibu jari',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'TANGAN, TEMAN, TIGA',
  },
  {
    code: 'U',
    title: 'Huruf U',
    outputText: 'U',
    category: 'vokal',
    fingerProfile: { thumb: 20, index: 98, middle: 98, ring: 8, pinky: 8 },
    spreadFactor: 0.06,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Jari telunjuk dan jari tengah berdiri lurus dan merapat sejajar ke atas.',
    fingerRules: {
      thumb: 'Menahan jari manis',
      index: 'Lurus vertikal rapat',
      middle: 'Lurus vertikal rapat',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'UNTUK, USAHA, UMUR',
  },
  {
    code: 'V',
    title: 'Huruf V',
    outputText: 'V',
    category: 'konsonan',
    fingerProfile: { thumb: 20, index: 98, middle: 98, ring: 8, pinky: 8 },
    spreadFactor: 0.55,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Jari telunjuk dan jari tengah berdiri lurus dan dibuka melebar membentuk huruf V.',
    fingerRules: {
      thumb: 'Menahan jari manis & kelingking',
      index: 'Lurus terbuka miring kiri',
      middle: 'Lurus terbuka miring kanan',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'VISI, VIDEO, VOKAL',
  },
  {
    code: 'W',
    title: 'Huruf W',
    outputText: 'W',
    category: 'konsonan',
    fingerProfile: { thumb: 22, index: 98, middle: 98, ring: 96, pinky: 10 },
    spreadFactor: 0.45,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Tiga jari (telunjuk, tengah, dan manis) berdiri lurus merenggang membentuk huruf W, ibu jari menahan kelingking.',
    fingerRules: {
      thumb: 'Menyentuh jari kelingking',
      index: 'Lurus terbuka',
      middle: 'Lurus tegak di tengah',
      ring: 'Lurus terbuka',
      pinky: 'Menekuk ditahan ibu jari',
    },
    exampleWord: 'WAKTU, WARNA, WARGA',
  },
  {
    code: 'X',
    title: 'Huruf X',
    outputText: 'X',
    category: 'konsonan',
    fingerProfile: { thumb: 20, index: 55, middle: 10, ring: 10, pinky: 10 },
    spreadFactor: 0.15,
    thumbMode: 'across',
    wristTilt: 0,
    description: 'Jari telunjuk diangkat lalu ditekuk setengah menyerupai kait pada ruas tengahnya.',
    fingerRules: {
      thumb: 'Melintang di depan jari tengah',
      index: 'Menekuk kait (55%)',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'XILOFON, X-RAY',
  },
  {
    code: 'Y',
    title: 'Huruf Y',
    outputText: 'Y',
    category: 'konsonan',
    fingerProfile: { thumb: 96, index: 10, middle: 10, ring: 10, pinky: 96 },
    spreadFactor: 0.75,
    thumbMode: 'out',
    wristTilt: 0,
    description: 'Ibu jari dan jari kelingking direntangkan terbuka lebar, sedangkan tiga jari tengah mengepal.',
    fingerRules: {
      thumb: 'Terentang keluar penuh (96%)',
      index: 'Mengepal penuh',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Terentang keluar penuh (96%)',
    },
    exampleWord: 'YANG, YAKIN, YA',
  },
  {
    code: 'Z',
    title: 'Huruf Z',
    outputText: 'Z',
    category: 'konsonan',
    fingerProfile: { thumb: 22, index: 92, middle: 10, ring: 10, pinky: 10 },
    spreadFactor: 0.15,
    thumbMode: 'across',
    wristTilt: 0.18,
    description: 'Jari telunjuk lurus menunjuk ke depan lalu menggoreskan pola zig-zag huruf Z di udara.',
    fingerRules: {
      thumb: 'Menahan jari tengah',
      index: 'Lurus menggambar garis Z',
      middle: 'Mengepal penuh',
      ring: 'Mengepal penuh',
      pinky: 'Mengepal penuh',
    },
    exampleWord: 'ZAMAN, ZONA',
  },
  // Kosakata / Isyarat Kata Dasar SIBI
  {
    code: 'HALO',
    title: 'Isyarat HALO',
    outputText: 'HALO ',
    category: 'kata',
    fingerProfile: { thumb: 96, index: 98, middle: 98, ring: 98, pinky: 98 },
    spreadFactor: 0.55,
    thumbMode: 'out',
    wristTilt: 0.1,
    description: 'Kelima jari terbuka lebar menghadap ke depan seperti melambaikan salam sapaan.',
    fingerRules: {
      thumb: 'Terbuka lebar ke samping',
      index: 'Lurus terbuka',
      middle: 'Lurus terbuka',
      ring: 'Lurus terbuka',
      pinky: 'Lurus terbuka',
    },
    exampleWord: 'Sapaan pembuka percakapan',
  },
  {
    code: 'CINTA',
    title: 'Isyarat CINTA / ILY',
    outputText: 'SAYA CINTA KAMU ',
    category: 'kata',
    fingerProfile: { thumb: 96, index: 98, middle: 10, ring: 10, pinky: 96 },
    spreadFactor: 0.7,
    thumbMode: 'out',
    wristTilt: 0,
    description: 'Kombinasi huruf I, L, dan Y: ibu jari, telunjuk, dan kelingking berdiri terbuka, jari tengah dan manis mengepal.',
    fingerRules: {
      thumb: 'Terentang ke samping (L)',
      index: 'Lurus tegak ke atas (L)',
      middle: 'Mengepal ke telapak',
      ring: 'Mengepal ke telapak',
      pinky: 'Lurus tegak ke atas (I & Y)',
    },
    exampleWord: 'Ungkapan kasih sayang & apresiasi',
  },
  {
    code: 'BAIK',
    title: 'Isyarat BAIK / SETUJU',
    outputText: 'BAIK ',
    category: 'kata',
    fingerProfile: { thumb: 98, index: 6, middle: 6, ring: 6, pinky: 6 },
    spreadFactor: 0.85,
    thumbMode: 'out',
    wristTilt: -0.15,
    description: 'Ibu jari diacungkan tegak penuh ke atas dengan empat jari lainnya mengepal (acungan jempol).',
    fingerRules: {
      thumb: 'Teracung tegak penuh (98%)',
      index: 'Mengepal rapat',
      middle: 'Mengepal rapat',
      ring: 'Mengepal rapat',
      pinky: 'Mengepal rapat',
    },
    exampleWord: 'Menyatakan kondisi baik atau setuju',
  },
  {
    code: 'TERIMA_KASIH',
    title: 'Isyarat TERIMA KASIH',
    outputText: 'TERIMA KASIH ',
    category: 'kata',
    fingerProfile: { thumb: 80, index: 95, middle: 96, ring: 95, pinky: 92 },
    spreadFactor: 0.12,
    thumbMode: 'side',
    wristTilt: 0.15,
    description: 'Kelima jari lurus merapat dibawa dari dagu/bibir mengarah maju ke depan lawan bicara.',
    fingerRules: {
      thumb: 'Merapat di sisi telapak',
      index: 'Lurus rapat mengarah depan',
      middle: 'Lurus rapat mengarah depan',
      ring: 'Lurus rapat mengarah depan',
      pinky: 'Lurus rapat mengarah depan',
    },
    exampleWord: 'Ungkapan rasa syukur dan sopan santun',
  },
];

/**
 * Generates normalized 21 hand landmarks [0..1] for any SIBI sign definition
 * or custom finger extensions so the computer-vision stage and geometric
 * classifier share an exact biomechanical model.
 */
export function generateLandmarksForSign(
  sign: SibiSignDefinition,
  overrideExtensions?: FingerExtensions,
  overrideSpread?: number
): Point3D[] {
  const ext = overrideExtensions ?? sign.fingerProfile;
  const spread = overrideSpread ?? sign.spreadFactor;
  const tilt = sign.wristTilt;

  const wrist: Point3D = { x: 0.5, y: 0.82, z: 0 };

  const rotate = (px: number, py: number): { x: number; y: number } => {
    if (Math.abs(tilt) < 0.001) return { x: px, y: py };
    const dx = px - wrist.x;
    const dy = py - wrist.y;
    const cos = Math.cos(tilt);
    const sin = Math.sin(tilt);
    return {
      x: wrist.x + dx * cos - dy * sin,
      y: wrist.y + dx * sin + dy * cos,
    };
  };

  // Base MCP positions relative to wrist
  const mcpBase = [
    { x: 0.37, y: 0.54 }, // 5: Index MCP
    { x: 0.46, y: 0.51 }, // 9: Middle MCP
    { x: 0.55, y: 0.53 }, // 13: Ring MCP
    { x: 0.63, y: 0.57 }, // 17: Pinky MCP
  ];

  // Thumb joints [1, 2, 3, 4]
  const tRatio = Math.max(0, Math.min(100, ext.thumb)) / 100;
  let thumbPoints: Point3D[] = [];

  if (sign.thumbMode === 'out') {
    const angle = -Math.PI * (0.65 + 0.18 * spread);
    const len = 0.08 + tRatio * 0.14;
    thumbPoints = [
      { x: 0.41, y: 0.73, z: -0.02 },
      { x: 0.35, y: 0.64, z: -0.03 },
      { x: 0.35 + Math.cos(angle) * (len * 0.55), y: 0.64 + Math.sin(angle) * (len * 0.55), z: -0.04 },
      { x: 0.35 + Math.cos(angle) * len, y: 0.64 + Math.sin(angle) * len, z: -0.05 },
    ];
  } else if (sign.thumbMode === 'pinch-index') {
    thumbPoints = [
      { x: 0.41, y: 0.73, z: -0.02 },
      { x: 0.36, y: 0.63, z: -0.03 },
      { x: 0.36, y: 0.54, z: -0.04 },
      { x: 0.38, y: 0.45, z: -0.05 },
    ];
  } else if (sign.thumbMode === 'pinch-middle') {
    thumbPoints = [
      { x: 0.41, y: 0.73, z: -0.02 },
      { x: 0.39, y: 0.63, z: -0.03 },
      { x: 0.43, y: 0.55, z: -0.04 },
      { x: 0.46, y: 0.47, z: -0.05 },
    ];
  } else if (sign.thumbMode === 'between-index-middle') {
    thumbPoints = [
      { x: 0.41, y: 0.73, z: -0.02 },
      { x: 0.39, y: 0.63, z: -0.03 },
      { x: 0.41, y: 0.55, z: -0.04 },
      { x: 0.42, y: 0.46 - tRatio * 0.05, z: -0.05 },
    ];
  } else if (sign.thumbMode === 'across') {
    thumbPoints = [
      { x: 0.41, y: 0.73, z: -0.02 },
      { x: 0.39, y: 0.64, z: -0.03 },
      { x: 0.46, y: 0.60, z: -0.04 },
      { x: 0.53 - tRatio * 0.06, y: 0.58, z: -0.05 },
    ];
  } else {
    // 'side'
    thumbPoints = [
      { x: 0.40, y: 0.73, z: -0.02 },
      { x: 0.35, y: 0.63, z: -0.03 },
      { x: 0.34, y: 0.53 - tRatio * 0.04, z: -0.03 },
      { x: 0.34, y: 0.45 - tRatio * 0.08, z: -0.04 },
    ];
  }

  const fingerRatios = [
    Math.max(0, Math.min(100, ext.index)) / 100,
    Math.max(0, Math.min(100, ext.middle)) / 100,
    Math.max(0, Math.min(100, ext.ring)) / 100,
    Math.max(0, Math.min(100, ext.pinky)) / 100,
  ];

  const maxLengths = [0.27, 0.30, 0.27, 0.22];
  const baseAngles = [-0.18, -0.03, 0.10, 0.24];

  const fingerJoints: Point3D[][] = mcpBase.map((mcp, idx) => {
    const r = fingerRatios[idx];
    const maxLen = maxLengths[idx];
    const splay = baseAngles[idx] * (0.4 + spread * 1.35);

    // Special R crossing between index and middle
    const crossOffset =
      sign.code === 'R' && idx === 1 ? -0.045 : sign.code === 'R' && idx === 0 ? 0.015 : 0;

    // When curled (r near 0), the tip folds back toward or slightly below the MCP
    const pipReach = maxLen * (0.38 * r + 0.14 * (1 - r));
    const dipReach = maxLen * (0.70 * r + 0.10 * (1 - r));
    const tipReach = maxLen * (1.00 * r - 0.04 * (1 - r));

    const pip: Point3D = {
      x: mcp.x + Math.sin(splay) * pipReach + crossOffset * 0.4,
      y: mcp.y - Math.cos(splay) * pipReach,
      z: -0.02 * (1 - r),
    };
    const dip: Point3D = {
      x: mcp.x + Math.sin(splay) * dipReach + crossOffset * 0.75,
      y: mcp.y - Math.cos(splay) * dipReach + (1 - r) * 0.04,
      z: -0.04 * (1 - r),
    };
    const tip: Point3D = {
      x: mcp.x + Math.sin(splay) * tipReach + crossOffset,
      y: mcp.y - Math.cos(splay) * tipReach + (1 - r) * 0.08,
      z: -0.06 * (1 - r),
    };

    return [{ x: mcp.x, y: mcp.y, z: 0 }, pip, dip, tip];
  });

  const raw: Point3D[] = [
    wrist,
    ...thumbPoints,
    ...fingerJoints[0],
    ...fingerJoints[1],
    ...fingerJoints[2],
    ...fingerJoints[3],
  ];

  return raw.map((p) => {
    const rot = rotate(p.x, p.y);
    return { x: rot.x, y: rot.y, z: p.z };
  });
}

function dist2D(a: Point3D, b: Point3D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Extracts normalized finger extensions (0..100), thumb-index pinch distance,
 * and finger spread from any 21-point hand landmark array (e.g. from MediaPipe Hands).
 */
export function extractHandFeatures(landmarks: Point3D[]): {
  extensions: FingerExtensions;
  pinchDistance: number;
  spreadAngle: number;
  wristTilt: number;
} {
  if (!landmarks || landmarks.length < 21) {
    return {
      extensions: { thumb: 0, index: 0, middle: 0, ring: 0, pinky: 0 },
      pinchDistance: 1,
      spreadAngle: 0,
      wristTilt: 0,
    };
  }

  const wrist = landmarks[0];
  const palmScale = Math.max(0.08, dist2D(wrist, landmarks[9]));

  // Compute finger extension from MCP->TIP distance normalized by palmScale
  const computeFingerExt = (mcpIdx: number, pipIdx: number, tipIdx: number, maxNorm: number): number => {
    const mcpToTip = dist2D(landmarks[mcpIdx], landmarks[tipIdx]);
    const wristToTip = dist2D(wrist, landmarks[tipIdx]);
    const wristToPip = dist2D(wrist, landmarks[pipIdx]);

    // If tip is closer to wrist than PIP is, finger is tightly curled
    if (wristToTip < wristToPip * 0.92) {
      const curlPct = Math.max(0, Math.min(25, (mcpToTip / (palmScale * maxNorm)) * 35));
      return Math.round(curlPct);
    }

    const ratio = mcpToTip / (palmScale * maxNorm);
    return Math.round(Math.max(0, Math.min(100, ratio * 100)));
  };

  // Thumb extension measured by distance from Pinky MCP (17) and Index MCP (5)
  const thumbTip = landmarks[4];
  const thumbMcp = landmarks[2];
  const indexMcp = landmarks[5];
  const pinkyMcp = landmarks[17];

  const thumbReach = dist2D(thumbMcp, thumbTip) / (palmScale * 0.65);
  const thumbToPinky = dist2D(thumbTip, pinkyMcp) / palmScale;
  const thumbRaw = (thumbReach * 0.55 + Math.min(1.2, thumbToPinky / 1.15) * 0.45) * 100;
  const thumb = Math.round(Math.max(0, Math.min(100, thumbRaw)));

  const index = computeFingerExt(5, 6, 8, 0.88);
  const middle = computeFingerExt(9, 10, 12, 0.96);
  const ring = computeFingerExt(13, 14, 16, 0.88);
  const pinky = computeFingerExt(17, 18, 20, 0.72);

  const pinchDistance = Number((dist2D(landmarks[4], landmarks[8]) / palmScale).toFixed(2));
  const indexMiddleSpread = dist2D(landmarks[8], landmarks[12]) / palmScale;
  const spreadAngle = Number(Math.min(1, indexMiddleSpread / 0.55).toFixed(2));

  // Wrist to middle MCP vector angle relative to vertical up (0, -1)
  const dx = landmarks[9].x - wrist.x;
  const dy = landmarks[9].y - wrist.y;
  const wristTilt = Number(Math.atan2(dx, -dy).toFixed(2));

  return {
    extensions: { thumb, index, middle, ring, pinky },
    pinchDistance,
    spreadAngle,
    wristTilt,
  };
}

/**
 * Classifies a 5-finger extension profile (and optional geometric cues) against
 * the SIBI sign dictionary, returning confidence and top candidates.
 */
export function classifyFromFeatures(
  extensions: FingerExtensions,
  options?: {
    spreadFactor?: number;
    pinchDistance?: number;
    wristTilt?: number;
    preferredCode?: string;
  }
): ClassificationResult {
  const spread = options?.spreadFactor ?? 0.25;
  const tilt = options?.wristTilt ?? 0;

  const scored = SIBI_DICTIONARY.map((sign) => {
    const p = sign.fingerProfile;
    const dThumb = Math.abs(extensions.thumb - p.thumb);
    const dIndex = Math.abs(extensions.index - p.index);
    const dMiddle = Math.abs(extensions.middle - p.middle);
    const dRing = Math.abs(extensions.ring - p.ring);
    const dPinky = Math.abs(extensions.pinky - p.pinky);

    // Weighted Manhattan + Euclidean distance across 5 fingers
    const fingerError =
      dThumb * 0.18 +
      dIndex * 0.23 +
      dMiddle * 0.22 +
      dRing * 0.18 +
      dPinky * 0.19;

    // Spread penalty for U vs V vs R or B vs HALO
    const spreadDiff = Math.abs(spread - sign.spreadFactor) * 24;
    const tiltDiff = Math.abs(tilt - sign.wristTilt) * 14;

    let totalPenalty = fingerError + spreadDiff * 0.35 + tiltDiff * 0.25;

    if (options?.preferredCode && sign.code === options.preferredCode && fingerError < 14) {
      totalPenalty *= 0.35;
    }

    const confidence = Math.max(12, Math.min(99, Math.round(100 - totalPenalty)));
    return {
      sign,
      confidence,
    };
  });

  scored.sort((a, b) => b.confidence - a.confidence);
  const best = scored[0];

  return {
    sign: best.sign,
    confidence: best.confidence,
    extensions,
    pinchDistance: options?.pinchDistance ?? 0.35,
    spreadAngle: spread,
    candidates: scored.slice(0, 4).map((item) => ({
      code: item.sign.code,
      title: item.sign.title,
      confidence: item.confidence,
    })),
  };
}

/**
 * Classifies 21-point hand landmarks directly (from webcam MediaPipe or simulator).
 */
export function classifySibiLandmarks(
  landmarks: Point3D[],
  preferredCode?: string
): ClassificationResult {
  const features = extractHandFeatures(landmarks);
  return classifyFromFeatures(features.extensions, {
    spreadFactor: features.spreadAngle,
    pinchDistance: features.pinchDistance,
    wristTilt: features.wristTilt,
    preferredCode,
  });
}

/**
 * Appends a detected SIBI sign's output text to the active transcript smartly.
 */
export function appendSignToTranscript(currentText: string, sign: SibiSignDefinition): string {
  if (sign.category === 'kata') {
    const trimmed = currentText.trimEnd();
    return trimmed.length > 0 ? `${trimmed} ${sign.outputText.trim()} ` : `${sign.outputText.trim()} `;
  }
  return `${currentText}${sign.outputText}`;
}

export interface PracticeChallenge {
  id: string;
  word: string;
  meaning: string;
  targetCodes: string[];
}

export const PRACTICE_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'sibi-bisa',
    word: 'BISA',
    meaning: 'Mampu melakukan sesuatu dengan percaya diri',
    targetCodes: ['B', 'I', 'S', 'A'],
  },
  {
    id: 'sibi-buku',
    word: 'BUKU',
    meaning: 'Sumber ilmu pengetahuan dan bacaan',
    targetCodes: ['B', 'U', 'K', 'U'],
  },
  {
    id: 'sibi-saya',
    word: 'SAYA',
    meaning: 'Kata ganti orang pertama tunggal',
    targetCodes: ['S', 'A', 'Y', 'A'],
  },
  {
    id: 'sibi-cinta',
    word: 'CINTA',
    meaning: 'Perasaan kasih sayang mendalam',
    targetCodes: ['C', 'I', 'N', 'T', 'A'],
  },
];

export function evaluatePracticeStep(
  challenge: PracticeChallenge,
  currentStepIndex: number,
  detectedCode: string
): {
  matched: boolean;
  nextStepIndex: number;
  completed: boolean;
} {
  if (currentStepIndex < 0 || currentStepIndex >= challenge.targetCodes.length) {
    return { matched: false, nextStepIndex: currentStepIndex, completed: true };
  }
  const expected = challenge.targetCodes[currentStepIndex];
  if (detectedCode === expected) {
    const next = currentStepIndex + 1;
    return {
      matched: true,
      nextStepIndex: next,
      completed: next >= challenge.targetCodes.length,
    };
  }
  return {
    matched: false,
    nextStepIndex: currentStepIndex,
    completed: false,
  };
}
