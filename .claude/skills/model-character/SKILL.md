---
name: model-character
description: Model a Resonator completely from the game data — damage rows, kit buffs (inherents, forte, sequences), what they give teammates, their rotation state machine, Concerto/Energy, Negative Status — so they work in the calculator, rotations and optimizer. Use when the owner says "model <name>", "add <name>", or a Resonator shows up with no kit. Timings are a separate skill (model-character-timings).
---

# Model a Resonator

Input: a Resonator name. Output: that Resonator is fully usable: damage, Buffs tab, Team tab, rotation buttons,
Concerto/Energy, optimizer triggers, with tests. Everything comes from the game text and numbers. Never from
memory, wikis or "what the character usually does". Action times are not part of this skill.

## 0. See where they stand

```bash
npm run kit                 # coverage table: kit / team / machine / status rows / timings / verified
npm run kit -- "<Name>"     # every skill text, row, hit term (element, type, Concerto, Energy), sequence, node
```

Save the dump to `$CLAUDE_JOB_DIR/tmp` (or a scratch file) and work from it. Read **all** of it before writing
code: skill descriptions, every row label, all 6 sequences, both inherents (tree 4, 5), Forte, Intro, Outro.

## 1. Check the data first

The snapshot is generated, never edited by hand (`scripts/data/build.ts` makes it). In the dump, look for:
- `UNMATCHED damage id` on a hit term: no Concerto/Energy for it. Fix the matching in `build.ts`, run
  `npm run data:build`, and check with `git diff --stat src/data` that only what you meant to change changed.
- Wrong element / dmgType / scaling on a term (e.g. a Forte hit that the text calls Resonance Liberation DMG,
  or an HP-scaling hit that reads ATK): fix in `build.ts` the same way.
- Rows the kit text mentions that have no row: the build adds the ones written as "… DMG equal to X% of ATK/HP/DEF"
  (`fromText`, with `seq` for a sequence's hit). The build prints them; anything phrased differently (fixed
  numbers, "DMG Multiplier increased to …") goes in NOT_MODELLED, or extend `textHits.ts` if the phrasing repeats.

## 2. Write the inventory (before code)

Go sentence by sentence through every skill, inherent and sequence and sort each effect into one bucket. Keep
this list; it becomes the test plan and the NOT_MODELLED entries.

**No free text for terms.** Everything that names something is a constant: stats `Stat.CritDmg`, formula zones
`Mod.Amplify` / `Mod.MultBonus` / `Mod.ResShred`, `SkillKind`, `Element`, `DmgType`, `NegativeStatus`, `Group`,
`Action` (src/engine/enums.ts); the Resonator's own rows, sequences, inherents, skill names and Resonance Modes
(`Skill.X` damage lines in skills.ts; `Sequence.S2`, `Inherent.X`, `Forte.X`, `ResonanceMode.X` in enums.ts; both
generated from the data); conditions `toggle('…')` / `stacks('…', max)` (resonators/define.ts).
Only `text`, condition labels and `label` (what the screen shows) and `id` (the permanent key saved builds store
toggles under: never rename one) are strings. A sub-term the data doesn't name ("Forte · Void Particle") is added to
the matching group in enums.ts by hand.

