// Shared building blocks for the visual guides. Everything is static markup: inline SVG, no external assets.
import { escapeHtml } from '../escape';

export const ink = '#101916';
export const muted = '#55655c';
export const line = '#cfdad2';
export const tones = {
  good: { stroke: '#10B981', fill: '#e7f8f1', text: '#047857' },
  bad: { stroke: '#EF4444', fill: '#fdecec', text: '#B91C1C' },
  warn: { stroke: '#F59E0B', fill: '#fef4e0', text: '#92400E' },
  plain: { stroke: '#8b9a90', fill: '#f4f7f4', text: ink },
};
export type Tone = keyof typeof tones;

type BoxStyle = { fill?: string; stroke?: string; rx?: number; width?: number; dash?: boolean };
export const rect = (x: number, y: number, w: number, h: number, s: BoxStyle = {}) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${s.rx ?? 10}" fill="${s.fill ?? '#fff'}" stroke="${s.stroke ?? line}" stroke-width="${s.width ?? 1.5}"${s.dash ? ' stroke-dasharray="6 4"' : ''}/>`;

export const box = (x: number, y: number, w: number, h: number, tone: Tone, s: BoxStyle = {}) =>
  rect(x, y, w, h, { fill: tones[tone].fill, stroke: tones[tone].stroke, ...s });

type TextStyle = { size?: number; fill?: string; weight?: number; mono?: boolean; anchor?: 'start' | 'middle' | 'end'; rtl?: boolean };
export const label = (x: number, y: number, value: string, s: TextStyle = {}) =>
  `<text x="${x}" y="${y}" font-size="${s.size ?? 13}" fill="${s.fill ?? ink}" font-weight="${s.weight ?? 500}" text-anchor="${s.anchor ?? 'middle'}"${s.mono ? ' font-family="ui-monospace,Menlo,Consolas,monospace"' : ''}${s.rtl ? ' direction="rtl"' : ''}>${escapeHtml(value)}</text>`;

export function arrow(x1: number, y1: number, x2: number, y2: number, color = muted) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const point = (spread: number) =>
    `${(x2 - 9 * Math.cos(angle + spread)).toFixed(1)},${(y2 - 9 * Math.sin(angle + spread)).toFixed(1)}`;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="2"/><polygon points="${x2},${y2} ${point(.45)} ${point(-.45)}" fill="${color}"/>`;
}

/** A 400-unit-wide diagram card, so 13-unit text stays legible on a phone. */
export const figure = (height: number, title: string, content: string, caption: string) =>
  `<figure class="diagram"><svg viewBox="0 0 400 ${height}" role="img" aria-label="${escapeHtml(title)}" font-family="system-ui,-apple-system,Segoe UI,sans-serif">${content}</svg><figcaption>${caption}</figcaption></figure>`;

export const tldr = (facts: [tone: Tone, value: string, text: string][]) =>
  `<aside class="tldr" aria-label="Summary"><p class="tldr-kicker">TL;DR</p><ul>${facts.map(([tone, value, text]) =>
    `<li class="tone-${tone}"><b>${value}</b><span>${text}</span></li>`).join('')}</ul></aside>`;

export const compare = (good: [title: string, items: string[]], bad: [title: string, items: string[]]) =>
  `<div class="compare">${([['good', '✓', good], ['bad', '✕', bad]] as const).map(([tone, sign, [title, items]]) =>
    `<div class="tone-${tone}"><h3><span aria-hidden="true">${sign}</span> ${title}</h3><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></div>`).join('')}</div>`;

export const fix = (text: string) =>
  `<div class="fix"><p>${text}</p><a class="button" data-guide-cta href="/#check">Fix in 10 seconds → Open ShotPreflight</a></div>`;
