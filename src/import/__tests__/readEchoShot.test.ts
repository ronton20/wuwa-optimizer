import { existsSync } from 'node:fs';
import { afterAll, describe, expect, it } from 'vitest';
import data from '../../data/current';
import { readEchoShot } from '../readEchoShot';
import { nodeCard, nodeIcons, nodeOcr } from '../../../tests-support/nodeCard';

// The owner's screenshots are kept out of the repo (full screens show the UID), so this runs only where they exist.
const DIR = 'tests-support/imports/echoes';
const have = existsSync(`${DIR}/screen-2k.png`);
const WOQS = 'Wishes of Quiet Snowfall';
const EXPECTED: Record<string, { name: string; set: string; main: string; subs: string[] }> = {
  'screen-2k': { name: 'Phantom: Iceglint Dancer', set: WOQS, main: 'atkPct 18', subs: ['hp 470', 'critDmg 21', 'dmgSkill 10.1', 'dmgLib 7.9', 'atkPct 10.1'] },
  'screen-1080p': { name: 'Shadow Stepper', set: WOQS, main: 'atkPct 18', subs: ['critDmg 15', 'critRate 7.5', 'atkPct 10.1', 'def 50', 'atk 50'] },
  'cutout-2k': { name: 'Reminiscence: Threnodian - Voidborne Construct', set: WOQS, main: 'critDmg 44', subs: ['critRate 8.7', 'energyRegen 9.2', 'dmgLib 9.4', 'dmgSkill 7.9', 'critDmg 15'] },
  'cutout-1080p': { name: 'Tremor Warrior', set: WOQS, main: 'atkPct 18', subs: ['energyRegen 11.6', 'critDmg 21', 'critRate 6.3', 'hp 390', 'dmgLib 7.9'] },
};

describe.skipIf(!have)('echo screenshot import', async () => {
  const { ocr, stop } = have ? await nodeOcr() : { ocr: null!, stop: async () => {} };
  afterAll(stop);
  for (const [file, want] of Object.entries(EXPECTED)) {
    it(`reads ${file}`, async () => {
      const r = await readEchoShot(await nodeCard(`${DIR}/${file}.png`), data, ocr, nodeIcons);
      expect(r.warnings).toEqual([]);
      expect(r.level).toBe(25);
      const p = r.piece!;
      expect(data.echoes.find((e) => e.id === p.echoId)!.name).toBe(want.name);
      expect(data.sonatas.find((s) => s.id === p.setId)!.name).toBe(want.set);
      expect(`${p.main.stat} ${p.main.value}`).toBe(want.main);
      expect(p.subs.map((s) => `${s.stat} ${s.value}`)).toEqual(want.subs);
    }, 60_000);
  }
});