| What the text says | Where it goes |
| --- | --- |
| stat or DMG Bonus up (ATK%, Crit, Element DMG, Basic DMG…) for all their hits | buffs.ts effect, `mods: [{ key: Stat.X, value }]` |
| a buff for one or a few skill lines ("X multiplier +Y%", "X Crit. DMG +Y%") | that line's `upgrades` in skills.ts (`upgrade({...})` const when several lines share it) |
| a sequence / inherent / situation changes a line's resources, Concerto, Energy or stacks | that line's `changes` (`seq` and/or `when: When.X`, `source`); the machine reads them via `atSequence` / `gainOf(line, R, when)` / `mk(..., when)` |
| "DMG Amplified" / "takes X% more DMG" / "DMG Deepen" | `Mod.Amplify` |
| "multiplier increased by X%" | `Mod.MultBonus`, as an upgrade on the lines it names |
| "ignores X% DEF" / "RES reduced" / "ignores X% RES" | `Stat.DefIgnore` / `Mod.ResShred` |
| buff only for some hits | `appliesTo`: `rows: [Skill.X, …]` (exact lines), `skillKinds`, `dmgTypes`, `element` |
| conditional ("After casting…", "When X is inflicted…") | `condition: toggle('…')`; label in the game's words so `timing.ts` and `mechanics.ts` can read it |
| per stack | `condition: stacks('…', max)` + `byStacks` if not linear; shared counter = `{ key: '<id>' }` |
| raises a limit (S2 "stack limit +3") | `raisesMax` |
| scales off another stat ("0.5% Crit per 1% ER over 100%") | `fromStat` |
| Resonance Mode / stance picker | `mode(...)` helper (see `HSIN_FLARE`) |
| buffs the team / next Resonator / Outro | team.ts, or `team: true` on a buffs.ts sequence effect |
| buff only for one teammate | `onlyFor` |
| a move changes what a button does, resources, stances | rotation machine (step 5) |
| a move inflicts N stacks of a Negative Status | the line's `inflicts` (skills.ts; `mode`; a sequence's extra stacks are a `changes` entry) |
| "X DMG is Amplified" for a Negative Status | effect with `appliesTo: { statuses: [...] }` (counts only on that status's hits) |
| a hit stated only in the text ("dealing … equal to X% of ATK") | nothing: `scripts/data/textHits.ts` adds it as a row at `npm run data:build`; check it in the build output |
| something the engine can't express | `NOT_MODELLED` / `TEAM_NOT_MODELLED`, in plain words |

Rules:
- `seq` = the sequence that unlocks it (0 = base kit); `maxSeq` when a later sequence replaces it.
- Ids: `c.<short>.<what>`; team kit ids are short (`outro`, `s2`): they get a slot prefix when collected.
- `source`: "Inherent · <name>", "Forte · <name>", "S3 · <name>", "Outro · <name>": the exact in-game names.
- Numbers come from the text at max level. When a value is only in a skill row (e.g. "Outro ATK Bonus"), read
  that row. Anything you had to estimate gets "(estimate: <why>)" in its `text` so it shows on screen.
- Defaults: a buff the Resonator gets in its normal rotation defaults on; a buff that needs a teammate or an
  unusual setup defaults off.
- Element / Negative Status mechanics the kit inflicts must read right in `guessMechanics` (the dump prints it).
  If the guess is wrong, fix the regex in `src/engine/effects/mechanics.ts`, not the kit.

## 3. Write the kit

Everything goes in the Resonator's folder, `src/engine/resonators/<name>/`. `npm run new-resonator -- "<Name>"`
creates it (enums.ts and skills.ts generated from the game data, the card, an empty buffs.ts) and lists it in `resonators/index.ts`.
`resonators/_template/` is the worked example of every file; its comments say what each field is.
- `enums.ts`: check the generated names; add the kit's own sub-terms (a Forte effect, a Resonance Mode via
  `modes(...)`) to the matching group.
- `buffs.ts`: general buffs (all their hits, or the team), in the order of the inventory; one field group per line
  (`seq, id, group, source` / `text` / `condition` / `mods` / `appliesTo`).
