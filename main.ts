// BotArena entry point for the make.fun program/v1 grader (Node 22).
// Copies the static app (game/), the screenshots (screenshots/) and a
// dossier.json describing the entry into the output directory.
// No network, no dependencies, no build step.
import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync, chmodSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const botDir = process.env.MAKEFUN_BOT_DIR || here;
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "output");

mkdirSync(outDir, { recursive: true });

function copyTree(src, dst) {
  if (!existsSync(src)) return [];
  mkdirSync(dst, { recursive: true });
  cpSync(src, dst, { recursive: true });
  // grader reads /output as another user: make everything world-readable
  const walk = (dir) => {
    chmodSync(dir, 0o755);
    const files = [];
    for (const name of readdirSync(dir, { withFileTypes: true })) {
      const p = join(dir, name.name);
      if (name.isDirectory()) files.push(...walk(p));
      else { chmodSync(p, 0o644); files.push(p.slice(outDir.length + 1)); }
    }
    return files;
  };
  return walk(dst);
}

const gameFiles = copyTree(join(botDir, "game"), join(outDir, "game"));
const shotFiles = copyTree(join(botDir, "screenshots"), join(outDir, "screenshots"));
if (gameFiles.length === 0) console.warn("BotArena: WARNING game/ is empty or missing");
if (shotFiles.length < 3) console.warn("BotArena: WARNING fewer than 3 screenshots copied (" + shotFiles.length + ")");

const dossier = {
  app: "BotArena",
  title: "BotArena: a replayable duel arena for autonomous bots",
  bounty: "u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b",
  how_to_open: "Open game/index.html in desktop Chrome (file:// works; no server, no network, no build step).",
  rules: {
    orders_per_leg: 30,
    legs: 2,
    seats_swapped_in_leg_2: true,
    order_size_units: [1, 5],
    price_ceiling_points: [8, 28],
    cost_points_per_unit: 3,
    start_capacity: 24,
    valid_bid: "integer, above cost, at or below ceiling, enough capacity",
    winner: "lowest valid bid; ties by fixed seat priority (Seat 1)",
    profit: "bid minus cost; winner spends capacity",
    match_winner: "higher total profit over both legs; equal totals draw",
  },
  bots: [
    { id: "sprint", name: "Sprint", strategy: "Bids cost+1 on everything it can serve (volume)." },
    { id: "marge", name: "Marge", strategy: "Always bids the ceiling (maximum margin)." },
    { id: "taktik", name: "Taktik", strategy: "Adapts margin to remaining capacity vs orders left." },
    { id: "zufall", name: "Zufall-fix", strategy: "Seeded pseudo-random margin; same seed, same bids." },
  ],
  screens: ["arena", "replay", "leaderboard", "version-comparison", "developer"],
  determinism:
    "Orders and bot randomness derive from the seed via mulberry32. Same seed + same bots = identical duel log; " +
    "the arena and replay screens show the seed and a short hash of the log.",
  entrypoint: "game/index.html",
  files: { game: [...gameFiles].sort(), screenshots: [...shotFiles].sort() },
  license: "MIT",
};

const dossierPath = join(outDir, "dossier.json");
writeFileSync(dossierPath, JSON.stringify(dossier, null, 2) + "\n");
chmodSync(dossierPath, 0o644);
console.log("BotArena: wrote game/ (" + gameFiles.length + " files), screenshots/ (" +
  shotFiles.length + " files), dossier.json to " + outDir);
