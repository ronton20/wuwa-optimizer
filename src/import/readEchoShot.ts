import type { GameData, StatKey, StatValue } from '../data/types';
import type { EchoPiece } from '../engine/types';
import { center, forOcr, iconDistance, type CardImage, type IconSource, type Ocr, type Pixels, type Rect } from './pixels';
import { best, CARD_STATS, snapRoll, VALUE } from './readCard';

/**
 * Reads one echo from a screenshot of the in-game echo screen: the whole screen (16:9, any resolution) or a cutout of
 * the panel with its name and stats. The name and stats are OCR'd; the set comes from the small icon after "+25".
 * `CardImage` rects are in 1920×1080 units over the whole image, whatever its real size.
 */

/** The stat panel on a 16:9 screen, as a share of the screen (measured on 1080p and 2K). */
const PANEL = { x: 0.78, y: 0.135, w: 0.19, h: 0.31 };
// shortcut: 16:9 only; an ultrawide screen's panel sits elsewhere, add its layout when there's a sample

export interface EchoShot { piece: EchoPiece | null; level: number | null; warnings: string[] }

const toCard = (img: CardImage, r: Rect): Rect => ({ x: (r.x / img.width) * 1920, y: (r.y / img.height) * 1080, w: (r.w / img.width) * 1920, h: (r.h / img.height) * 1080 });

/** A stat line: its value, and the name that best matches a stat (leading icon junk like "WX" or "@®" skipped). */
function statLine(line: string): StatValue | null {
  const m = line.match(VALUE);
  if (!m || !/\d/.test(m[1])) return null;
  const value = Number(m[1].replace(',', '.'));
  const isPct = m[2] === '%' || !Number.isInteger(value);
  const words = line.slice(0, m.index).replace(/[^A-Za-z. ]/g, ' ').split(/\s+/).filter(Boolean);
  const cands = CARD_STATS.filter((s) => (isPct ? s.pct : s.flat));
  let top: { key: StatKey; score: number } | null = null;
  for (let k = 0; k < words.length; k++) {
    const hit = best(words.slice(k).join(' '), cands, (s) => s.label);
    if (hit && (!top || hit.score > top.score)) top = { key: (isPct ? hit.item.pct : hit.item.flat)!, score: hit.score };
  }
  return top && top.score >= 0.6 ? { stat: top.key, value } : null;
}

/** The set icon: a white, roughly square blob at the right end of a text row in the panel's top band (the name row). */
export function findSetIcon(px: Pixels): Rect | null {
  const W = px.width, H = Math.round(px.height * 0.4), X = Math.round(W * 0.7);
  const white = (x: number, y: number) => { const i = (y * W + x) * 4; return Math.min(px.data[i], px.data[i + 1], px.data[i + 2]) > 200; };
  const any = (x0: number, x1: number, y0: number, y1: number) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (white(x, y)) return true; return false; };
  // runs of rows (or columns) with white in them, gaps up to `gap` allowed
  const runs = (n0: number, n1: number, on: (i: number) => boolean, gap: number) => {
    const out: [number, number][] = [];
    for (let i = n0; i < n1; i++) {
      if (!on(i)) continue;
      const last = out.at(-1);
      if (last && i - last[1] <= gap + 1) last[1] = i; else out.push([i, i]);
    }
    return out;
  };
  for (const [y0, y1] of runs(0, H, (y) => any(X, W - 1, y, y), 2)) {
    const cols = runs(X, W, (x) => any(x, x, y0, y1), 2);
    const [x0, x1] = cols.at(-1) ?? [0, -1];
    const w = x1 - x0 + 1;
    const [r0, r1] = runs(y0, y1 + 1, (y) => any(x0, x1, y, y), 2)[0] ?? [0, -1];
    const h = r1 - r0 + 1;
    if (w >= 8 && h >= 8 && w / h > 0.75 && w / h < 1.33) return { x: x0, y: r0, w, h };
  }
  return null;
}

