# Prototyping

Browser games. All of them are at https://lidabao8.github.io/Prototyping/

| Game | Page | Source |
| --- | --- | --- |
| Annihilator | [annihilator/](https://lidabao8.github.io/Prototyping/annihilator/) | here, folder `annihilator` |
| Perigee | [perigee/](https://lidabao8.github.io/Prototyping/perigee/) | here, folder `perigee` |
| Pantheon | [pantheon/](https://lidabao8.github.io/Prototyping/pantheon/) | here, folder `pantheon` |
| Perspective | [perspective/](https://lidabao8.github.io/Prototyping/perspective/) | branch `perspective`, folder `perspective` |
| Roche Limit | [roche-limit/](https://lidabao8.github.io/Prototyping/roche-limit/) | branch `roche-limit` |
| The Long Burn | [long-burn/](https://lidabao8.github.io/Prototyping/long-burn/) | branch `long-burn` |
| Delta-V | [delta-v/](https://lidabao8.github.io/Prototyping/delta-v/) | branch `delta-v`, folder `delta-v` |
| Fireline | [fireline/](https://lidabao8.github.io/Prototyping/fireline/) | branch `fireline`, folder `fireline` |
| Hard Entry | [hard-entry/](https://lidabao8.github.io/Prototyping/hard-entry/) | branch `hard-entry`, folder `hard-entry` |
| Holdout | [holdout/](https://lidabao8.github.io/Prototyping/holdout/) | branch `holdout` |

## How the site works

The home page is `index.html` and `home.css`, with one picture for each game in `covers` and the title lettering in `fonts`.

GitHub Pages serves the root of `main` (Settings > Pages > Deploy from a branch > `main`, `/ (root)`).
The game folders here are copies, except `annihilator`, `perigee`, and `pantheon`, which have their source here. Do not edit the copies. Change a game on its own branch, push it, and then run this on `main`:

```bash
./sync.sh perspective
```

Without a name, the script copies every game. Commit and push the result. Keep file paths in a game relative, because each game runs in a subfolder.
