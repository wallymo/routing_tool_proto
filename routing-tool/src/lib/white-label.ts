export type WhiteLabelMode = "default" | "custom";

export interface WhiteLabelSettings {
  mode: WhiteLabelMode;
  isApplied: boolean;
  brandName: string;
  primaryColor: string;
  logoDataUrl: string | null;
}

export const DEFAULT_WHITE_LABEL: WhiteLabelSettings = {
  mode: "default",
  isApplied: false,
  brandName: "Hedgehox",
  primaryColor: "#6366f1",
  logoDataUrl: null,
};

interface Rgb {
  r: number;
  g: number;
  b: number;
}

export type AppTheme = "dark" | "light";

export const WHITE_LABEL_OVERRIDE_KEYS = [
  "--bg-deep",
  "--bg-base",
  "--bg-surface",
  "--bg-card",
  "--bg-elevated",
  "--bg-overlay",
  "--bg-inset",
  "--sidebar-bg",
  "--topbar-bg",
  "--topbar-border",
  "--code-bg",
  "--border-subtle",
  "--border-default",
  "--border-strong",
  "--border-card",
  "--accent",
  "--accent-hover",
  "--accent-pressed",
  "--accent-subtle",
  "--accent-muted",
  "--border-focus",
  "--shadow-glow",
  "--accent-primary",
  "--accent-primary-hover",
  "--accent-soft",
  "--accent-soft-hover",
  "--ring",
  "--title-blue",
] as const;

function clampChannel(value: number) {
  return Math.max(0, Math.min(255, Math.round(value)));
}

