# Tight Squeeze

A family sliding-block puzzle for phones. Slide the pieces out of the way and get the star piece out through the gap.
Original game: its own name, artwork and 200 generated, solver-checked puzzles (80 levels + 120 daily puzzles).

## Run it

```
npm install
npm run dev        # play locally
npm run build      # production build into dist/
```

## Deploy (Vercel or Netlify)

Both work the same way: connect the GitHub repository once, and every push after that redeploys on its own.

1. Push this folder to a GitHub repository (GitHub Desktop: File > Add local repository > Publish).
2. **Vercel:** Add New > Project > import the repository > Deploy. It detects Vite by itself.
   **Netlify:** Add new site > Import an existing project > pick the repository > Deploy (`netlify.toml` has the settings).

To change the game later: replace or edit files in the folder, then Commit and Push in GitHub Desktop. The site updates in about a minute.

No environment variables and no backend. Progress is saved on each device (localStorage).
On a phone, open the site and use "Add to Home Screen" to get a full-screen app that also works offline.

## Where things live

| File | What it does |
| --- | --- |
| `src/game/engine.js` | Puzzle rules and the solver (used for hints and for checking levels) |
| `src/game/levels.json` | The puzzles. `campaign` = 80 levels in play order, `daily` = pool for the daily puzzle |
| `src/game/levels.js` | Difficulty labels (Easy up to 7 moves, Medium 13, Hard 21, Very hard beyond) and the daily picker |
| `src/game/scoring.js` | Stars, coins, crowns, streaks, hint cost, how many levels stay unlocked |
| `src/game/themes.jsx` | The five themes, all piece artwork (built from stacked 3D parts), shop items |
| `src/components/Surface.jsx` | The textured playing surfaces: water, asphalt, tracks, deck plates, dirt |
| `src/game/store.js` | Player profiles and saving |
| `src/components/Backdrop.jsx` | The animated scenery behind the board for each theme |
| `src/components/Board.jsx` | The tilted 3D board and touch dragging |
| `src/screens/` | Home, Levels, Game, Shop, Family, Settings, player picker |

## Levels

80 levels in four packs, plus a pool of 120 daily puzzles:

| Levels | Pack | Board | Pieces |
| --- | --- | --- | --- |
| 1-40 | Classic | 6x6 | straight |
| 41-52 | Bent pieces | 6x6 | straight, L and U shapes |
| 53-66 | Big boards | 7x7 | straight, L and U shapes |
| 67-80 | Giant boards | 8x8 | straight, L and U shapes |

Every piece, bent or straight, slides along one direction only. Bent pieces carry arrows showing which way.

## Making more levels

```
gcc -O3 -o gen scripts/gen.c
# ./gen <seed> <seconds> <boardSize> <minPieces> <maxPieces> <%3-long> <%small L> <%big L> <%U>

# classic 6x6 levels + daily pool
./gen 1 60 6 4 14 30 0 0 0 > pool.txt
node scripts/generate-levels.mjs pool.txt

# levels 41-80: put four pools in one folder, then pick from them
mkdir pools
./gen 11 25 6 7 12 18 14 10 0 > pools/a1.txt    # 6x6, L shapes only (the gentle introduction)
./gen 21 60 6 7 12 16 12 9 9 > pools/a2.txt     # 6x6, L and U
./gen 31 170 7 10 17 20 10 8 7 > pools/b.txt    # 7x7
./gen 41 300 8 13 21 22 10 8 7 > pools/c.txt    # 8x8 (good ones are rarer, so run it longer)
node scripts/build-expansion.mjs pools
```

Both scripts re-solve every puzzle they choose with the game's own solver before writing `src/game/levels.json`.
The expansion script also insists that bent pieces actually move in the best solution, and that a hint computes quickly.

## Scoring rules (all in `scoring.js`)

- One slide of one piece = one move, however far it goes.
- 3 stars: within 20% of the fewest possible moves. 2 stars: within 75%. 1 star: solved.
- Crown: solved in the fewest moves possible.
- Coins: 10 per new star, 20 per crown, 30 for the daily puzzle plus 5 per streak day (up to 50). A hint costs 15.
