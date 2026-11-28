/**
 * Rewrites every Resonator's skills.ts `data: {…}` blocks from the game data, keeping everything else on the lines.
 * Runs after `npm run data:build` (and `npm run data`). Lines whose row the data lost are left as they are; the tests
 * name them ("every skill line … is one of that Resonator's damage rows").
 */
import fs from 'node:fs';
import path from 'node:path';
import data from '../src/data/current';
import { RESONATORS } from '../src/engine/resonators';
import { folderName } from './newResonator';
import { refreshSkillData } from './resonatorSkills';

let changed = 0;
for (const r of RESONATORS) {
  const file = path.join(import.meta.dirname, '../src/engine/resonators', folderName(r.name), 'skills.ts');
  const c = data.characters.find((x) => x.name === r.name);
  if (!c || !fs.existsSync(file)) continue;
  const before = fs.readFileSync(file, 'utf8');
  const after = refreshSkillData(c, before);
  if (after !== before) { fs.writeFileSync(file, after); changed++; console.log(`skills.ts data refreshed: ${r.name}`); }
}
console.log(`${changed} skills.ts file${changed === 1 ? '' : 's'} changed`);