export async function readEchoShot(img: CardImage, data: GameData, ocr: Ocr, icons: IconSource): Promise<EchoShot> {
  const warnings: string[] = [];
  const screen = Math.abs(img.width / img.height - 16 / 9) < 0.04 && img.width >= 1280;
  const panel: Rect = screen
    ? { x: PANEL.x * img.width, y: PANEL.y * img.height, w: PANEL.w * img.width, h: PANEL.h * img.height }
    : { x: 0, y: 0, w: img.width, h: img.height };
  const outW = 1000, outH = Math.round((1000 * panel.h) / panel.w);
  const lines = (await ocr(forOcr(await img.crop(toCard(img, panel), outW, outH), 0.5), 'block')).split('\n').map((l) => l.trim()).filter(Boolean);

  const costAt = lines.findIndex((l) => /C[O0]ST\s*[134]\b/i.test(l));
  if (costAt < 1) return { piece: null, level: null, warnings: ['not-an-echo'] };
  const cost = Number(lines[costAt].match(/C[O0]ST\s*([134])/i)![1]) as 1 | 3 | 4;
  const head = lines.slice(0, costAt).join(' ');
  const lv = head.match(/\+\s*(\d{1,2})/);
  const level = lv ? Number(lv[1]) : null;
  const nameText = head.replace(/\+\s*\d.*$/, '').replace(/[^A-Za-z:' -]/g, ' ').replace(/\s+/g, ' ').trim();
  const hit = best(nameText, data.echoes.filter((e) => e.cost === cost && e.sets.length), (e) => e.name);
  const echo = hit && hit.score >= 0.6 ? hit.item : null;
  if (!echo) return { piece: null, level, warnings: [`Couldn't recognise the echo ("${nameText}").`] };
  if (level !== 25) warnings.push(`${echo.name} is +${level ?? '?'}, not +25: its main stat counts at +25.`);

  // stat rows: main, the cost's fixed stat, then the substats; the panel ends at "Echo Skill"
  const stats: StatValue[] = [];
  for (const l of lines.slice(costAt + 1)) {
    if (/echo\s*skill/i.test(l)) break;
    const s = statLine(l);
    if (s) stats.push(s);
  }
  const mains = data.echoStats.main[String(cost) as '1' | '3' | '4'];
  const main = stats[0] && mains.find((m) => m.stat === stats[0].stat);
  if (!main) return { piece: null, level, warnings: [`${echo.name}: couldn't read the main stat.`] };
  const subs: StatValue[] = [];
  for (const s of stats.slice(2).map((x) => snapRoll(x, data))) if (!subs.some((x) => x.stat === s.stat)) subs.push(s);
  if (subs.length < 5 && level === 25) warnings.push(`${echo.name}: read ${subs.length} of 5 substats, please check the missing ones.`);

  // set: the icon after "+25", compared with the echo's sets (as the card reader does)
  let setId = echo.sets[0];
  if (echo.sets.length > 1) {
    const native = await img.crop(toCard(img, panel), Math.round(panel.w), Math.round(panel.h));
    const box = findSetIcon(native);
    const bg: [number, number, number] = [255, 255, 255];
    let top = { id: setId, d: Infinity };
    if (box) {
      const full = await img.crop(toCard(img, { x: panel.x + box.x, y: panel.y + box.y, w: box.w, h: box.h }), 32, 32);
      const ring = center(full, 0.6);
      for (const id of echo.sets) {
        const ref = await icons(`sonata:${id}`, 32, bg);
        if (!ref) continue;
        const d = iconDistance(ring, center(ref, 0.6)) + iconDistance(full, ref);
        if (d < top.d) top = { id, d };
      }
    }
    setId = top.id;
    if (!Number.isFinite(top.d)) warnings.push(`${echo.name} has several sets; couldn't see which, picked ${data.sonatas.find((s) => s.id === setId)?.name}.`);
  }

  return { piece: { echoId: echo.id, setId, main, subs: subs.slice(0, 5) }, level, warnings };
}
