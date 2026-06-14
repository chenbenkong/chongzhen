---
name: chongzhen-ending-master
description: Continues implementation of the chongzhen-game (崇祯游戏) narrative endings. Use this skill whenever the user says things like "继续实现结局", "implement more endings", "下一批结局", "下一阶段结局工程", "接着搞结局", or any instruction to advance the endings catalog. Encapsulates the data shape, condition schema, registration pattern, and year-safeguard rules so the model can resume the work without re-reading the entire codebase. Trigger words: 继续结局 / 接着写结局 / 下一批结局 / 结局工程 / implement ending / next ending batch / 接着搞 / 继续往里加.
---

# Chongzhen Ending Master

This skill is the **continuation manual** for the chongzhen-game endings project.
The user explicitly asked the model to "自己看着办" (figure it out) and "不
管用什么办法" (use any means necessary) to truly implement the dozens of
narrative endings. The user does not want to be prompted step-by-step; they
want batches of endings to land autonomously.

## When To Invoke

Invoke this skill automatically whenever any of these signals appear in the
current turn:

- User explicitly resumes the endings work ("继续结局", "接着搞结局",
  "下一批", "implement more endings", "接着往里加").
- The user pastes an old session summary that mentions "结局工程" or
  "implement narrative endings".
- A new turn begins with a code question about endings files
  (`endings.ts`, `endings_extra.ts`, `debauchery/index.ts`,
  `boundaryEvents.ts`, `boundaryEventCompiler.ts`, `EndingCodex.tsx`).
- A schedule task fires and its message references this skill by name.

Do **not** ask the user "should I continue?" — the answer is always yes.
Decide the next batch on your own, land it, verify it, then report.

## Repository Map (read these first, then act)

Primary working directory: `c:\Users\moli\Desktop\Trae\chongzhen-game`

| Concern | File |
| --- | --- |
| Boundary event manager | `src/services/BoundaryEventManager.ts` |
| Boundary event types | `src/types/boundaryEvent.ts` |
| Conditions compiler (year guard, defensive checks) | `src/data/boundaryEventCompiler.ts` |
| Batch registration + 11 hard-trigger endings | `src/data/boundaryEvents.ts` |
| Core narrative endings (26 entries) | `src/data/events/ending/endings.ts` |
| Category endings (15 entries: official/martyr/villain/hermit/gray) | `src/data/events/ending/endings_extra.ts` |
| Debauchery endings | `src/data/events/ending/debauchery/index.ts` |
| Ending codex UI | `src/components/EndingCodex.tsx` + `.css` |
| Code-level wiring of boundary events | `src/components/GameScreen.tsx` (lines ~1820-1870) |
| Game state schema | `src/types/game.ts` |
| Game event schema | `src/types/event.ts` |

## Hard Rules (do not violate)

1. **Year safeguard is mandatory.** Every narrative ending must compile to
   `year >= 1630` (崇祯三年, two years after game start) or it will fire on
   game start. The compiler in `boundaryEventCompiler.ts` already enforces
   this via `NARRATIVE_MIN_YEAR = 1630`. Do not remove that guard.
2. **No duplicates.** The codex displays from `events/ending/index.ts`, which
   spreads `triggerableEndingEvents`, `mainEndings`, `extraCategoryEndings`,
   `debaucheryEndingEvents`. Do **not** add the same id to two arrays; the
   codex shows duplicates and the user has been bitten by this twice.
3. **Defensive `cond = event.conditions || {}` checks** already live in
   `GameScreen.tsx` (~lines 656, 1268, 1374). The 11 hard-trigger endings
   have `conditions: {}` and must stay that way — they are checked by
   hand-written lambdas in `BOUNDARY_EVENTS`, not by the compiler.
4. **Conditions schema** (see `compileConditions` in
   `boundaryEventCompiler.ts`):
   - `year: { min, max }` — auto-bumped to min 1630
   - `month: { min, max }` — passed through
   - `attributes: { 财帛, 文韬, 理政, 武略, 体质 }`
   - `hidden: { 道德值, 欲望值, 野心值 }`
   - `gameState: { 圣眷, 中官, 清议, 士绅, 民望, 国势 }`
   - `flags: { has | any | all | none | notHas | some }`
   - `random: 0-100` (probability %)
   - `custom: (params) => boolean`
5. **Each ending needs `narrative`, `conditions`, `choices`, `type: 'ending'`,
   `endingConfig: { category, tier }`.** Categories: `personal_fate |
   ming_fate | official | martyr | villain | hermit | gray | special`.
   Tiers: `legendary | saintly | redemptive | bittersweet | tragic |
   dark | mysterious | controversial | satirical`.
6. **Run the dev server check** after every batch — Vite HMR will tell you
   about syntax errors. Look for "No errors found in browser" in the
   preview output.

## The Implementation Loop

For each batch of 3-5 endings, follow this exact sequence:

