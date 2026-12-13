# ashbound-deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ywei-builds/ashbound-deckbuilder/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/ywei-builds/ashbound-deckbuilder/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**ASHBOUND** — a roguelike deckbuilder. Choose one of three starting decks
(Ember Blade, Venom Court, Iron Bastion), climb a branching 12-floor road of
battles, elites, mysteries, merchants, campfires and treasure, draft a card
after every fight, collect relics and potions, and kill the Ashen King before
your lantern gutters.

- 39 cards with upgraded forms, 13 relics, 6 potions, 10 hand-drawn enemies
- Turn-based combat: energy, fanned hand, draw/discard/exhaust piles, enemy
  intents, Poison / Weak / Vulnerable / Strength / Thorns, and powers
- A branching map that ends a run: elites guard relics, campfires heal or
  smith, merchants sell cards, relics, potions and card removal
- Five story events with real choices, a boss that summons his court and
  charges a telegraphed throne-falling blow
- Painted SVG backdrop, drifting embers, synthesised WebAudio sound — plain
  static files under `game/`, no assets, no network, plays offline
- Mouse or keyboard (`1`–`9` play cards, `Space` ends the turn, `D` deck)
- Any run replays from its seed: `?seed=14`

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

Hand in the entry dossier with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