- `upgrades` on skills.ts lines: buffs for those lines alone; the Skills tab shows each line's multiplier with them.
- `team.ts` (copy the template's): what they give the on-field Resonator; wire `team` on the card.
- `skills.ts`: generated; add per line what the text gives (`gains` / `spends`, `concerto`, `inflicts`, `icon`) and
  `changes` (with source) for what a sequence, inherent or situation adds. Situations are `When` in enums.ts. No
  numbers in the machine: it only says which situation it's in.
- `resources.ts` (copy the template's): their resources.
- `index.ts` (the card): `verified: false`, `notModelled` / `teamNotModelled` lines.
- `machine.ts`: step 5. Times: skill `model-character-timings`, only once there's a recording.
Copy the shape of a close existing Resonator (supports: shorekeeper, lily; Negative Status: cartethyia, chisa;
stances: hiyuki, galbrena; Resonance Modes: hsin, denia).

## 4. Concerto, Energy and the kit's own gauges

Each hit's gain on the Resonator's own gauge (Frostheart, Ring of Chainsaw, …) is in the data: `HitTerm.special`
(damage.json SpecialEnergy1..5; the dump prints them per term). Find which slot is which gauge by matching the kit
text, and give that resource `dataSlot` in resources.ts. Only gains the text gives per cast ("restores 200 Dedication",
"+40 Ring of Chainsaw") or that the data lacks (Cartethyia's Conviction) are typed in, on the line (`gains`), with a
comment saying where the number came from.


The sim takes Concerto/Energy per hit from the data, "X Concerto Regen" rows and "Resonance Cost". After the
machine is in, run a full rotation (step 6) and check the Resonator reaches 100 Concerto and enough Energy
for their Liberation in a normal rotation. A gap usually means a row the text gives Concerto to (Forte
specials, Intro), which goes in the move's `concerto` with a comment quoting the text.

## 5. The rotation machine

Use the `add-rotation-machine` skill. Hand-make a machine when the text has any of: stances/forms,
resources that unlock moves, chains ("chains into Stage 3"), moves that only work after another, enhanced
Heavy/Skill, air moves. The `genericMachine` is only right for a plain 5-button kit. Every damage row in the
dump must be reachable from some button sequence, or be listed in "Every move" on purpose (dodge counters,
rarely-used variants).

## 6. Test

Add to `src/engine/__tests__/kits.test.ts` (kit) and `rotation.test.ts` (machine):
- each effect: the zone it touches changes by the text's number on the hits it should, and not on others
  (pattern: Hsin / Ciaccona tests: `hit(build, row).zones.<zone>`);
- each mode / stack / raisesMax / sequence that changes something;
- the machine through a realistic rotation: rows, resources, warnings at each point;
- a full-rotation Concerto / Energy check.
The existing tests also check: every skill line and every kit row is one of the Resonator's damage rows, every line's `data` matches the game data, team kits name real Resonators, the
default build gives finite damage.

```bash
npx vitest run src/engine && npx tsc -b --noEmit && npm run lint   # lint: no new warnings (11 pre-existing)
npm run kit -- "<Name>"                                          # no "NO ROW MATCH", coverage filled in
```

## 7. Look at it (Playwright)

Validate in the browser with the Playwright MCP tools (`browser_navigate`, `browser_snapshot`,
`browser_take_screenshot`) if they are loaded; otherwise the script in the `check-ui` skill. Check the
Resonator's build screen (Buffs tab lists every effect with the right toggles, Skills tab rows), a team with
them (Team tab, their buffs reaching the on-field Resonator), and the rotation screen (buttons do what the
text says, gauges, Concerto reaches 100, no unexpected warnings). Fix and recheck until it reads right.

## 8. Report and grow this skill

Tell the owner: what's modelled, the NOT_MODELLED list, anything estimated, and what to check in game to take
them off `UNVERIFIED` (a few in-game damage numbers or the Concerto at a point of the rotation).

If the kit needed something the engine can't do, add it to Gaps below (and fix it if it's small and general).

## Gaps the engine has (update as they're fixed)

- Negative Status damage is simulated in rotations only (`rotation/status.ts`, numbers from the game's buff data,
  `engine/damage/negativeStatus.ts`). Havoc Bane's DEF −2%/stack is a Chisa kit stack effect (`c.chisa.bane`; other appliers should share its key). Not yet: stack-limit raises other than Suisui's
  Landscape, moves that fill stacks to the limit or trigger a status hit directly (Hsin, Cartethyia S2), the
  base factor is unconfirmed (`NEGATIVE_STATUS_FACTOR`).
- Tune (rotation/tune.ts): a line's `shifts` (Shifting it inflicts, by mode), the card's `tune` (`rupture.line` response,
  `strain` responder), `strainResponse(...)` in buffs.ts, Tune Break Boost as `Stat.TuneBreakBoost`. Not yet: Tune Break
  DMG itself (not in the data), Off-Tune Level / Mistune (the rotation places the Tune Break button), per-skill Shifting
  cooldowns ("once every 3s").
- Fixed-number hits ("61,803 Havoc DMG") and multiplier formulas in text ("42% × stacks × …"): no row type yet.
- Healing and shields: not computed.
- Echo-type conversion ("counts as Echo Skill DMG"): not modelled per move.
- Unison (switch without full Concerto) is in the simulator: set `res.unison`; the incoming Intro gets `UNISON_RESPONSE`.
  Its 5 s isn't timed (kept until the switch).
- Rows the game stores only with a resource spent (Denia's Banish Stage 2, one entry per Dark Core): `STAND_IN` in
  `scripts/data/build.ts` takes type / Concerto / Energy from one of those entries.
- Timed states inside a machine (Cartethyia's 12s Manifest, Chisa's Chainsaw Fever) aren't timed; the machine assumes
  the player stays inside them.
- Moves without a damage row of their own: give the move `named: "<skill name>"` so its "<name> Concerto Regen" /
  "<name> Resonance Cost" rows apply (A Knight's Heartfelt Prayers). Air moves: the shared `JUMP` button.
