import React from 'react';

export interface SVGProps {
  color: string;
  className?: string;
  showPrintableArea?: boolean;
}

// Custom high-quality paths for each of our 10 product types
export const productSVGs = {
  't-shirt': {
    name: 'تیشرت نخی لوکس',
    path: 't-shirt',
    printableArea: { top: 22, left: 32, width: 36, height: 42 }, // relative % inside 0-100 canvas
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- T-Shirt Body -->
        <path d="M 30 10 C 37 13, 63 13, 70 10 C 76 11, 84 15, 88 22 L 78 30 C 76 29, 74 27, 72 27 L 72 85 C 72 88, 68 90, 60 90 L 40 90 C 32 90, 28 88, 28 85 L 28 27 C 26 27, 24 29, 22 30 L 12 22 C 16 15, 24 11, 30 10 Z" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Luxury Gold Stitches & Collar Detail -->
        <path d="M 38 12.5 C 45 16, 55 16, 62 12.5" fill="none" stroke="#D4AF37" stroke-width="0.5" stroke-dasharray="0.6 0.6" />
        <path d="M 28 84 L 72 84" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.8 0.8" />
        <path d="M 14 21.5 L 21 28" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.8 0.8" />
        <path d="M 86 21.5 L 79 28" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.8 0.8" />
        <!-- Shadow Overlays to look 3D and Luxurious -->
        <path d="M 30 10 C 35 12, 65 12, 70 10" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="1.5" />
        <path d="M 28 27 L 28 85" fill="none" stroke="rgba(0,0,0,0.08)" stroke-width="1" />
      </svg>
    `
  },
  'hoodie': {
    name: 'هودی پاییزی ملانژ',
    path: 'hoodie',
    printableArea: { top: 25, left: 32, width: 36, height: 35 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Sleeve shadows & details -->
        <path d="M 24 18 L 8 45 L 18 50 L 26 28 Z" fill="${color}" opacity="0.9" stroke="#111" stroke-width="0.5" />
        <path d="M 76 18 L 92 45 L 82 50 L 74 28 Z" fill="${color}" opacity="0.9" stroke="#111" stroke-width="0.5" />
        <!-- Hoodie Body -->
        <path d="M 28 18 C 32 18, 68 18, 72 18 L 75 85 C 75 88, 70 90, 60 90 L 40 90 C 30 90, 25 88, 25 85 Z" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Hood -->
        <path d="M 32 18 C 30 6, 40 3, 50 4 C 60 3, 70 6, 68 18 Z" fill="${color}" stroke="#000" stroke-width="0.5" />
        <path d="M 36 18 C 36 10, 42 7, 50 8 C 58 7, 64 10, 64 18 Z" fill="rgba(0,0,0,0.15)" />
        <!-- Gold Drawstrings -->
        <path d="M 46 16 L 46 26" fill="none" stroke="#D4AF37" stroke-width="0.8" />
        <circle cx="46" cy="26" r="0.8" fill="#D4AF37" />
        <path d="M 54 16 L 54 28" fill="none" stroke="#D4AF37" stroke-width="0.8" />
        <circle cx="54" cy="28" r="0.8" fill="#D4AF37" />
        <!-- Kangaroo Pocket -->
        <path d="M 34 62 L 66 62 L 60 80 L 40 80 Z" fill="${color}" stroke="rgba(0,0,0,0.2)" stroke-width="0.6" />
        <path d="M 34 62 L 40 80" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.5 0.5" />
        <path d="M 66 62 L 60 80" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.5 0.5" />
      </svg>
    `
  },
  'pants': {
    name: 'اسلش ورزشی پریمیوم',
    path: 'pants',
    printableArea: { top: 32, left: 28, width: 20, height: 40 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Pants Body -->
        <path d="M 30 10 L 70 10 L 73 15 L 75 88 C 75 90, 71 92, 65 92 L 53 92 L 50 38 L 47 92 L 35 92 C 29 92, 25 90, 25 88 L 27 15 Z" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Elastic Waist Band -->
        <rect x="30" y="10" width="40" height="5" fill="${color}" stroke="rgba(0,0,0,0.3)" />
        <path d="M 30 15 L 70 15" fill="none" stroke="#D4AF37" stroke-width="0.4" stroke-dasharray="0.6 0.6" />
        <!-- Drawstring -->
        <path d="M 48 13 L 45 22" fill="none" stroke="#D4AF37" stroke-width="0.6" />
        <path d="M 52 13 L 55 20" fill="none" stroke="#D4AF37" stroke-width="0.6" />
        <!-- Gold Cuff Details -->
        <rect x="35" y="89" width="12" height="3" fill="#D4AF37" opacity="0.8" />
        <rect x="53" y="89" width="12" height="3" fill="#D4AF37" opacity="0.8" />
      </svg>
    `
  },
  'tote-bag': {
    name: 'ساک خرید کتان زیست‌محیطی',
    path: 'tote-bag',
    printableArea: { top: 32, left: 25, width: 50, height: 48 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Straps -->
        <path d="M 32 30 C 32 5, 42 5, 42 30" fill="none" stroke="#D4AF37" stroke-width="2.5" />
        <path d="M 58 30 C 58 5, 68 5, 68 30" fill="none" stroke="#D4AF37" stroke-width="2.5" />
        <!-- Bag Body -->
        <path d="M 20 30 L 80 30 L 76 88 C 76 91, 72 93, 68 93 L 32 93 C 28 93, 24 91, 24 88 Z" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Fine Stitch Lines -->
        <path d="M 23 33 L 77 33" fill="none" stroke="#D4AF37" stroke-width="0.4" stroke-dasharray="0.8 0.8" />
        <path d="M 23 30 L 23 88" fill="none" stroke="rgba(0,0,0,0.12)" stroke-width="1" />
      </svg>
    `
  },
  'mug': {
    name: 'ماگ سرامیکی مات',
    path: 'mug',
    printableArea: { top: 22, left: 20, width: 45, height: 56 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Handle -->
        <path d="M 70 25 C 90 25, 90 75, 70 75" fill="none" stroke="#D4AF37" stroke-width="7" stroke-linecap="round" />
        <path d="M 70 28 C 86 28, 86 72, 70 72" fill="none" stroke="${color}" stroke-width="4.5" />
        <!-- Mug Body with 3D gradient look -->
        <rect x="15" y="15" width="55" height="70" rx="6" ry="6" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Rim Highlight -->
        <ellipse cx="42.5" cy="15" rx="27.5" ry="3.5" fill="rgba(255,255,255,0.15)" stroke="#1a1a1a" stroke-width="0.5" />
        <!-- Gold Base Rim -->
        <path d="M 15 81 L 70 81" fill="none" stroke="#D4AF37" stroke-width="1.2" />
        <!-- Shadow overlay for curvature -->
        <rect x="62" y="15" width="8" height="70" fill="black" opacity="0.15" />
        <rect x="15" y="15" width="5" height="70" fill="white" opacity="0.1" />
      </svg>
    `
  },
  'apron': {
    name: 'پیشبند آشپزی باریستا',
    path: 'apron',
    printableArea: { top: 35, left: 30, width: 40, height: 45 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Neck Strap -->
        <path d="M 32 25 C 32 5, 68 5, 68 25" fill="none" stroke="#D4AF37" stroke-width="2" />
        <!-- Apron Body -->
        <path d="M 32 25 L 68 25 L 75 45 L 75 90 L 25 90 L 25 45 Z" fill="${color}" stroke="#1a1a1a" stroke-width="0.8" />
        <!-- Waist Ties -->
        <path d="M 25 45 L 12 47" fill="none" stroke="#D4AF37" stroke-width="1.5" />
        <path d="M 75 45 L 88 47" fill="none" stroke="#D4AF37" stroke-width="1.5" />
        <!-- Leather Patch Detail -->
        <rect x="42" y="27" width="16" height="5" rx="1" fill="#D4AF37" />
        <!-- Gold stitches around perimeter -->
        <path d="M 33 27 L 67 27 L 73 45 L 73 88 L 27 88 L 27 45 Z" fill="none" stroke="#D4AF37" stroke-width="0.3" stroke-dasharray="0.6 0.6" />
      </svg>
    `
  },
  'perfume': {
    name: 'عطر اختصاصی لوکس',
    path: 'perfume',
    printableArea: { top: 40, left: 22, width: 56, height: 35 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Gold Spray Cap -->
        <rect x="44" y="18" width="12" height="12" fill="#D4AF37" stroke="#997300" stroke-width="0.5" />
        <rect x="42" y="14" width="16" height="4" fill="#D4AF37" />
        <rect x="48" y="6" width="4" height="8" fill="#111" />
        <!-- Glass Shoulder -->
        <path d="M 20 40 L 80 40 L 74 30 L 26 30 Z" fill="rgba(255, 255, 255, 0.15)" stroke="#1a1a1a" stroke-width="0.5" />
        <!-- Glass Body with Luxury Liquid Color inside -->
        <rect x="18" y="40" width="64" height="45" rx="5" ry="5" fill="${color}" stroke="#D4AF37" stroke-width="1" />
        <!-- Liquid Reflection Overlays -->
        <path d="M 22 44 L 78 44" fill="none" stroke="rgba(255,255,255,0.3)" stroke-width="1" />
        <rect x="22" y="48" width="8" height="30" fill="white" opacity="0.1" />
        <rect x="70" y="48" width="8" height="30" fill="black" opacity="0.15" />
      </svg>
    `
  },
  'calendar': {
    name: 'تقویم رومیزی مینی‌مال',
    path: 'calendar',
    printableArea: { top: 38, left: 15, width: 70, height: 45 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Back Stand -->
        <polygon points="12,30 88,30 92,85 8,85" fill="${color}" stroke="#111" stroke-width="0.8" />
        <!-- Gold Spiral Binding -->
        <circle cx="20" cy="27" r="1.5" fill="#D4AF37" />
        <path d="M 20 25 L 20 30" stroke="#D4AF37" stroke-width="1" />
        <circle cx="35" cy="27" r="1.5" fill="#D4AF37" />
        <path d="M 35 25 L 35 30" stroke="#D4AF37" stroke-width="1" />
        <circle cx="50" cy="27" r="1.5" fill="#D4AF37" />
        <path d="M 50 25 L 50 30" stroke="#D4AF37" stroke-width="1" />
        <circle cx="65" cy="27" r="1.5" fill="#D4AF37" />
        <path d="M 65 25 L 65 30" stroke="#D4AF37" stroke-width="1" />
        <circle cx="80" cy="27" r="1.5" fill="#D4AF37" />
        <path d="M 80 25 L 80 30" stroke="#D4AF37" stroke-width="1" />
        <!-- Calendar Page Sheet -->
        <rect x="15" y="32" width="70" height="48" rx="2" fill="#fafafa" stroke="#ddd" stroke-width="0.5" />
        <!-- Luxury Gold Margin Strip -->
        <rect x="15" y="32" width="70" height="4" fill="#D4AF37" />
      </svg>
    `
  },
  'notebook': {
    name: 'دفترچه یادداشت طلاکوب',
    path: 'notebook',
    printableArea: { top: 22, left: 22, width: 56, height: 56 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Notebook Base Cover -->
        <rect x="18" y="10" width="64" height="80" rx="5" ry="5" fill="${color}" stroke="#111" stroke-width="0.8" />
        <!-- Luxury Gold Foil Corner Highlights -->
        <path d="M 18 20 L 18 10 L 28 10" fill="none" stroke="#D4AF37" stroke-width="1" />
        <path d="M 82 20 L 82 10 L 72 10" fill="none" stroke="#D4AF37" stroke-width="1" />
        <path d="M 18 80 L 18 90 L 28 90" fill="none" stroke="#D4AF37" stroke-width="1" />
        <path d="M 82 80 L 82 90 L 72 90" fill="none" stroke="#D4AF37" stroke-width="1" />
        <!-- Gold Spine Stitching (Faux Leather Style) -->
        <path d="M 25 10 L 25 90" fill="none" stroke="#D4AF37" stroke-width="0.6" stroke-dasharray="1 1.5" />
        <rect x="18" y="10" width="5" height="80" fill="black" opacity="0.2" />
      </svg>
    `
  },
  'diary': {
    name: 'سررسید چرمی زرکوب سلطنتی',
    path: 'diary',
    printableArea: { top: 20, left: 25, width: 50, height: 60 },
    draw: (color: string) => `
      <svg viewBox="0 0 100 100" class="w-full h-full drop-shadow-2xl">
        <!-- Leather Diary Outer Base -->
        <rect x="15" y="8" width="70" height="84" rx="4" ry="4" fill="${color}" stroke="#000" stroke-width="1" />
        <!-- Beautiful Embossed Margin Borders -->
        <rect x="20" y="13" width="60" height="74" rx="2" ry="2" fill="none" stroke="#D4AF37" stroke-width="0.5" opacity="0.7" />
        <!-- Gold Metal Book Corner Guards -->
        <path d="M 15 16 L 15 8 L 23 8 Z" fill="#D4AF37" />
        <path d="M 85 16 L 85 8 L 77 8 Z" fill="#D4AF37" />
        <path d="M 15 84 L 15 92 L 23 92 Z" fill="#D4AF37" />
        <path d="M 85 84 L 85 92 L 77 92 Z" fill="#D4AF37" />
        <!-- Silk Bookmark Ribbon hanging out -->
        <path d="M 50 92 C 51 94, 53 96, 52 98 C 51 99, 49 99, 48 97" fill="none" stroke="#800020" stroke-width="2.2" stroke-linecap="round" />
        <!-- Shadows for Realistic Leather Embossing -->
        <rect x="15" y="8" width="4" height="84" fill="black" opacity="0.25" />
      </svg>
    `
  }
};