function clampNumber(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function hexToRgb(hex: string): Rgb | null {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;
  const clean = normalized.slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return { r, g, b };
}

function rgbToHex({ r, g, b }: Rgb) {
  const toHex = (v: number) => clampChannel(v).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function mixHex(baseHex: string, mixWithHex: string, amount: number) {
  const base = hexToRgb(baseHex);
  const mixWith = hexToRgb(mixWithHex);
  if (!base || !mixWith) return baseHex;
  const ratio = Math.max(0, Math.min(1, amount));
  return rgbToHex({
    r: base.r + (mixWith.r - base.r) * ratio,
    g: base.g + (mixWith.g - base.g) * ratio,
    b: base.b + (mixWith.b - base.b) * ratio,
  });
}

function rgba(hex: string, alpha: number) {
  const rgb = hexToRgb(hex);
  if (!rgb) return "rgba(99, 102, 241, 0.1)";
  const safeAlpha = Math.max(0, Math.min(1, alpha));
  return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${safeAlpha})`;
}

function hexToHsl(hex: string) {
  const normalized = normalizeHexColor(hex);
  if (!normalized) return null;

  const r = parseInt(normalized.slice(1, 3), 16) / 255;
  const g = parseInt(normalized.slice(3, 5), 16) / 255;
  const b = parseInt(normalized.slice(5, 7), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;

  if (d === 0) {
    return { h: 0, s: 0, l: l * 100 };
  }

  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  switch (max) {
    case r:
      h = (g - b) / d + (g < b ? 6 : 0);
      break;
    case g:
      h = (b - r) / d + 2;
      break;
    default:
      h = (r - g) / d + 4;
      break;
  }

  return {
    h: (h / 6) * 360,
    s: s * 100,
    l: l * 100,
  };
}

function hslToHex(h: number, s: number, l: number) {
  const sat = s / 100;
  const light = l / 100;
  const c = (1 - Math.abs(2 * light - 1)) * sat;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = light - c / 2;

  let r = 0;
  let g = 0;
  let b = 0;

  if (h < 60) {
    r = c;
    g = x;
  } else if (h < 120) {
    r = x;
    g = c;
  } else if (h < 180) {
    g = c;
    b = x;
  } else if (h < 240) {
    g = x;
    b = c;
  } else if (h < 300) {
    r = x;
    b = c;
  } else {
    r = c;
    b = x;
  }

  return rgbToHex({
    r: (r + m) * 255,
    g: (g + m) * 255,
    b: (b + m) * 255,
  });
}

function hslToRgba(h: number, s: number, l: number, alpha: number) {
  return rgba(hslToHex(h, s, l), alpha);
}

export function normalizeHexColor(input: string) {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;

  const withHash = raw.startsWith("#") ? raw : `#${raw}`;
  if (/^#[0-9a-f]{6}$/.test(withHash)) return withHash;

  if (/^#[0-9a-f]{3}$/.test(withHash)) {
    const [r, g, b] = withHash.slice(1).split("");
    return `#${r}${r}${g}${g}${b}${b}`;
  }

  return null;
}

export interface WhiteLabelPalette {
  primary: string;
  primaryLight: string;
  primaryLighter: string;
  primaryDark: string;
  primaryDarker: string;
  accent: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export function buildWhiteLabelPalette(primaryColor: string): WhiteLabelPalette {
  const primary = normalizeHexColor(primaryColor) ?? DEFAULT_WHITE_LABEL.primaryColor;
  const hsl = hexToHsl(primary);
  if (!hsl) {
    return buildWhiteLabelPalette(DEFAULT_WHITE_LABEL.primaryColor);
  }

  const { h, s, l } = hsl;
  return {
    primary,
    primaryLight: hslToHex(h, Math.max(0, s - 10), Math.min(95, l + 25)),
    primaryLighter: hslToHex(h, Math.max(0, s - 15), Math.min(97, l + 35)),
    primaryDark: hslToHex(h, Math.min(100, s + 10), Math.max(20, l - 15)),
    primaryDarker: hslToHex(h, Math.min(100, s + 5), Math.max(10, l - 25)),
    accent: hslToHex((h + 30) % 360, s, l),
    success: hslToHex(145, 65, 45),
    warning: hslToHex(38, 92, 50),
    error: hslToHex(0, 72, 51),
    info: hslToHex(200, 80, 55),
  };
}

export function generateWhiteLabelPalette(primaryColor: string) {
  const palette = buildWhiteLabelPalette(primaryColor);
  return [
    { label: "Primary", hex: palette.primary },
    { label: "Primary Light", hex: palette.primaryLight },
    { label: "Primary Lighter", hex: palette.primaryLighter },
    { label: "Primary Dark", hex: palette.primaryDark },
    { label: "Primary Darker", hex: palette.primaryDarker },
    { label: "Accent", hex: palette.accent },
  ];
}

export function buildWhiteLabelCssVars(primaryColor: string, theme: AppTheme = "dark") {
  const primary = normalizeHexColor(primaryColor) ?? DEFAULT_WHITE_LABEL.primaryColor;
  const palette = buildWhiteLabelPalette(primary);
  const primaryHsl = hexToHsl(primary);
  if (!primaryHsl) {
    return buildWhiteLabelCssVars(DEFAULT_WHITE_LABEL.primaryColor, theme);
  }

  const hue = Math.round(primaryHsl.h);
  const sat = clampNumber(Math.round(primaryHsl.s), 10, 100);
  const hover = palette.primaryDark || primary;
  const pressed = palette.primaryDarker || hover;
  const lighter = palette.primaryLighter || primary;
  const subtleAlpha = theme === "light" ? 0.06 : 0.08;
  const mutedAlpha = theme === "light" ? 0.12 : 0.15;
  const surfaceSat = clampNumber(
    Math.round(sat * (theme === "light" ? 0.24 : 0.35)),
    theme === "light" ? 8 : 12,
    theme === "light" ? 22 : 32
  );

  const surfaceVars =
    theme === "dark"
      ? {
          "--bg-deep": hslToHex(hue, surfaceSat, 5),
          "--bg-base": hslToHex(hue, surfaceSat, 8),
          "--bg-surface": hslToHex(hue, surfaceSat, 11),
          "--bg-card": hslToHex(hue, surfaceSat, 10),
          "--bg-elevated": hslToHex(hue, clampNumber(surfaceSat + 2, 14, 36), 14),
          "--bg-overlay": hslToHex(hue, clampNumber(surfaceSat + 4, 16, 40), 18),
          "--bg-inset": hslToHex(hue, surfaceSat, 6),
          "--sidebar-bg": hslToHex(hue, surfaceSat, 9),
          "--topbar-bg": hslToRgba(hue, surfaceSat, 8, 0.85),
          "--topbar-border": rgba(primary, 0.2),
          "--code-bg": hslToHex(hue, surfaceSat, 7),
          "--border-subtle": hslToRgba(
            hue,
            clampNumber(surfaceSat + 8, 18, 44),
            24,
            0.45
          ),
          "--border-default": hslToRgba(
            hue,
            clampNumber(surfaceSat + 10, 20, 48),
            34,
            0.62
          ),
          "--border-strong": hslToRgba(
            hue,
            clampNumber(surfaceSat + 12, 22, 52),
            42,
            0.76
          ),
          "--border-card": rgba(primary, 0.25),
        }
      : {
          "--bg-deep": hslToHex(hue, surfaceSat, 92),
          "--bg-base": hslToHex(hue, surfaceSat, 96),
          "--bg-surface": hslToHex(hue, clampNumber(surfaceSat - 2, 6, 20), 99),
          "--bg-card": hslToHex(hue, clampNumber(surfaceSat - 2, 6, 20), 99),
          "--bg-elevated": hslToHex(hue, clampNumber(surfaceSat - 1, 6, 20), 99),
          "--bg-overlay": hslToHex(hue, surfaceSat, 97),
          "--bg-inset": hslToHex(hue, surfaceSat, 93),
          "--sidebar-bg": hslToHex(hue, clampNumber(surfaceSat - 2, 6, 20), 99),
          "--topbar-bg": hslToRgba(
            hue,
            clampNumber(surfaceSat - 2, 6, 20),
            99,
            0.85
          ),
          "--topbar-border": hslToRgba(
            hue,
            clampNumber(surfaceSat + 8, 12, 32),
            78,
            0.45
          ),
          "--code-bg": hslToHex(hue, surfaceSat, 94),
          "--border-subtle": hslToRgba(
            hue,
            clampNumber(surfaceSat + 8, 12, 32),
            82,
            0.55
          ),
          "--border-default": hslToRgba(
            hue,
            clampNumber(surfaceSat + 10, 14, 36),
            74,
            0.7
          ),
          "--border-strong": hslToRgba(
            hue,
            clampNumber(surfaceSat + 12, 16, 40),
            66,
            0.78
          ),
          "--border-card": rgba(primary, 0.2),
        };

  return {
    ...surfaceVars,
    "--accent": primary,
    "--accent-hover": hover,
    "--accent-pressed": pressed,
    "--accent-subtle": rgba(primary, subtleAlpha),
    "--accent-muted": rgba(primary, mutedAlpha),
    "--border-focus": primary,
    "--shadow-glow": `0 0 0 2px ${rgba(primary, 0.15)}`,
    "--accent-primary": primary,
    "--accent-primary-hover": hover,
    "--accent-soft": rgba(lighter, 0.2),
    "--accent-soft-hover": rgba(lighter, 0.3),
    "--ring": primary,
    "--title-blue": mixHex(primary, "#1a7aa0", 0.3),
  };
}
