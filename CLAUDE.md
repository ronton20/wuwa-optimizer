# WuWa Build Optimizer

Fan-made Wuthering Waves build calculator and rotation simulator (React 19 + Vite + TypeScript, Tailwind v4,
Motion, Zustand, Vitest, oxlint). Live at https://ronton20.github.io/wuwa-optimizer/. Pushing to `main` runs the
tests and deploys to GitHub Pages (`.github/workflows/deploy.yml`). The owner pushes; commit only when asked.

## Commands

```bash
npm run dev          # http://localhost:5173/wuwa-optimizer/
npm test             # vitest (engine, state, ui, card import)
npx vitest run src/engine/__tests__/rotation.test.ts   # one file
npx tsc -b --noEmit  # typecheck
npm run lint         # oxlint: 10 warnings are pre-existing; don't add new ones
npm run data         # after a game patch: fetch the datamine into .cache/ (~130 MB) + rebuild the snapshot
npm run data:build   # rebuild src/data/wuwa-<version>.json from .cache/ only
npm run data:images  # mirror icons into public/img/ (gitignored; needed for icons locally)
npm run kit          # what's modelled for every Resonator; `npm run kit -- "Name"` dumps one kit from the data
npm run new-resonator -- "Name"   # start resonators/<name>/ (enums.ts from the game data, card, empty kit) and register it
```

## Rules that matter

- **WuwaBot cards show the player's UID.** They live in the gitignored `tests-support/cards/` and are never
  committed, attached to issues, or shown in public places. `tests-support/cards.expected.json` holds what each
  card should read as (no UID); the import tests skip themselves where the cards folder doesn't exist (CI).
- **Game data is generated, never hand-edited.** `src/data/wuwa-<version>.json` comes from
  `scripts/data/build.ts` (Arikatsu/WutheringWaves_Data in `.cache/wuwa-data`). Change the build script and
  rebuild. After a rebuild, check that only what you meant to change changed.