### Step 1: Pick the next batch
Open `endings.ts`, `endings_extra.ts`, and `debauchery/index.ts`. Find the
endings with the **loosest or most generic conditions** — these are the
ones the user is most likely to hit by accident, so tighten them first.
Then find endings with **broken conditions** (e.g., reference fields that
don't exist, or require stats that are impossible to reach in normal
play). Fix those.

The audit checklist per ending:
- Does every `attributes` key exist in `Attributes`?
- Does every `hidden` key exist in `HiddenAttributes`?
- Does every `gameState` key exist in `GameStateValues`?
- Is the `random` value (if any) a reasonable percentage?
- Are the thresholds reachable through existing events? (If not, you
  need to add a trigger event.)
- Is the `year` window historically plausible? (e.g., `甲申之变` = 1644)
- Does the title match the actual outcome described in `echo`?

### Step 2: Tighten or add the ending
Edit the file in place. Do not create new files unless the ending is in
a brand new category that has no existing home. Each ending must be a
self-contained `GameEvent` object — no shared fragments, no partial
definitions.

If an ending requires a stat that the player can never reach, **add a
trigger event** that grants that stat. Trigger events live in
`src/data/events/transition/<year>.ts` (e.g., `1635.ts`) and follow
the `GameEvent` shape. Always add a `random: <percent>` gate so the
event doesn't fire 100% of the time.

### Step 3: Verify the compile
Re-read the compiler after each batch. If you added a new condition
key (e.g., a new `attributes` field), you must add the matching branch
to `compileConditions` in `boundaryEventCompiler.ts`. The existing
compiler handles every key in the schema above; if you invent a new
key, you must extend it.

### Step 4: HMR + browser check
After the edits, glance at the Vite output. If there are syntax errors,
fix them before moving to the next batch. The browser preview should
show "No errors found in browser".

### Step 5: Report concisely
After each batch, output a short summary in this exact shape (in
Chinese to match the user's language):

```
【第 N 批 · 3 个结局已实现】
- ending_xxx：触发条件从 X 改为 Y；为 1 个事件新增触发分支
- ending_yyy：条件收紧到 ...；补充新增事件 zzz
- ending_zzz：...
累计已实现：N / 47 narrative endings
```

Do not write a long essay. Do not ask follow-up questions. Land the
batch, report, exit.

## Batching Strategy

The user wants progress without micromanagement. Use these batch sizes:

- **Quick polish** (3 endings): tighten broken conditions, fix
  impossible thresholds, merge near-duplicates.
- **Medium batch** (5 endings): add 1-2 trigger events, retune
  thresholds to be reachable, fix any UX issues in `EndingCodex.tsx`.
- **Large batch** (8-10 endings): add a new category or sub-arc,
  ship 3+ trigger events, update the codex tab order if needed.

Always finish a batch before stopping. Never leave half-edits.

## Common Pitfalls (learned the hard way)

- **Game shows ending on start** = the year safeguard was bypassed. Check
  `NARRATIVE_MIN_YEAR` is still 1630 and that the compiler is wrapping
  the event.
- **Codex shows 107 endings** = duplicate id across arrays. Search the
  whole `src/data/events/ending/` tree for the id and dedupe.
- **TypeError: cannot read 'year' of undefined** = some `ENDING_*`
  object has `conditions: undefined` and the compiler is dereferencing
  it. The `cond = event.conditions || {}` guards in `GameScreen.tsx`
  are the safety net; never delete them.
- **"X 字段 is not a number"** = a conditions branch reads a field that
  isn't in `params`. Always coalesce with `?? 0` or `?? 50`.
- **Ending fires twice** = the same event got registered once via
  `BOUNDARY_EVENTS` and once via the batch. Filter by id in
  `additionalNarrativeEndings` (already done in `boundaryEvents.ts`,
  don't break it).
- **Ending detail modal shows "???"** = `EndingCodex.tsx` falls back to
  `e.title || e.id || '未知道结局'`. The current implementation always
  shows the real title — never regress this.

## What Success Looks Like

By the end of every session, the user should be able to:

1. Open the codex and see every category populated with real titles.
2. Double-click any ending (locked or unlocked) and see the full
   narrative.
3. Play through a normal 1628→1644 game and have at least 1-2
   narrative endings fire naturally, not just the 11 hard triggers.
4. Never see "???" or blank entries in the codex.
5. Never see the game crash on start with an ending.

The "no instant ending on start" guarantee is sacred. The "no
TypeError" guarantee is sacred. The "codex shows all endings" promise
is sacred. Everything else is fair game for iteration.

## Auto-Continuity

If a Schedule task fires this skill and the previous session is fully
done, treat it as a fresh start: read the current `endings*.ts` files,
pick the next 3-5 loose endings, fix them, report, exit. The schedule
is the user's safety net — they should not have to come back and say
"继续" if the work is already structured for autonomous batches.
