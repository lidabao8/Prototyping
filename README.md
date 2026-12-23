# Prototyping

Browser games. All of them are at https://lidabao8.github.io/Prototyping/

| Game | Page | Source |
| --- | --- | --- |
| Perspective | [perspective/](https://lidabao8.github.io/Prototyping/perspective/) | branch `claude/great-euler-d6i04r`, folder `perspective` |
| Roche Limit | [roche-limit/](https://lidabao8.github.io/Prototyping/roche-limit/) | branch `claude/gracious-babbage-b3pukh` |
| The Long Burn | [long-burn/](https://lidabao8.github.io/Prototyping/long-burn/) | branch `longburn` |
| Delta-V | [delta-v/](https://lidabao8.github.io/Prototyping/delta-v/) | branch `claude/optimistic-carson-hti4n7`, folder `delta-v` |
| Fireline | [fireline/](https://lidabao8.github.io/Prototyping/fireline/) | branch `claude/loving-galileo-8ucsru`, folder `fireline` |
| Hard Entry | [hard-entry/](https://lidabao8.github.io/Prototyping/hard-entry/) | branch `hard-entry`, folder `hard-entry` |
| Holdout | [holdout/](https://lidabao8.github.io/Prototyping/holdout/) | branch `holdout` |

## How the site works

GitHub Pages serves the root of `main` (Settings > Pages > Deploy from a branch > `main`, `/ (root)`).
The game folders here are copies. Do not edit them. Change a game on its own branch, push it, and then run this on `main`:

```bash
./sync.sh perspective
```

Without a name, the script copies every game. Commit and push the result. Keep file paths in a game relative, because each game runs in a subfolder.
