// Edit this file — it's the only place you need to touch to make it yours.
const instagramUrl = "https://www.instagram.com/dayenks.id?cnvx=OXp0NXRla3pvMzQ1";

export const profile = {
  name: "RHAE",
  role: "Web developer & graphic designer",
  tagline: "Gue bikin website dan visual yang enak dilihat.",
  cardId: "ID 001",
  instagramUrl,
  instagramHandle: "@dayenks.id",
  ctaPrimary: { label: "Lihat karya", href: "#work" },
  ctaSecondary: { label: "Instagram", href: instagramUrl },
  photo: "/photo.jpg",
};

// Ganti title, url, dan deskripsi dengan dua web yang udah lo kerjain.
export const projects = [
  {
    title: "Wangun",
    year: "2025",
    role: "Design & Development",
    desc: "Company profile untuk jasa pembuatan website dan joki website.",
    url: "https://wangunweb.vercel.app",
    tags: ["Next.js", "TypeScript", "UI Design"],
    colors: ["#f4a259", "#1d2d4d"],
  },
  {
    title: "KopiDake",
    year: "2025",
    role: "Design & Development",
    desc: "Company profile street coffee di Gedebage, Bandung.",
    url: "https://kopidake.vercel.app",
    tags: ["React", "Branding", "Motion"],
    colors: ["#8fb0dc", "#3a1d2e"],
  },
];

export const experience = {
  company: "PT Fugo Creative Group",
  role: "Intern — foto, video, desain grafis & web",
  from: "Juni 2025",
  to: "Desember 2025",
  months: ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"],
  lanes: ["Foto & Video", "Desain Grafis", "Web", "Klien"],
  // start/end dalam satuan bulan: 0 = awal Juni, 7 = akhir Desember.
  // PERKIRAAN — ganti angka start/end sesuai bulan yang sebenarnya.
  // lane = index di `lanes` (0 Foto & Video, 1 Desain Grafis, 2 Web, 3 Klien).
  clips: [
    {
      lane: 0, start: 0, end: 1.7,
      title: "Podcast Midklab: kameramen",
      desc: "Di Fugo gue diajak bikin podcast bareng anak-anak lain. Gue mulai dari jadi kameramen Midklab, plus ngurusin foto-fotonya.",
      note: "",
    },
    {
      lane: 1, start: 1.7, end: 3.4,
      title: "Desain grafis Midklab",
      desc: "Setelah jadi kameramen, gue pindah ke desain grafis untuk podcast Midklab.",
      note: "",
    },
    {
      lane: 2, start: 3.4, end: 4.8,
      title: "Website Fugo",
      desc: "Gue bikin website untuk Fugo sendiri, dari desain sampai jadi.",
      note: "Tampilannya sudah diganti orang lain, jadi versi gue sudah nggak online.",
    },
    {
      lane: 0, start: 4.8, end: 6.0,
      title: "Livestream event basket",
      desc: "Jadi kameramen livestream event basket.",
      note: "",
    },
    {
      lane: 3, start: 6.0, end: 7,
      title: "Website CiptaImaji",
      desc: "Klien pertama gue: bikin website untuk CiptaImaji.",
      note: "Desainnya sudah diganti oleh orang lain.",
    },
  ],
};

export const skills = [
  ["Next.js", "TypeScript", "React", "Tailwind CSS", "Animation", "Responsive UI"],
  ["Figma", "Illustrator", "Photoshop", "Branding", "Layout", "Poster & Social"],
];

export const about = {
  text: "Bagian tentang gue — nanti gue isi sendiri.",
};

export interface Design {
  id: string;
  title: string;
  category: string;
  year: string;
  client: string;
  desc: string;
  credit?: string;
  /** Path gambar di folder /public, contoh "/designs/01.jpg". Kosongin = pakai sampul bawaan. */
  cover?: string;
  /** Opsional: gambar yang ditampilkan saat desain dibuka. */
  detailImage?: string;
  /** Opsional: gambar khusus untuk punggung kotak. Kosong = dipotong dari cover. */
  spine?: string;
  /** Opsional: link ke Behance / Drive / dll. */
  link?: string;
  /** [warna dasar, warna bentuk, warna aksen] untuk sampul bawaan */
  colors: [string, string, string];
}

// Desain-desain lo di Fugo. Ganti title/desc, taruh gambarnya di public/designs/, lalu isi `cover`.
export const designs: Design[] = [
  {
    id: "d1",
    title: "Upcoming Guest",
    category: "Poster",
    year: "2025",
    client: "PT.FugoCreativeGroup",
    desc: "Poster promosi retro untuk mengumumkan upcoming guest di MID KLAB.",
    credit: "Dirancang oleh Rhae untuk PT.FugoCreativeGroup.",
    detailImage: "/designs/upcoming-guest.jpg",
    colors: ["#1F3FB0", "#EDEBE6", "#E0432A"],
  },
  { id: "d2", title: "Desain 02", category: "Social Media", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#E0432A", "#141414", "#EDEBE6"] },
  { id: "d3", title: "Desain 03", category: "Poster", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#141414", "#1F3FB0", "#F4A259"] },
  { id: "d4", title: "Desain 04", category: "Packaging", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#EDEBE6", "#E0432A", "#141414"] },
  { id: "d5", title: "Desain 05", category: "Logo", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#2A6F5B", "#EDEBE6", "#141414"] },
  { id: "d6", title: "Desain 06", category: "Banner", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#F4A259", "#1F3FB0", "#141414"] },
  { id: "d7", title: "Desain 07", category: "Brosur", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#3A1D2E", "#F4A259", "#EDEBE6"] },
  { id: "d8", title: "Desain 08", category: "UI Design", year: "2025", client: experience.company, desc: "Deskripsi singkat: brief-nya apa, dan apa yang lo kerjain.", colors: ["#8FB0DC", "#141414", "#E0432A"] },
];