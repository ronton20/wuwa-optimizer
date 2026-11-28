---
name: add-rotation-machine
description: Model a Resonator's rotation state machine (what each button does in the game at each point, resources, stances, chains, sequences) in src/engine/resonators/<name>/machine.ts. Use when adding or fixing a character's rotation behaviour.
---

# Add or fix a character's rotation machine

Part of `model-character` (its step 5). Action times are not set here: see `model-character-timings`.

A machine turns button presses into the moves the game performs. Every character has the same buttons
(`basic`, `heavy`, `skill`, `liberation`, `echo`) plus kit specials (Hiyuki's `stance`, Rover: Electro's `hold`).
The machine lives in `src/engine/resonators/<name>/machine.ts`. Start from `resonators/_template/machine.ts` (its
comment explains the layout every machine follows), and read a close one: `hiyuki/machine.ts` (forms, resources),
`suoming/machine.ts` (Unison, holds, per-step picks), `roverElectro/machine.ts` (a special button, Concerto cost).
The building blocks (`mk`, `ref`, `BASE_BUTTONS`, `JUMP`, `genericMachine`, the types) are in
`src/engine/rotation/machine.ts`. No folder yet: `npm run new-resonator -- "NAME"`.

## 1. Read the kit, don't guess

```bash
npm run kit -- "NAME"   # every skill text, row label, hit term (with gauge[slot] values), sequence
```

Note, from the text: forms/stances and how they're entered and left; resources (gain per move, cost, max);
chains ("chains into Basic Stage 3" → `next: 2`, zero-based); what launches into the air and what lands;
Intro/Outro behaviour; which sequences change moves or resources (vs only stats, which the effects already
cover). Row labels must match the data exactly (some have typos, e.g. Suisui's "Zephyr StanceStage 2").

If the owner gave in-game numbers (resources at each point of their rotation), those win over the text; put
the checked values in a test.

## 2. Write the machine

- `R(s)` = resources with defaults; `at(patch, res)` = next state (moves land unless `air: true`).
- Resources go in `resources.ts` (label, max, `dataSlot` / `dataScale` when the data has each hit's gain). What a line
  gives or costs goes on the line in `skills.ts` (`gains: { Frostheart: 102 }`, `spends: { Dedication: 300 }`,
  `concerto`, `energy`), with a comment saying where the number came from ("estimate" if it is one; list estimates in
  the card's `notModelled`). The machine never types those numbers: `gainOf(Skill.X, Resource.Y)` (data gauge + gains),
  `spendOf`, `const { get, plus, set } = using(r)` (clamped to the max), `gauge(Resource.Y, get(Resource.Y))`. Numbers
  that depend on the situation (doubled after a Skill, an S3 bonus) are named constants at the top of machine.ts.
- Return `{ move, state }`. Build moves with `mk(c, SkillKind.X, [ref(Skill.X)], Action.Basic, [Action.Basic], extra)`:
  rows are the Resonator's skill lines (skills.ts), buttons / timings / events are `Action.X`, kit-only buttons
  `KitButton.X` (their enums.ts). A move takes its first line's icon and time and its lines' text Concerto / Energy.
  Resonance Mode: `modes[ResonanceMode.key]`.
- `extra`: `warn` (missing resource; the move still counts), `cast` (its skill's Concerto Regen / Resonance
  Cost rows apply), `concerto` (only for a move with no line; otherwise put it on the line), `choice` (a per-step pick;
  read it from `option`), `tags` (numbers buffs depend on, e.g. Suisui's Floral Epistle), `levels` (stacks
  this move sets for its own hits), `seconds` (when it isn't one ordinary action), `chafe` / `frostbind`.
- Multi-hit moves: several refs, `ref(Skill.X, { times: 3 })` for repeats, `{ bonus: { row: Value.X, times } }` for an
  extra multiplier row. Lists of stages are arrays of rows: `const stages = [Skill.Stage1, Skill.Stage2, …]`.
- Sequences: the factory gets `sequence`; e.g. Hiyuki S2 starts with 3 Snowforged Blade.
- `swappedOut`: what resets when the character leaves. `gauges`: resources shown on the buttons.
- Wire it on the card (`machine: <name>Machine` in `resonators/<name>/index.ts`). Rows that inflict a Negative
  Status say so on the line: `inflicts: { status: NegativeStatus.AeroErosion, stacks: 1, mode }`.
- Numbers never live in the machine. Start with `const Skill = atSequence(Skills, sequence)` (sequence `changes`
  folded in); for a situation (After Skill, Seal Master…) pass its `When.X` to `gainOf(line, R, when)`,
  `inflictsWhen(line, when)` or as `mk`'s last argument (its Concerto / Energy / Concerto cost). Resource max
  from a sequence: `maxFrom` in resources.ts + `resourcesAt(Resource, sequence)`.
- Unison (switching out triggers Outro + Intro without full Concerto): set `res.unison`; the incoming Intro is
  pressed with `option === UNISON_RESPONSE`. Moves that cost Concerto: `spendConcerto`.

## 3. Test

Add to `src/engine/__tests__/rotation.test.ts`: press each button through a realistic rotation and assert the
row, resources and warnings at every point the owner (or the text) gives. Include each sequence that changes
something. Then `npx vitest run src/engine/__tests__/rotation.test.ts` and `npx tsc -b --noEmit`.

## 4. Look at it

Open the team's rotation screen (skill `check-ui`): the button previews, gauges and warnings should read right.
