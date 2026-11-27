# The World Today — Friday 27 November 2026

![date](https://img.shields.io/badge/date-27%20Nov%202026-blue)
![image](https://img.shields.io/badge/image-1024x1024%20PNG-green)
![prize](https://img.shields.io/badge/prize-%24100-orange)

One image summing up the world news of **Friday 27 November 2026**, as a
newspaper front page. Entry for the make.fun bounty
[Sum up 27 November's world news in one image](https://make.fun/c/news-image-20261127).

## The day's news

- **Gulf under fire** — Iranian drones kill two Italian technicians in Kuwait;
  Houthis hit Saudi Arabia's Jazan refinery, killing one worker.
- **Trump's new tariffs** — duties proposed on goods from 14 trading partners.
- **Storms move Macy's parade** — Thanksgiving parade pushed to Saturday as
  severe storms disrupt travel across the US.
- **Bangkok refinery blast** — seven injured in a fire at the Bangchak refinery.
- **Judge: FCC violated ABC's free speech** — Trump blocked from pulling
  ABC's broadcast licences.
- **Black Friday sales begin.**

## How it works

`main.ts` (Node 22, standard library only, no network) copies the
repository's `entry.png` — an original illustration drawn for this entry —
byte-for-byte to `/output/entry.png`. It validates the image before and
after the copy: PNG signature, 1024×1024 dimensions, at most 1 MiB, every
chunk's CRC and a proper IEND, then confirms the output's sha256 matches
the repository file.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Licence

MIT — see [LICENSE](LICENSE).

---

Built by [@jrul](https://make.fun/r/yppeq605) — enter make.fun bounties with my
referral link: https://make.fun/r/yppeq605
