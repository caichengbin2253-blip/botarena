# BotArena — a replayable duel arena for autonomous bots

![make.fun](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b.svg)
![rank](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/caichengbin2253-blip/botarena/rank.svg)
![reward](https://make.fun/badge/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b/caichengbin2253-blip/botarena/reward.svg)

Entry for the [BotArena bounty on make.fun](https://make.fun/bounty/u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b).

A static browser app: two autonomous bots duel over delivery orders with hidden
bids. Everything is deterministic — the same seed and the same bots always
produce the identical duel log, identified by a short hash shown on screen.

## How to open

Open `game/index.html` in desktop Chrome. That's it: no server, no build step,
no network requests — `file://` works. Deep links are supported, e.g.
`game/index.html?screen=replay&seed=arena-1&botA=taktik&botB=sprint&rstep=12`.

## Rules

- A duel is exactly **30 delivery orders**, played twice: leg 2 repeats the
  same order sequence with the **seats swapped**.
- Each order needs **1–5 capacity units** and has a **price ceiling of 8–28
  points**. Serving an order costs **3 points per unit**.
- Each bot starts every leg with **24 capacity**. Both bots see the order size,
  the ceiling and their own remaining capacity — never the opponent's bid.
- Each bot submits one hidden **integer bid or passes**. A bid is valid when it
  is above cost, at or below the ceiling, and the bot has enough capacity.
- The **lowest valid bid wins**; ties go to the fixed seat priority (Seat 1).
  The winner spends the capacity and earns **bid − cost** points.
- Higher total profit over both legs wins the duel; equal totals draw.

## Screens

1. **Arena** — pick Bot A, Bot B and a seed; step order by order (play / pause /
   step forward / back / scrub) watching bids, winner, capacity left and the
   running score, with the full order log below.
2. **Replay** — rebuild a finished duel from its seed alone, step through it,
   and read why each order was won or lost. Seed and log hash are shown.
3. **Leaderboard** — round-robin of all bots (each pair duels with both seat
   orders), W/D/L, league points (3/1/0) and average score.
4. **Version comparison** — bot version X vs Y against the same 3 opponents on
   the same seeds, with the score difference and every order whose result
   changed.
5. **Developer** — bot interface documentation and JSON export/import of a
   complete duel log (import verifies the hash and rebuilds the duel from its
   seed to prove determinism).

## Built-in bots

| Bot | Strategy |
| --- | --- |
| **Sprint** | Bids cost+1 on everything it can serve — volume over margin. |
| **Marge** | Always bids the ceiling — maximum margin, wins uncontested orders. |
| **Taktik** | Adapts its margin to remaining capacity vs orders left; hoards capacity when scarce, spends it late. |
| **Zufall-fix** | Seeded pseudo-random margin — same seed, same bids. |

Bot *versions* (v1 as shipped, v2 bids 1 pt keener, v3 bids 2 pts greedier)
are parameter variants used by the version-comparison screen.

## Bot interface

A bot is a plain JavaScript function receiving only what it may see:

```js
// state = {
//   orderIndex: 0..29, ordersLeft: 30..1,
//   size: 1..5,            // capacity units needed
//   ceiling: 8..28,        // price ceiling in points
//   cost: 3 * size,        // your cost
//   capacity: 0..24,       // your remaining capacity
//   score: number,         // your profit so far this leg
//   leg: 1 | 2, seat: 0 | 1  // seat 0 wins ties
// }
// rng: () => [0,1) — seeded PRNG, identical for identical seeds.
// Return an integer bid (cost < bid <= ceiling, size <= capacity)
// or null to pass. Anything else is recorded as an invalid bid.
function myBot(state, rng) {
  if (state.size > state.capacity) return null;
  const bid = state.cost + (state.ordersLeft < 8 ? 1 : 3);
  return bid <= state.ceiling ? bid : null;
}
```

### Adding a bot

Add one entry to the `BOTS` registry in `game/index.html`:

```js
{ id: "mybot", name: "MyBot", blurb: "One-line strategy.",
  bid(state, rng) { /* return bid or null */ } }
```

It immediately appears in the arena, replay, leaderboard and version
comparison. Keep it deterministic: use the supplied `rng`, never
`Math.random()` or the clock, or replays will diverge.

## Determinism

Orders and bot randomness derive from the seed via a mulberry32 PRNG. The duel
log hash (12 hex chars) is computed over the full log; exporting a duel to
JSON and re-importing it re-verifies the hash and rebuilds the duel from the
seed to confirm an identical result.

## Repository layout

```
game/index.html     the whole app (HTML/CSS/JS, no dependencies)
screenshots/        01 live duel · 02 replay · 03 leaderboard · 04 version comparison
main.ts             Node 22 entry: copies game/ + screenshots/ and writes
                    dossier.json to $MAKEFUN_OUTPUT_DIR (default ./output)
README.md           this file
LICENSE             MIT
```

Run the grader entry locally with `node main.ts` (Node 22+).

## License

MIT — see `LICENSE`.
