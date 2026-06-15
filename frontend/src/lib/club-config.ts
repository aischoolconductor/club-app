/**
 * Club branding configuration loaded from the API at runtime.
 * This replaces hardcoded "VELVET/NOIR" values with per-instance branding.
 */

export interface ClubBranding {
  logo_url: string | null;
  favicon_url: string | null;
  primary_color: string;
  accent_color: string;
  font_heading: string;
  font_body: string;
  club_tagline: string | null;
}

export interface ClubInfo {
  id: string;
  name: string;
  slug: string;
  domain: string;
  branding: ClubBranding;
}

const API_BASE = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

// In-memory cache of club branding
let cachedClub: ClubInfo | null = null;

export async function fetchClubBranding(): Promise<ClubInfo | null> {
  if (cachedClub) return cachedClub;

  const res = await fetch(`${API_BASE}/api/club`);
  if (!res.ok) {
    throw new Error(`Failed to fetch club branding: ${res.status}`);
  }
  cachedClub = await res.json();
  return cachedClub;
}

/**
 * Convert a hex color to HSL values for Tailwind CSS variables.
 */
export function hexToHSL(hex: string): string {
  let r = 0,
    g = 0,
    b = 0;
  const h = hex.replace("#", "");
  r = parseInt(h.substring(0, 2), 16) / 255;
  g = parseInt(h.substring(2, 4), 16) / 255;
  b = parseInt(h.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b),
    min = Math.min(r, g, b);
  let hue = 0,
    sat = 0,
    lum = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    sat = lum > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        hue = ((g - b) / d + (g < b ? 6 : 0)) / 6;
        break;
      case g:
        hue = ((b - r) / d + 2) / 6;
        break;
      case b:
        hue = ((r - g) / d + 4) / 6;
        break;
    }
  }

  return `${Math.round(hue * 360)} ${Math.round(sat * 100)}% ${Math.round(lum * 100)}%`;
}

/**
 * Generate CSS custom properties string from branding config.
 */
export function brandingToCSS(branding: ClubBranding): string {
  const primary = hexToHSL(branding.primary_color);
  const accent = hexToHSL(branding.accent_color);

  return `
    :root {
      --club-primary: ${branding.primary_color};
      --club-accent: ${branding.accent_color};
      --club-primary-hsl: ${primary};
      --club-accent-hsl: ${accent};
      --club-font-heading: ${branding.font_heading};
      --club-font-body: ${branding.font_body};
    }
  `;
}

/**
 * Default branding fallback (VELVET/NOIR) used when API is unavailable.
 */
export const DEFAULT_BRANDING: ClubBranding = {
  logo_url: null,
  favicon_url: null,
  primary_color: "#00f0ff",
  accent_color: "#ff00aa",
  font_heading: "Space Grotesk",
  font_body: "Inter",
  club_tagline: "A private club for night people.",
};
