// Advanced Adaptive Theme Customizer Utility
// Computes and smoothly transitions the entire website theme to complement any selected product background color.

interface RGB {
  r: number;
  g: number;
  b: number;
}

// Helper to convert hex to RGB
function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : { r: 228, g: 61, b: 18 }; // fallback to primary red-orange
}

// Helper to convert RGB to hex
function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (val: number) => Math.min(255, Math.max(0, Math.round(val)));
  return "#" + [clamp(r), clamp(g), clamp(b)].map(x => {
    const h = x.toString(16);
    return h.length === 1 ? "0" + h : h;
  }).join("");
}

// Helper to calculate luminance
function getLuminance(hex: string): number {
  const rgb = hexToRgb(hex);
  return (0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b) / 255;
}

// Helper to blend two colors
function blendColors(hexA: string, hexB: string, weight: number): string {
  const rgbA = hexToRgb(hexA);
  const rgbB = hexToRgb(hexB);
  const r = rgbA.r * (1 - weight) + rgbB.r * weight;
  const g = rgbA.g * (1 - weight) + rgbB.g * weight;
  const b = rgbA.b * (1 - weight) + rgbB.b * weight;
  return rgbToHex(r, g, b);
}

// High-fidelity preservation of original hue while scaling/shifting brightness for maximum accessibility contrast
function ensureVibrantAccent(hex: string, isDark: boolean): string {
  const rgb = hexToRgb(hex);
  const luminance = getLuminance(hex);
  
  if (isDark) {
    // In dark themes, the accent must have a high luminance to stand out cleanly (at least 0.45)
    if (luminance < 0.45) {
      const maxChannel = Math.max(rgb.r, rgb.g, rgb.b);
      if (maxChannel === 0) return "#E43D12"; // Fallback to classic warm orange-red
      
      const scale = 195 / maxChannel; // Scale up to ensure the main channel stands out clearly
      let r = rgb.r * scale;
      let g = rgb.g * scale;
      let b = rgb.b * scale;
      let newHex = rgbToHex(r, g, b);
      
      if (getLuminance(newHex) < 0.45) {
        newHex = blendColors(newHex, "#FFFFFF", 0.35); // Infuse a linen-white glow
      }
      return newHex;
    }
  } else {
    // In light themes, the accent must be dark enough to maintain WCAG contrast (at most 0.55)
    if (luminance > 0.55) {
      // Scale down channels
      let r = rgb.r * 0.55;
      let g = rgb.g * 0.55;
      let b = rgb.b * 0.55;
      return rgbToHex(r, g, b);
    }
  }
  return hex;
}

/**
 * Applies a custom adaptive theme to the document based on a product's background color.
 * Includes custom background scaling, beautiful ambient glows, high-contrast typography shades,
 * responsive custom buttons, and elegant border definitions.
 */
