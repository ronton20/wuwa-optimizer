/**
 * Start a Resonator:  npm run new-resonator -- "Name"
 * Creates src/engine/resonators/<folder>/ with
 *   enums.ts  generated from the game data (detail lines, sequences, inherents, skill names; scripts/resonatorEnums.ts)
 *   skills.ts every damage line with its game-data numbers (scripts/resonatorSkills.ts)
 *   index.ts  the card (not verified, no status rows yet)
 *   buffs.ts  an empty list of general buffs (one line's upgrades go on the line in skills.ts)
 * and lists it in resonators/index.ts. It compiles and passes the tests as it is; fill it from
 * `npm run kit -- "Name"` (skill `model-character`), copying the shapes in resonators/_template (resources.ts,
 * team.ts, machine.ts; gains / inflicts / seconds / icon on the lines).
 */
import fs from 'node:fs';
import path from 'node:path';
import data from '../src/data/current';
import { enumsFile } from './resonatorEnums';
import { skillsFile } from './resonatorSkills';

/** "Rover: Electro" → "roverElectro", "Luuk Herssen" → "luukHerssen" */
export const folderName = (name: string) => {
  const words = name.split(/[^A-Za-z0-9]+/).filter(Boolean);
  return words.map((w, i) => (i ? w[0].toUpperCase() + w.slice(1) : w.toLowerCase())).join('');
};

const q = (s: string) => (s.includes("'") ? JSON.stringify(s) : `'${s}'`);

if (process.argv[1]?.endsWith('newResonator.ts')) {
  const name = process.argv.slice(2).join(' ').trim();
  if (!name) throw new Error('Usage: npm run new-resonator -- "Name"');
  const c = data.characters.find((x) => x.name === name);
  if (!c) throw new Error(`No Resonator called "${name}" in the game data`);
  const root = path.join(import.meta.dirname, '../src/engine/resonators');
  const folder = folderName(name);
  const dest = path.join(root, folder);
  if (fs.existsSync(dest)) throw new Error(`${dest} already exists`);
  fs.mkdirSync(dest);
  fs.writeFileSync(path.join(dest, 'enums.ts'), enumsFile(c));
  fs.writeFileSync(path.join(dest, 'skills.ts'), skillsFile(c));
  fs.writeFileSync(path.join(dest, 'buffs.ts'), `import type { KitEffect } from '../types';

/**
 * ${name}'s own general buffs: inherent skills, Forte and sequences that reach all their hits or the team (\`seq\` = the sequence that unlocks it, 0 = base kit;
 * \`maxSeq\` = a later sequence replaces it). \`team: true\`: it also reaches teammates when ${name} is in the team.
 * A buff for one skill line (its multiplier, its Crit. DMG) goes on that line: skills.ts \`upgrades\`.
 * Numbers come from the game text at max level. The fields are explained in resonators/_template/buffs.ts.
 */
export const buffs: KitEffect[] = [];
`);
  fs.writeFileSync(path.join(dest, 'index.ts'), `import type { Resonator } from '../types';
import { Skill } from './skills';
import { buffs } from './buffs';

/** ${name}: everything the calculator and the rotation simulator know about this Resonator. */
export const ${folder}: Resonator = {
  name: ${q(name)},
  verified: false, // checked against in-game numbers
  skills: Object.values(Skill), // every damage line: skills.ts
  buffs, // own general buffs (Buffs tab): buffs.ts; one line's upgrades are on the line
  // shown on screen: parts of the kit that aren't in the numbers
  notModelled: [],
};
`);
  // list it in RESONATORS (imports and the array stay alphabetical)
  const indexPath = path.join(root, 'index.ts');
  const raw = fs.readFileSync(indexPath, 'utf8');
  const crlf = raw.includes('\r\n');
  let index = raw.replace(/\r\n/g, '\n');
  const imports = [...index.matchAll(/^import \{ (\w+) \} from '\.\/(\w+)';$/gm)].map((m) => m[1]).concat(folder).sort();
  index = index.replace(/(^import \{ \w+ \} from '\.\/\w+';\n)+/m, imports.map((v) => `import { ${v} } from './${v}';\n`).join(''));
  index = index.replace(/export const RESONATORS: Resonator\[\] = \[\n[\s\S]*?\n\];/, () => {
    const lines: string[] = [];
    let line = ' ';
    for (const v of imports) {
      if ((line + ' ' + v + ',').length > 118) { lines.push(line); line = ' '; }
      line += ` ${v},`;
    }
    lines.push(line);
    return `export const RESONATORS: Resonator[] = [\n${lines.join('\n')}\n];`;
  });
  fs.writeFileSync(indexPath, crlf ? index.replace(/\n/g, '\r\n') : index);
  console.log(`Created src/engine/resonators/${folder}/ (enums.ts and skills.ts from the game data, index.ts, buffs.ts) and listed it in resonators/index.ts.`);
  console.log(`Next: npm run kit -- "${name}", then fill skills.ts (changes, upgrades), buffs.ts and the card, adding resources.ts, team.ts, machine.ts as resonators/_template shows.`);
}
