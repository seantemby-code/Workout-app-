# Solstice — in rhythm with your day

<p><img src="screenshots/home.png" width="200"> <img src="screenshots/player.png" width="200"> <img src="screenshots/night.png" width="200"></p>

A gamified health app for **bodyweight training, sleep, healthy eating and mindful drinking**, designed around your body clock.

**Design: Circadian Chrome.** Near-black night skies, a setting-sun glow over a chrome horizon line, polished-silver accents (buttons, hairline borders, numerals), Instrument Serif headlines with Geist for everything else, and soft sunset colours used sparingly. Session covers are generated night skies: sun orbs, orbits, moon phases and constellations.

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
| **Today** | A live sun arc from your wake time to your wind-down time, with a chrome countdown ("2:20 until wind-down"). Also: a body forecast built from your sleep, sessions and drinks; today's quests as a five-star "constellation"; a suggestion that changes with the time of day; quick actions; today's sessions; and the week at a glance |
| **Move** | A session composer (focus × time × level), five daily sessions (Sunrise Flow, Midday Session, Quick 10, Wind-down Stretch, The Long Arc), a routine builder, a 38-move exercise library with personal bests, and recent sessions |
| **Session player** | Rep counter or chrome countdown timer, rest periods with a breathing guide, skip/back, progress bar, beeps and haptics, screen wake lock, a mini-player, and a finish screen with PBs and XP |
| **Night** | Log bedtime, wake time and quality (moons). Shows a 7-night chart against your goal, average sleep, how much your bedtime varies, and tips |
| **Nourish** | Water and fruit & veg tap trackers, a meal log (Wholesome / Balanced / Treat), a daily score out of 100, a weekly chart and a daily food swap |
| **Clear** | Today or yesterday drink check-ins, alcohol-free days, dry streaks, a weekly limit, money and calories saved, a guided urge-surfing session and mocktail ideas |
| **Reminders** | 8 smart reminders: morning sleep log, water ×2, workout, streak at risk, meal log, evening drinks check-in, wind-down. Each has its own time and days. Tap the bell on Today. The wind-down time also sets the end of the sun arc |
| **Profile** | Stats, 19 badges, goals and settings, export/import a JSON backup |

### How reminders work
Solstice has no server, so reminders are delivered in three ways:
1. **Smart nudges:** while the app is open or in the background, Solstice checks every 30 seconds. If the app is on screen you get an in-app banner; otherwise a system notification. A reminder is **skipped if you've already done that thing today**, e.g. no water nudge once you've hit your goal. Missed reminders can still fire up to 3 hours late.
2. **Background checks:** when installed in Chrome on Android, the service worker can also check about once an hour while the app is closed (periodic background sync).
3. **Calendar export:** *Add to calendar* downloads an `.ics` file of recurring events with alerts. These work on any phone, even when Solstice is closed, but they can't skip tasks you've already done.

On iPhone, add Solstice to your Home Screen and open it from there before notifications can be allowed (iOS 16.4+).

### How the game works
- **XP** for every healthy action. Logging treats and drinks honestly still earns a little XP, so being honest never costs you.
- **Levels** are phases of the moon and beyond (New Moon → Waxing Crescent → … → Full Moon → Morning Star → … → Cosmos), shown as Roman numerals with a moon-phase icon.
- **Hot streak**: earn 50+ XP a day to keep it going.
- **Daily quests**: five stars a day, one per area of your health. Light all five for a +50 XP bonus.
- **Progressive overload**: workout targets go up a little once you beat your last performance.
- Daily XP for water, veg, meals and cravings is capped, so it can't be farmed.

## Code map
```
index.html          app shell + tab bar
css/styles.css      design system
js/utils.js         dates, random numbers, formatting, audio
js/data.js          exercises, workout focuses, tips, mocktails
js/art.js           icons + generative night-sky covers, chrome stars, moon-phase level icon
js/store.js         localStorage state + queries
js/ui.js            toasts, sheets, charts, celebrations
js/game.js          XP, levels, quests, achievements
js/app.js           router + onboarding
js/train.js         generator, library, builder
js/player.js        Now Playing workout player
js/home.js          Today (sun arc, forecast, constellation) + Profile
js/wellness.js      Night, Nourish, Clear
js/reminders.js     reminder scheduler, notifications, .ics export
sw.js               offline cache
```

> Solstice isn't medical advice. If you drink heavily every day, talk to a doctor before cutting back suddenly.
