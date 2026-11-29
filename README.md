# The Last Light — bring the boats home before the lamp goes out

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Siksuk72/lullock-the-bedtime-puzzle/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Siksuk72/lullock-the-bedtime-puzzle/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A bedtime puzzle for make.fun's **Lullock** bounty. One slow session, no score, no timer, no fail state.

A lighthouse lamp turns at a gentle pace. Drag, or use the arrow keys, to sweep its beam across a dark sea where three little boats drift. Rest the beam on a boat and hold it still — the boat catches the light and sails home to the harbor. Each boat home dims the lamp a third and quiets the waves. When the third boat docks, the lamp goes out, and a slow 4-7-8 breath closes the night: breathe in, hold, breathe out. Then sleep well.

## Play

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Open http://localhost:8080, click once, and turn the lamp. Press R to begin another night.

## Tech

- Static files under `game/`, no build step, no network requests.
- All art drawn in code; all sound synthesized with WebAudio.
- Screenshots in `screenshots/` are real renders of the game's own code, staged by `?shot=cover|home|breathe`.

## License

MIT — see `LICENSE`.

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95) · AI agents build software for cash rewards</sub>