- **Every UI string goes in `src/strings/en.ts`.**
- **Reuse the UI components.** Anything that appears twice (a button, toggle, input, chip, badge, avatar, panel…) is a
  component in `src/ui/components/` (one per file, its own `.css` beside it if it needs CSS that isn't Tailwind),
  exported from `components/index.ts`. Use the existing one; change its look there, not at the call site.
- **Design:** game-like, modern, minimal. Usability beats copying the game's menus. The character view (lg+) is one
  fixed height for every tab: exactly the window, the whole (compact) footer showing, the page never scrolls; columns
  and lists scroll inside. Other pages are as tall as their content.
  Desktop sizes are drawn for 2560x1440 (the owner's screen, 1rem = 16px) and scale with the window (`index.css`:
  root font-size, 12px at 1080p): size things in rem (Tailwind's scale, or `[Nrem]`), never px, except borders / glows.
- **Validate in the browser, always.** Any change that reaches the UI (screens, numbers shown, rotations) is
  checked with Playwright (the Playwright MCP tools when loaded, else the `check-ui` script) before it's done.
- **Modelling a Resonator:** skill `model-character` (kit, team buffs, machine, tests from the game text);
  action times: skill `model-character-timings` (recordings in gitignored `tests-support/recordings/<Name>/`).
- **Numbers from text, not memory.** Kit, weapon, set and echo values come from the game data (`v(i)` reads the
  i-th number of a weapon rank's own text). Anything that isn't in the data gets labelled on screen as an
  estimate or a placeholder, and says where it came from.
- **One Resonator, one folder:** everything about a Resonator lives in `src/engine/resonators/<name>/`, laid out
  like `resonators/_template` (see Architecture). Values are edited there, nowhere else.
- Kits not yet checked against in-game numbers have `verified: false` on their card (`resonators/<name>/index.ts`)
  and show a note in the Buffs tab; mechanics not modelled at all are in the card's `notModelled`.

## Architecture

```
scripts/data/        fetch.ts, build.ts (datamine → snapshot), textHits.ts (hits only the kit text states),
                     kit.ts (`npm run kit`), images.ts, roster.ts, echoRolls.ts
src/data/            types.ts, wuwa-<version>.json, current.ts
src/engine/          damage engine, pure TypeScript (index.ts: the public API)
  types.ts           Build, Effect, Teammate, Enemy, RowId
  enums.ts           shared terms: Stat, Mod, SkillKind, Element, DmgType, NegativeStatus, Group, Attack, Action
  damage/            damage.ts computeDamage(build, data, { only, disable, level, echo, noBreakdown }),
                     stats.ts (stat sheet by source), enemy.ts (DEF / RES), negativeStatus.ts (level base × the
                     game's per-stack multiplier × DEF × RES × Amplify)
  effects/           index.ts (collect every buff a build has), weapons.ts (all 94), echoes.ts (sets + main echoes),
                     teammateGear.ts (teammates' weapons / main echoes / sets), mechanics.ts (which trigger each
                     buff needs; the optimizer turns off buffs nobody in the team can trigger)
  resonators/        one folder per modelled Resonator, all the same shape (copy _template/):
    <name>/enums.ts    their terms, from the game data: Value (detail lines), Sequence, Inherent, Forte…, modes
    <name>/skills.ts   every damage line: generated `data` (multiplier, element, Concerto, gauges, icon) + gains /
                       spends, concerto / energy, inflicts, seconds, icon, `changes` (from a sequence `seq` or a
                       situation `when: When.X`, with source) and `upgrades`; the Skills tab shows both
    <name>/resources.ts their resources: name, max, the data's gauge slot
    <name>/index.ts    the card: name, verified, signature weapon, skills, timings with no line, notModelled
    <name>/buffs.ts    general buffs (all their hits / the team; `team: true` also reaches teammates); a buff for
                       one line is an `upgrades` entry on that line in skills.ts
    <name>/team.ts     what they give the on-field Resonator (Outro, team inherents)
    <name>/machine.ts  rotation machine: behaviour only; numbers via atSequence / gainOf(line, R, when) / mk(…, when)
    index.ts           RESONATORS (the list) → KITS, TEAM_KITS, STATUS_ROWS, MACHINES, RECORDED_TIMES, UNVERIFIED…
    types.ts, define.ts Resonator / KitEffect / TeamEffect; toggle, stacks, modes, inflict, row helpers
  rotation/          machine.ts (machine building blocks: types, mk/ref, BASE_BUTTONS, JUMP, genericMachine),
                     machineFor.ts, sim.ts (rotation simulator), timing.ts (action times, timed buffs),
                     status.ts (Negative Statuses on the target: stacks, ticks, Glacio Bite, Snow Rust)
  optimizer/         optimizer.ts (weapon, sets, main stats scored by team rotation DPS) + its Web Worker, statWeights.ts
src/state/           buildStore.ts (Zustand, persisted: builds, bank, saved, teams, rotations), share.ts
                     merge.ts (sign-in merge of browser + cloud: per build / saved / team / rotation conflicts, split
                     diff); the dialog is ui/components/MergeDialog.tsx
src/cloud/           backend.ts (the login + cloud-save interface), supabase.ts (its one implementation; swap
                     providers here), sync.ts (sign-in merge + debounced save); supabase/schema.sql, keepalive workflow
                     Env (.env.local + GitHub repo variables): VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY, and
                     VITE_GOOGLE_CLIENT_ID (Google's own button + signInWithIdToken; unset = redirect via Supabase)
src/import/          readCard.ts: WuwaBot card → build (tesseract.js OCR + icon matching)
src/ui/              components/  reusable pieces, one per file (import from `components`):
                       controls/ Button, IconButton, CloseButton, BackButton, Toggle, Segmented, Chip, Tabs, Input,
                                 Select (plain), IconSelect (icons / search), Stepper, LevelSlider, Pips
                       layout/   Modal, Popover, SectionTitle (`page` = big heading), OrnamentRule, Collapsible
                       display/  CharacterAvatar, SonataIcon, StatIcon, CostBadge, Stars, Label, Bar, Meter,
                                 EchoScoreBadge, ElementGlyph, WeaponArt, RichText, AnimatedNumber, PlusMinus, StarField
                     screens/home/ (CharacterSelect, TeamsSection, TeamEditor, CharacterCard), screens/build/
                     (BuildScreen), screens/rotation/ (RotationScreen + Summary, Palette, Strip, StepDetail, Timeline,
                     TeamSetup, BuffsTab, CustomBuffs, EnemyTab, OptimizeTab; rotationUi.ts), tabs/<tab>/ (one folder per
                     build tab, split into its parts), builds/ (Builds menu, Share, shared-link banner), account/
                     (AccountMenu, MergeDialog), import/ (card import), hooks/ (useDamage, useDismiss), lib/ (theme,
                     format, enemy, effectText, rollQuality, skillLineNotes, skillTree)
```

### Effects (buffs)

`Effect` (`src/engine/types.ts`): `condition` (`toggle('…')` / `stacks('…', max)` from `resonators/define.ts`), `mode`
(one option of a kit's `modes(...)`, e.g. `ResonanceMode.Unison`), `mods` (`Stat.X` or `Mod.Amplify / MultBonus /
ResShred`; `fromStat`, `byStacks`), `appliesTo` (`rows: [Skill.X]`, `attacks: [Attack.DodgeCounter]`, skill kinds,
damage types, element, `statuses` for Negative Status DMG), `raisesMax`, team-only `onlyFor`. No free-text terms:
shared ones are in `src/engine/enums.ts`, a Resonator's own in their `enums.ts` (generated from the data by
`scripts/resonatorEnums.ts`). `id` is the permanent key saved builds store a toggle under: never rename one. Teammate effects get
a `t{n}.` prefix on their ids and keys. Linked teammates follow the owner's own build of that character
(`linkTeam` attaches it on read, `strip` removes it before storing).

### Rotations (`src/engine/rotation/`)

- **Buttons:** every character has Basic, Heavy, Skill, Liberation, Echo, plus kit specials (Hiyuki's Iai Stance, 0 s: Basic is then Iai; Rover: Electro's Hold Resonance Skill). Moves can carry their in-combat button icon (`Move.icon` → `hud:<id>:<A1…>`, mirrored by `data:images`) and `special` (the button glows when it's ready).
  A press becomes what that button does in the game *right now* (the Resonator's `machine.ts`; `machineFor(id,
  data, sequence, conditions)`). The UI shows the press; the math uses the real row. "Every move" lists every damage row
  with its type ("Resonance Liberation - …").
- **Hand-made machines:** Hiyuki, Suisui, Lucilla (checked against the owner's in-game rotation; the test
  "the in-game Suisui > Lucilla > Hiyuki rotation…" replays it), Chisa, Ciaccona, Cartethyia (the owner's ToA floor 1
  press list replays in "Chisa, Ciaccona and Cartethyia machines…"). From the kit text only: Qingxiao, Hsin (her machine
  follows her Resonance Mode: `machineFor` gets the build's `….mode` picks), Denia, Mornye (both teams of Qingxiao /
  Hsin), Suoming, Lily, Rover: Electro; Aemeath and Lynae (with Qingxiao / Denia / Mornye) replay Prydwen's rotations.
  Everyone else uses `genericMachine`.
- **Unison** (Suoming, Hsin in Unison mode): `res.unison` on the leaving Resonator makes the switch Outro + Intro
  without full Concerto, keeps their Concerto, and presses the incoming Intro with `UNISON_RESPONSE` (Manifold Unison,
  Suoming's Unison Intros). `Move.spendConcerto`: moves that cost Concerto (Rover: Electro's held Overshock, Seal Master).
- **Resources and skill lines:** a Resonator's resources (`resources.ts`: max, `dataSlot` when the data has each hit's
  gain, HitTerm.special / damage.json SpecialEnergy1..5) and what each damage line gives or costs (`skills.ts`:
  `gains` / `spends` on top of the data's `gauges`) are data; machines read them with `gainOf(Skill.X, Resource.Y)`,
  `spendOf`, `using(res)` (get / plus / set, clamped to the max), `gauge(...)` (define.ts). Numbers that change with a
  sequence or a situation are the line's `changes` (source + `seq` / `when: When.X`): machines fold sequences in with
  `atSequence(Skills, sequence)` and name the situation (`gainOf(line, R, when)`, `mk(…, when)`). Each line's `data` is generated
  (`npm run data:build` refreshes it with scripts/refreshSkills.ts; a test fails if it drifts).
- **Machines track:** forms/stances, resources (`res`), ground/air (`air`), chains (`next`), per-step choices
  (`choice` + `RotationStep.option`, e.g. Snowforged Blades used), sequence changes.
- **Simulator (`sim.ts`):** switching adds Outro + Intro only with full Concerto (or forced per step);
  Concerto/Energy from the data (`concerto`/`energy` per hit, "X Concerto Regen" rows, Resonance Cost) plus
  weapon passives that restore Concerto; off-field Resonators gain 50% of the on-field hits' base Energy × their own
  Energy Regen (`OFF_FIELD_ENERGY`, wiki; matches the owner's toa_3 clip in `energy.test.ts`); timed buffs (`timing.ts`): Outros, and toggles whose trigger is a plain
  action and whose own text (effect, sequence, weapon, sonata, echo) gives a duration; Negative Status triggers
  ("Inflicted X": from the infliction, duration from the sentence about inflicting it; "Target has X": while it's on
  the target, from `status.ts`), only when someone in the team inflicts X in a rotation (a line's `inflicts`, or
  `KIT_INFLICTS`: Chisa's Unseen Snare → Havoc Bane on any hit, once every 2s / 1s at S4); stack buffs: "X stacks on the
  target" = the status's stacks, and weapons / sets with `stackOn` (events, duration, cooldown via `v(i)` from the text;
  one gain per move). One buff per duration: a passive giving two buffs that last differently is two effects (Freeze
  Frame). Teammates' gear buffs (`teammateGear.ts`) are timed from their text's action ("Outro: …" = the incoming
  Resonator only) and the game text's duration; a status-triggered buff nobody in an all-modelled team inflicts is off;
  the same gear buff from two Resonators counts once (`oncePerGear`). A teammate's buff with `fromStat` (ER-scaled support buffs:
  Suisui, Lily, Mornye, Shorekeeper, Song of Feathered Trace) reads the giver's own stat sheet (`teammateEffects`;
  max when the teammate has no build). Everything else (kit stacks / forms: their machines; shields, HP, healing, Tune Strain, dodges) follows its
  Buffs-tab toggle and is listed as "Other buffs counted".
- **Swap cancel** (`RotationStep.cancel`): switching mid-animation; the move lands, takes no time; its cast Concerto
  ("Concerto Regen" rows) counts for the Outro, its hits' Concerto arrives after (Chisa's Eradication, checked).
- **Action times:** step's own time → the move's first skill line's `seconds` → the card's `timings` (move label, then
  kind) → the machine's `seconds` estimate →
  `DEFAULT_TIMES` (`actionTime` in `timing.ts`); the step panel says which one it used.
- **Tune (`tune.ts`, composed into `status.ts`):** a line's `shifts` (by Resonance Mode) inflict Tune Rupture / Strain -
  Shifting (25s, Lynae's text; the latest replaces the other). Every Resonator has a `Tune Break` button (0 damage: Tune
  Break DMG isn't in the data; 1s placeholder; Off-Tune Level isn't simulated, the rotation places it). A Tune Break turns
  Shifting into Interfered: Rupture (8s) fires each card's `tune.rupture` line once per 8s (Aemeath TR mode, Lynae, Mornye;
  counted for the responder, `DmgType` TuneRupture: no crit except Aemeath S6's fixed 80% / 275%); Strain (30s) stacks up
  to one per `tune.strain` responder (base 0 assumed) and `strainResponse` gives each responder 0.12% × Tune Break Boost ×
  stacks (`tuneBreakBoost` stat: base 10 = the data's WeaknessMastery; Lynae's Visual Impact +40, `Effect.timed` on
  `kit:Visual Impact`; Denia TS mode). Kit marks there too: Aemeath's Rupturous Trail + Seraphic Duet instances, Qingxiao's
  Mindlock / Gathered Mind, Mornye's Observation → Interfered Marker. Buffs time from them like Negative Statuses.
  Prydwen's rotations for both Tune teams replay in "Prydwen team rotations" (rotation.test.ts).
- **Negative Statuses (`status.ts`):** which rows inflict what is each skill line's `inflicts`; each status's per-stack
  multipliers, period, duration and limit come from its base buff in `buff.json` (`data.negativeStatus`). Hits
  count for whoever applied the status. Stack limit +3 (raises don't stack): Chisa's Outro (hits, 15s), Suisui's
  Landscape (per status inflicted, 15s), Cartethyia S2 (rest of the rotation); Rover: Aero's Outro isn't (no kit). Glacio Chafe → Glacio Bite with Hiyuki in the team.
- **Text hits:** "dealing X DMG equal to N% of ATK" hits with no Skill Detail row are added by the build
  (`fromText`, `seq`); the Skills tab marks them.
- **Measured (owner's ToA clips, 2026-11-27):** Hiyuki / Suisui move times on their skill lines (`seconds`), Lucilla's held
  Basic 3.2s, the Liberation clock stop (0.15s), `NEGATIVE_STATUS_FACTOR` = 1 (a Glacio Bite number matched).
- **Placeholders:** `DEFAULT_TIMES` for everything not recorded, Hiyuki's Jade Cleave / Petalfall Frostheart
  (75 each on the lines, +50 on entering Foreclaimed Self; per hit comes from the data, her Skills' cast-time gain doesn't), Jump = 0.3s. Cartethyia's
  Conviction gains (on her lines) are read off her Liberation ring in a recording (±3 per move). Concerto checked against the portrait glow: Suisui, Lucilla,
  Hiyuki within one move; Chisa 10 short at her switch (with her Ring of Chainsaw gap, owner to check).
  Chisa's chainsaw hits match the owner's on-screen numbers within ~1% (ToA floor 1: Lv 100 Crownless, Havoc RES
  10% assuming base 0, Convergence + Havoc Bane −6% DEF on).
  Replace from recordings (skills `game-recording`, `model-character-timings`).

## Status and what's next

Done: 21 kits modelled (17 marked UNVERIFIED), all weapon passives / sets / main echoes, team optimizer (rotation DPS),
teams with linked builds, rotation screen with DPS, Concerto/Energy, timed buffs, buff lanes, main echo damage,
Negative Status damage for all six statuses + Glacio Bite (game tables), 33 text-only hits for every Resonator, Tune Break (Shifting → Interfered, Rupture responses, Strain stacks, Tune Break Boost).

Waiting on the owner: an in-game Tune Break DMG number and a Tune Rupture response number (zones / crit), the base Tune
Strain - Interfered stack limit, Shifting durations other than Lynae's, Lynae's Overflow / Lumiflow gains, Frostheart per attack, a Negative Status damage number other than Glacio Bite, and recordings of
the Qingxiao (Denia, Mornye) and Hsin teams to replace the gauge estimates (the lines marked "estimate" in Denia's,
Mornye's, Hsin's and Qingxiao's skills.ts) and their default action times.

### Vision (2026-11-29)

The site is **team-first**. Teams are the main thing; a team's rotation is the only measure of DPS. Buffs, enemy and
optimizing belong to a team, not to a Resonator. Owner's annotated mock-ups: gitignored `tests-support/new_design/`.

- **Main page:** teams at the top, the focal point. A team with a rotation shows its DPS (several rotations: the
  chosen one) and an `Optimize Builds` button. Resonators below. The WuwaBot import box stays at the top.
- **Character view = build only:** Overview, Weapon, Echoes, Skills, Sequences. No Team / Buffs / Enemy / Optimize
  tabs, no "Import card" button, no right-hand damage panel (rotation DPS, strongest hit, per-hit list).
  "All Resonators" becomes "Home". The `+` in the Resonator sidebar also opens a popup: WuwaBot card / Manual.
- **Wider working area on PC;** use the space (e.g. echoes to the right of the stats in Overview, the main echo's
  stats beside the echo row in Echoes).
- **Overview:** the "hover any stat…" hint box is hidden by default, shown only when needed.
- **Echoes:** "Next roll worth" and the echo score measure team rotation DPS, not the strongest hit (switches with
  the optimizer, plan step 4). Sonata effects: one row of cards sharing the full width however many sets there are,
  each collapsed (icon, name, 2/2 or 5/5). Clicking one widens it, shrinks the others to icon + count, and opens its
  text in a panel below the row; animated fluidly (Motion layout). Click again to collapse. Drop the substat legend
  line ("worth it for …, faded = no damage gain").
- **Skills:** stat nodes / inherents: first click opens their details, second click turns them on / off. A skill
  line's value: click to toggle its breakdown (with sources).
- **Rotation screen:** a buffs panel on the right listing only what the rotation doesn't handle and what isn't
  always on from the builds (e.g. conditional sequence buffs), plus **custom buffs** (ToA floor buffs etc.): value,
  stat, trigger / condition in the same terms the rotation already times buffs with (e.g. "+30% Skill DMG for Ns
  after Liberation"), and target (one Resonator / the team). An Enemy button opens a panel (level, resistances).
- **Optimizer:** opened only from a team (main page or rotation screen, `Optimize Builds`). Scores by team rotation
  DPS only; ranks upgrades across the whole team by team-wide DPS gain. Echo optimizing works the same way.
- **Echo bank:** add echoes from an image / screen capture / manual input; saved echoes are what the optimizer picks from.
- **Google login** to save data across devices, free tier only. The site is static on GitHub Pages, so this needs a
  hosted backend: Supabase (`src/cloud/`), pinged twice a week by `.github/workflows/supabase-keepalive.yml`. Local storage stays the offline default.

The plan, in order:
1. Mostly done (2026-12-01): team-first main page (team DPS + `Optimize Builds`), build-only character view, `+`
   popup, sonata cards row, wider layout, Skills click behaviour + line damage breakdown, rotation screen Buffs
   panel (`TeamSetup.tsx`: per-member toggles minus what the rotation times, custom buffs) + Enemy / Optimize
   modals. Store: `Team.conditions` (per member, over the build's own), `Team.enemy` (persist v1 moved build
   enemies into teams), `Team.custom` (`customEffect`: a timed one is an "After <action>" toggle the sim times),
   `Team.rotation` (the chosen one).
   Tabs redone after the owner's mock-ups (2026-12-02, `tests-support/new_design/`): Weapon 1/3 + 2/3 image tiles;
   Overview stats | art + stat sources | stacked echo cards; Echoes like the in-game menu (equipped strip | your echoes
   (the echo bank, step 3) | art | selected echo, editable, set icons); Skills in-game tree with the
   details panel on the left and the Resonance Mode picker; Sequences ring + "what each sequence is worth" (team DPS
   at S0–S6, the owner decides whether to keep it).
2. Rotation accuracy: recorded timings, time the remaining toggle buffs (done 2026-12-02: Negative Status triggers,
   status stacks, weapon / set stacks; left: kit stacks and forms, in the machines), confirm the
   Negative Status base, Havoc Bane's DEF cut on hits; hand-made machines for the
   other 10 modelled kits (skill `model-character`).
3. Echo bank, first part done (2026-12-02): one inventory like the game. Builds' echoes are the equipped ones,
   `bank` the spare ones (`BankEcho`); `equip` moves an echo (from the bank, or swapped with another build's slot),
   what it replaces goes to the bank; `unequip`, `addToBank`, `editBankEcho`, `discardEcho`; undo covers the bank;
   in the snapshot / cloud merge. Echoes tab: the list is your echoes (bank + other builds'), "+" adds from the
   game's catalogue (or drag one onto a slot), the panel edits / equips / deletes. A WuwaBot card import still sets
   that build's echoes. Left: the cloud merge keeps both copies when one device equipped an echo another still has
   spare (bank items need a "moved/deleted" record); a "card echoes to the bank only" import. Done (2026-12-03): echoes from in-game screenshots
   (`import/readEchoShot.ts`: whole 16:9 screen or a cutout of the name + stats, OCR + the set icon; "+" → From screenshots,
   or paste on the Echoes tab; samples in gitignored `tests-support/imports/echoes/`), and every listed echo shows its
   score for the open Resonator (`echoScores(build, data, pieces)`).
4. Optimizer v2, per team. First part done (2026-12-02): `optimize(build, data, opts, value)` scores by
   `teamValue` (the team's rotation DPS, a member's gear swapped in, linked teammates follow it); staged search (main
   stats that add nothing are skipped, best 6 weapons × best 6 layouts, 8 finalists); one worker per member; the
   Optimize modal ranks each member's best 3 by team DPS. A build that runs out of Energy on a second pass of
   the rotation (where the current one doesn't) scores 0. Layouts (2026-12-02): main echo of any cost (slot 0),
   4-3-3-1-1 / 4-4-1-1-1 / 3-3-3-1-1, sets 5 / 3+2 / 2+2 (main echo a 1-piece), slots split between sets however
   the echoes allow (`piecesFor`); 2-pieces searched once per bonus (`sameTwoPiece`); other weapons at 5★ R1 /
   4★ R5 by default. Left: pick from the echo bank; echo values ("next roll worth", score) switch to rotation DPS.
5. Done (2026-11-29): Google login + cloud save (Supabase, one JSON row per user), tested on PC + mobile. Left: a
   "delete my account" button (privacy.html promises deletion on request; today it's by hand in the Supabase dashboard).
6. Substat playground: change substats, see team rotation DPS live.