export function applyThemeFromProductColor(hexColor: string) {
  if (typeof window === 'undefined') return;

  const luminance = getLuminance(hexColor);
  const isDark = luminance < 0.45;
  const accentHex = ensureVibrantAccent(hexColor, isDark);
  const accentRgbObj = hexToRgb(accentHex);
  const accentRgb = `${accentRgbObj.r}, ${accentRgbObj.g}, ${accentRgbObj.b}`;

  let luxuryBlack: string;
  let luxuryWhite: string;
  let luxuryGray: string;
  let luxuryGrayLight: string;
  let luxuryGrayDark: string;
  let textPrimary: string;
  let textSecondary: string;
  let textTertiary: string;
  let border: string;
  let header: string;

  if (isDark) {
    // Dark Luxury Palette - Mixed beautifully with the product's custom color at specific ratios
    luxuryBlack = blendColors(hexColor, "#080809", 0.88); // 88% pure cosmic black
    luxuryWhite = blendColors(hexColor, "#121214", 0.78); // 78% rich obsidian card base
    luxuryGray = luxuryWhite;
    luxuryGrayLight = blendColors(hexColor, "#1c1c1f", 0.75); // soft dark surface
    luxuryGrayDark = blendColors(hexColor, "#040404", 0.95);  // extreme dark gradient shade
    
    textPrimary = "#F9FAFB";   // elegant clean white
    textSecondary = "#D1D5DB"; // silver metallic
    textTertiary = "#9CA3AF";  // graphite gray
    border = "rgba(249, 250, 251, 0.08)";
    header = "rgba(18, 18, 20, 0.85)"; // frosted dark status bar
  } else {
    // Light Luxury Palette - Styled with linen cream and ivory tints
    luxuryBlack = blendColors(hexColor, "#F2F0E8", 0.82); // 82% warm linen cream
    luxuryWhite = "#FFFFFF";                               // classic pure ivory cards
    luxuryGray = "#FFFFFF";
    luxuryGrayLight = blendColors(hexColor, "#F7F5F0", 0.94); // soft list surfaces
    luxuryGrayDark = blendColors(hexColor, "#DFDDD5", 0.85);  // warm shadow gray
    
    textPrimary = "#1E1416";   // luxurious dark chocolate
    textSecondary = "#5C5254"; // warm slate cocoa
    textTertiary = "#433B3C";  // warm charcoal
    border = "rgba(30, 20, 22, 0.08)";
    header = "rgba(255, 255, 255, 0.85)"; // frosted glass navigation
  }

  // Set style properties on root
  const root = document.documentElement;
  
  // Transition-friendly variable updates
  root.style.setProperty('--color-luxury-maroon', accentHex);
  root.style.setProperty('--color-luxury-maroon-light', blendColors(accentHex, "#FFFFFF", 0.25));
  root.style.setProperty('--color-luxury-maroon-dark', blendColors(accentHex, "#000000", 0.25));
  
  root.style.setProperty('--color-luxury-black', luxuryBlack);
  root.style.setProperty('--color-luxury-white', luxuryWhite);
  root.style.setProperty('--color-luxury-gray', luxuryGray);
  root.style.setProperty('--color-luxury-gray-light', luxuryGrayLight);
  root.style.setProperty('--color-luxury-gray-dark', luxuryGrayDark);
  
  root.style.setProperty('--color-luxury-text-primary', textPrimary);
  root.style.setProperty('--color-luxury-text-secondary', textSecondary);
  root.style.setProperty('--color-luxury-text-tertiary', textTertiary);
  
  root.style.setProperty('--color-luxury-border', border);
  root.style.setProperty('--color-luxury-header', header);
  
  root.style.setProperty('--glow-accent-1', `rgba(${accentRgb}, 0.08)`);
  root.style.setProperty('--glow-accent-2', `rgba(${accentRgb}, 0.05)`);
}

/**
 * Resets the website style variables back to the original award-winning Rise branding.
 */
export function restoreDefaultTheme() {
  if (typeof window === 'undefined') return;

  const root = document.documentElement;
  root.style.removeProperty('--color-luxury-maroon');
  root.style.removeProperty('--color-luxury-maroon-light');
  root.style.removeProperty('--color-luxury-maroon-dark');
  root.style.removeProperty('--color-luxury-black');
  root.style.removeProperty('--color-luxury-white');
  root.style.removeProperty('--color-luxury-gray');
  root.style.removeProperty('--color-luxury-gray-light');
  root.style.removeProperty('--color-luxury-gray-dark');
  root.style.removeProperty('--color-luxury-text-primary');
  root.style.removeProperty('--color-luxury-text-secondary');
  root.style.removeProperty('--color-luxury-text-tertiary');
  root.style.removeProperty('--color-luxury-border');
  root.style.removeProperty('--color-luxury-header');
  root.style.removeProperty('--glow-accent-1');
  root.style.removeProperty('--glow-accent-2');
}
