# Tight Squeeze

A family sliding-block puzzle for phones. Slide the pieces out of the way and get the star piece out through the gap.
Original game: its own name, artwork and 160 generated, solver-checked puzzles (40 levels + 120 daily puzzles).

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
| `src/game/levels.json` | The puzzles. `campaign` = 40 levels in play order, `daily` = pool for the daily puzzle |
| `src/game/levels.js` | Difficulty labels (Easy up to 7 moves, Medium 13, Hard 21, Very hard beyond) and the daily picker |
| `src/game/scoring.js` | Stars, coins, crowns, streaks, hint cost, how many levels stay unlocked |
| `src/game/themes.jsx` | The five themes, all piece artwork (built from stacked 3D parts), shop items |
| `src/components/Surface.jsx` | The textured playing surfaces: water, asphalt, tracks, deck plates, dirt |
| `src/game/store.js` | Player profiles and saving |
| `src/components/Backdrop.jsx` | The animated scenery behind the board for each theme |
| `src/components/Board.jsx` | The tilted 3D board and touch dragging |
| `src/screens/` | Home, Levels, Game, Shop, Family, Settings, player picker |

## Making more levels

```
gcc -O3 -o gen scripts/gen.c
./gen 1 60 > pool.txt                      # 60 seconds of random puzzle generation (seed 1)
node scripts/generate-levels.mjs pool.txt  # picks a difficulty ramp, re-solves each one, writes levels.json
```

## Scoring rules (all in `scoring.js`)

- One slide of one piece = one move, however far it goes.
- 3 stars: within 20% of the fewest possible moves. 2 stars: within 75%. 1 star: solved.
- Crown: solved in the fewest moves possible.
- Coins: 10 per new star, 20 per crown, 30 for the daily puzzle plus 5 per streak day (up to 50). A hint costs 15.
