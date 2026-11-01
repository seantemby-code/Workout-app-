# Hi-Fi — body in high fidelity

<p><img src="screenshots/home.png" width="200"> <img src="screenshots/player.png" width="200"> <img src="screenshots/sip.png" width="200"></p>

A gamified health app for **bodyweight training, sleep, healthy eating and mindful drinking**.
It looks like a dark music app with a mid-century modern twist: mustard, burnt orange, teal and olive colours, Futura-style type, and generated "album art" in an atomic-age style.

It's an installable web app (PWA). There's no build step, no account and no server. Everything is saved on your device.

## Run it

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

**On your phone:** host the folder anywhere static (GitHub Pages works: Settings → Pages → deploy from this branch). Open it in Safari or Chrome and choose **Add to Home Screen**. It then runs full-screen and works offline.

## What's inside

| Tab | What it does |
|---|---|
| **Home** | Greeting, a level "vinyl" that fills with XP, a hot-streak counter, quick tiles, 5 daily quests, daily mixes and a weekly snapshot |
| **Train** | A workout generator (focus × time × level), daily "Made for you" mixes, a routine builder that works like a playlist, a 38-move exercise library with personal bests, and play history |
| **Player** | A "Now Playing" screen: rep counter or countdown timer, rest periods with a breathing guide, skip/back, progress bar, beeps and haptics, screen wake lock, a mini-player, and a finish screen with PBs and XP |
| **Sleep** | Log bedtime, wake time and quality (moons). Shows a 7-night chart against your goal, average sleep, how much your bedtime varies, and tips |
| **Fuel** | Water and fruit & veg tap trackers, a meal log (Wholesome / Balanced / Treat), a daily fuel score out of 100, a weekly chart and a daily food swap |
| **Sip** | Today or yesterday drink check-ins, alcohol-free days, dry streaks, a weekly limit, money and calories saved, a guided urge-surfing session and mocktail ideas |
| **Profile** | Stats, 19 badges, goals and settings, export/import a JSON backup |

### How the game works
- **XP** for every healthy action. Logging treats and drinks honestly still earns a little XP, so being honest never costs you.
- **Levels** have music-themed titles: Garage Band → Open Mic → … → Hall of Fame.
- **Hot streak**: earn 50+ XP a day to keep it going.
- **Daily quests**: five a day, one per area of your health, plus a +50 XP bonus for completing them all.
- **Progressive overload**: workout targets go up a little once you beat your last performance.
- Daily XP for water, veg, meals and cravings is capped, so it can't be farmed.

## Code map
```
index.html          app shell + tab bar
css/styles.css      design system
js/utils.js         dates, random numbers, formatting, audio
js/data.js          exercises, workout focuses, tips, mocktails
js/art.js           icons + generative covers, medals, vinyl
js/store.js         localStorage state + queries
js/ui.js            toasts, sheets, charts, celebrations
js/game.js          XP, levels, quests, achievements
js/app.js           router + onboarding
js/train.js         generator, library, builder
js/player.js        Now Playing workout player
js/home.js          Home + Profile
js/wellness.js      Sleep, Fuel, Sip
sw.js               offline cache
```

> Hi-Fi isn't medical advice. If you drink heavily every day, talk to a doctor before cutting back suddenly.
