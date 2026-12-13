import React from 'react';
import { PageDecorStyle, ProjectPageStyle } from '../types';
import { DEFAULT_PAGE_STYLE } from '../data/seedProjects';

export function resolvePageStyle(style?: ProjectPageStyle): ProjectPageStyle {
  return {
    ...DEFAULT_PAGE_STYLE,
    ...(style || {}),
  };
}

/**
 * Determines whether a hex color is perceptually dark (WCAG relative luminance < 0.35)
 * so borders, surface tints, and status callouts stay legible on custom student themes.
 */
export function isDarkHexColor(hex?: string): boolean {
  if (!hex || typeof hex !== 'string') return false;
  const clean = hex.trim().replace('#', '');
  if (clean.length !== 3 && clean.length !== 6) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return false;
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.42;
}

export function buildPageBackgroundStyle(
  bgColor: string,
  textColor: string,
  pageStyle?: ProjectPageStyle
): React.CSSProperties {
  const s = resolvePageStyle(pageStyle);
  const baseBg = bgColor || '#FFFFFF';
  const secondBg = s.bgSecondaryColor || '#F0F9FF';
  const dark = isDarkHexColor(baseBg);

  let backgroundImage = 'none';
  const layers: string[] = [];

  if (s.bgPattern === 'grid') {
    const lineColor = dark
      ? 'rgba(255,255,255,0.07)'
      : 'rgba(148,163,184,0.14)';
    layers.push(
      `linear-gradient(to right, ${lineColor} 1px, transparent 1px), linear-gradient(to bottom, ${lineColor} 1px, transparent 1px)`
    );
  } else if (s.bgPattern === 'dots') {
    const dotColor = dark
      ? 'rgba(255,255,255,0.14)'
      : 'rgba(100,116,139,0.22)';
    layers.push(`radial-gradient(${dotColor} 1.25px, transparent 1.25px)`);
  } else if (s.bgPattern === 'paper') {
    const grainColor = dark
      ? 'rgba(255,255,255,0.035)'
      : 'rgba(148,163,184,0.05)';
    layers.push(
      `repeating-linear-gradient(45deg, ${grainColor} 0px, ${grainColor} 2px, transparent 2px, transparent 8px)`
    );
  }

  if (s.bgType === 'gradient') {
    layers.push(
      `linear-gradient(180deg, ${secondBg} 0%, ${baseBg} 42%, ${baseBg} 100%)`
    );
  } else if (s.bgType === 'tinted') {
    layers.push(
      `radial-gradient(circle at 12% 10%, ${secondBg} 0%, transparent 48%), radial-gradient(circle at 88% 24%, ${s.accentColor}18 0%, transparent 42%)`
    );
  }

  if (layers.length > 0) {
    backgroundImage = layers.join(', ');
  }

  const backgroundSize =
    s.bgPattern === 'grid'
      ? layers.length > 1
        ? '32px 32px, 32px 32px, 100% 100%'
        : '32px 32px, 32px 32px'
      : s.bgPattern === 'dots'
      ? layers.length > 1
        ? '20px 20px, 100% 100%'
        : '20px 20px'
      : undefined;

  return {
    backgroundColor: baseBg,
    color: textColor || (dark ? '#F8FAFC' : '#111827'),
    backgroundImage,
    backgroundSize,
  };
}

export function getMediaFrameClass(
  decorStyle: PageDecorStyle,
  isDark = false
): string {
  switch (decorStyle) {
    case 'architectural':
      return isDark
        ? 'p-2.5 bg-white/10 border-2 shadow-sm rounded-none'
        : 'p-2.5 bg-white/95 border-2 shadow-sm rounded-none';
    case 'gallery_frame':
      return isDark
        ? 'p-4 bg-white/95 shadow-lg rounded-xl border border-white/20'
        : 'p-4 bg-white shadow-md rounded-xl border border-slate-200';
    case 'editorial_lines':
      return isDark
        ? 'pt-3 border-t-2 border-b border-white/25 rounded-none bg-transparent'
        : 'pt-3 border-t-2 border-b border-slate-300 rounded-none bg-transparent';
    case 'exhibition_board':
      return isDark
        ? 'p-3 bg-white/[0.06] border border-white/15 rounded-2xl shadow-md'
        : 'p-3 bg-slate-900/[0.04] border border-slate-200 rounded-2xl shadow-sm';
    case 'minimal':
    default:
      return isDark
        ? 'rounded-xl border border-white/15 overflow-hidden'
        : 'rounded-xl border border-slate-200/90 overflow-hidden';
  }
}
