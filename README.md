# Solstice — in rhythm with your day

<p><img src="screenshots/today.png" width="200"> <img src="screenshots/workout.png" width="200"> <img src="screenshots/progress.png" width="200"></p>

A simple, gamified daily checklist for four goals: **move more, sleep better, eat well and drink less.**

**Design principles:** one main action per screen, plain language, big tap targets, and colour used only to tell the four goals apart. Logging happens in quick bottom sheets so you never lose your place. Points and badges show up as small, non-blocking messages.

**Two themes.** Wayfinding is always on; switch to Darkroom in Profile → Settings → Dark theme. The phone's own light/dark setting doesn't change it. Both avoid gradients, rounded cards, pastel icon tiles and mascots: flat colour, square corners, type doing the work.
- **Wayfinding (light):** transit-signage look. White, black and signal yellow, Overpass type. Today is a line with five stops; each stop fills in when it is done. Way home is a blue sign with your finish time.
- **Darkroom (dark):** near-black with one orange-red accent, Sofia Sans Condensed capitals. A large number shows how many things are left today; streak days are small squares.
- finished stops **pop in** with a brief highlight on the row
- a once-a-day **"Perfect day"** moment when all five are done
- **greetings** that change through the day, and **kind streak messages** ("Streaks bend, they don't break")

## Run it

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

**On your phone:** host the folder anywhere static (GitHub Pages works: Settings → Pages → deploy from this branch). Open it in Safari or Chrome and choose **Add to Home Screen**. It then runs full-screen and works offline.

## What's inside

| Screen | What it does |
|---|---|
| **Today** | Your streak and level, then a 5-item checklist: move (log a walk or any activity), sleep (Log), fruit & veg (− / +), alcohol check-in and a mood check-in. On Sunday evening and Monday a **weekly review** card appears; your focus for the week shows at the top |
| **Workout** | Quick start (length, focus, level → Start workout), your saved routines, a routine builder, and a 39-exercise library with how-to tips and personal bests |
| **Workout player** | One exercise at a time: a big rep count or timer, one main button, and small Back/Skip links. Rest periods count down automatically, and targets go up a little as you improve |
| **Progress** | One card per goal with a 7-day chart. Each card opens a detail page: **Movement** (weekly active minutes and strength days, activity log), **Sleep** (wake-time schedule, chart, history), **Eating** (fruit & veg, meals), **Alcohol** (see below) and **Mood** (chart, links between mood, movement, stress and drinks) |
| **Profile** (tap your initial) | Stats, badges, goals, reminders, sounds, backup/restore |
| **Reminders** | 12 optional reminders, each with its own time and days. They skip anything you've already done |

### Alcohol tools
Built on approaches with good evidence for cutting back on habitual drinking:
- **Count standard drinks, not glasses.** Quick-add wine pours: small (100ml, 1), standard (150ml, 1.5), large (250ml, 2.5), bottle (7.5)
- **Weekly and daily limits.** A gentle note when you go over the daily max (default 4)
- **Planned alcohol-free days.** Pick days in advance; keeping one earns +10 XP
- **If-then plans** for your tricky moments ("If I get home from work, then I'll make a sparkling water first"). They show on Today from 3pm and in a 5:30pm reminder
- **Craving help.** Name what the drink would do for you (switch off, calm down, treat yourself…) and get swaps, then breathe for 3 minutes or set a 20-minute wait-it-out timer
- **Patterns.** Tag what was going on when you drank; see your top triggers and how you sleep after alcohol-free vs drinking evenings
- **Kind slips.** Heavier days get a no-judgement prompt to note what led to it
- **Support links** (GP, the National Alcohol and Other Drug Hotline, Daybreak)

### How reminders work
Solstice has no server, so reminders are delivered in three ways:
1. **Smart nudges:** while the app is open or in the background, Solstice checks every 30 seconds. If the app is on screen you get an in-app banner; otherwise a system notification. A reminder is **skipped if you've already done that thing today**, e.g. no fruit & veg nudge once you've hit your goal. Missed reminders can still fire up to 3 hours late.
2. **Background checks:** when installed in Chrome on Android, the service worker can also check about once an hour while the app is closed (periodic background sync).
3. **Calendar export:** *Add to calendar* downloads an `.ics` file of recurring events with alerts. These work on any phone, even when Solstice is closed, but they can't skip tasks you've already done.

On iPhone, add Solstice to your Home Screen and open it from there before notifications can be allowed (iOS 16.4+).

### Way home (the trip from work)
For walking or public transport home, when the urge to stop at the bottle shop is strongest:
- **Before you leave:** eat something, and pick what you'll do the moment you get home.
- **On the way:** take your route that avoids the shop (e.g. a different station exit), and put on your "switch-off" music or podcast. Optionally note one good thing from today.
- **"I'm near the bottle shop":** a 90-second breathing timer, your own reasons, money saved, one-tap call or text to your support person, and the 24/7 alcohol and drug hotline.
- **When you're home:** "I'm home. I didn't stop" (+30 XP), or an honest "I stopped", with no judgement. After a few stops it shows your riskiest day and most common reason.
- A weekday reminder at your leaving time, and a Way home row on Today around then.

### Evening cards (for drinking alone when lonely, bored or out of habit)
- **Deal me three:** say what's pulling you (lonely, habit, bored), get three small things to try, and pick one. 34 cards, plus 6 bonus cards unlocked by weekly challenges.
- **Guess, then rate:** guess how good it will be from 1 to 10, then score how it really went. The page compares the two and shows what works for you. Cards averaging 7+ come up more.
- **Your people:** save a few people to text or call in one tap, with a friendly opener ready.
- **Points for trying,** whether or not you also drank.
- **Is it safe to cut down?** Four questions about signs of alcohol dependence. Signs of dependence show advice to see a doctor first; a high amount alone shows "go gradually". Any "yes" turns on Getting ready.
- **Does this actually work?** The research behind each part with links, including what is weak or untested.

### Getting ready and the step-down plan
- **Pauses the pressure:** no limits, alcohol-free goals, related badges or points for not drinking. Logging any number earns the same. Craving tools still work as usual.
- **Three steps:** safety questions, what's usual for you, log 7 days.
- **Self-paced plan:** a steady first week, then 5% or 10% less a week, following UK alcohol-service leaflets. Not offered when answers suggest signs of dependence, bad days without a drink, or more than 20 drinks a day.
- **"I feel shaky, sweaty or sick":** goes back up a level, holds the next week and shows who to call.
- **Medical help is there, not pushed:** a one-page summary and a doctor's own numbers sit in a closed section.

### Food and supplements
- **Tonight's plate:** three small food habits, and a comparison of your drinks on dinner-first nights and other nights.
- **Supplements, honestly:** what has support (vitamin B1), what isn't proven, and what is risky with alcohol.

### Nice things, weekend mornings and evenings home
- **One nice thing a day:** a photo and a short caption, with a gallery and "Show me a good one". Photos are resized, lose their location data, stay on the phone and are included in backups.
- **Weekend mornings:** pick something worth getting up for the night before, then four tiny steps from bed. No penalty for a slow morning.
- **Hello:** an evening check-in that leads to a card, a photo, a person or, on a very dark day, crisis support.
- **Tonight's number:** in Getting ready or a step-down plan, Way home rewards buying what you planned instead of not stopping at all.

### Craving and hard-day tools (CBT and relapse prevention)
- **Rate the urge (urge surfing):** rate a craving from 1 to 10 at the start and again at the end. The Alcohol page shows your own average drop, e.g. "from 7 to 2.5 in about 12 minutes".
- **Body check (HALT):** hungry, angry, anxious, lonely or tired? Each comes with a matching fix. It's step 2 of a craving and the first step of Way home, and the Alcohol page shows which one comes up most.
- **Answer the permission thought (CBT):** pick the thought that is "allowing" the drink (e.g. "I've earned it") and write your answer once. The app shows it to you next time, and on the bottle-shop screen. Edit them in Alcohol → Your answers.
- **The day after a hard day:** after a day over your daily max (or a planned alcohol-free day with drinks), Today offers a 1-minute plan: what happened, one thing to change, and today's plan. One day doesn't undo your progress.

### Rewards (turn points into real treats)
- **Points to spend:** every point you earn can be spent on rewards you choose. Spending never lowers your level.
- **Sizes that match real effort:** Small (150, about 1 good day), Medium (750, about a week), Big (3,000, about a month). Each reward shows how many days away it is at your recent pace.
- **Saving for:** pin one reward and it shows on Today with a progress bar, then "You can claim" when you have enough.
- **Optional price:** add what a reward costs, and it tells you when your money saved on drinks would cover it.
- Claimed rewards are kept as a list of treats you've had. Rewards that look like alcohol get a gentle check first.

### Made to fit you (sensory, routine and body-signal settings)
- **Separate switches** in Profile for vibration, sounds and animations (defaults: vibration on, sounds off, animations on).
- **Friendly but clear wording:** greetings say what's left today, streak messages are plain facts, and there are no idioms or sayings.
- **Kind, honest setbacks:** if your streak restarts, Today says so plainly, reminds you of your best, and gives one next step.
- **Body-signal prompts at fixed times:** lunch and dinner fruit & veg checks.
- **Evening reset:** at the time you'd usually drink, pick a short alternative: quiet time, a shower, a walk, a stretch, an alcohol-free drink, or something absorbing. Most have an optional timer.
- **Feeling overloaded?** Quick calming options: somewhere quiet, lights and sound down, headphones, breathing, or lying down.
- **One reminder at a time,** and never while you're in the middle of a timer, sheet or workout.

### How the game works
- **Points (XP)** for every healthy action. Logging treats and drinks honestly still earns a little, so honesty never costs you.
- **Daily checklist:** the 5 items on Today. Finish all 5 for a 50 XP bonus.
- **Streak:** earn 50 XP a day. You get **one free rest day per week**, but not two misses in a row (missing a single day doesn't hurt habit formation). The streak reminder only nudges you when today really counts.
- **Movement is weekly:** 150 active minutes and 2 strength days (Australian guidelines). Walks count. Once the week's goal is met, the Move item stays ticked so rest days don't cost you.
- **Sleep is about regularity:** waking within 30 minutes of your target time earns the most points.
- **Weekly review:** 2 minutes on Sunday or Monday to see your wins, set alcohol-free days and pick one focus. +30 XP.
- **Levels and badges:** shown in your profile, with a short message when you earn one.
- **Workout targets** go up a little once you beat your last performance.

## Code map
```
index.html          app shell + tab bar
css/styles.css      design system
js/utils.js         dates, random numbers, formatting, audio
js/data.js          exercises, workout focuses, tips, mocktails
js/art.js           icons + icon-badge helper
js/store.js         localStorage state + queries
js/ui.js            toasts, sheets, charts
js/game.js          XP, levels, quests, achievements
js/app.js           router + onboarding
js/train.js         Workout tab, generator, routines, library, builder
js/player.js        workout player
js/home.js          Today checklist + Profile
js/wellness.js      Progress + Sleep, Eating, Alcohol pages and quick-log sheets
js/week.js          Movement, Mood and Weekly review pages
js/wayhome.js       Way home: the trip from work
js/evenings.js      Evening cards, your people, safety check, evidence page
js/ready.js         Getting ready, step-down plan, summary for a doctor
js/photos.js        one nice thing a day (images in IndexedDB)
js/mornings.js      weekend mornings
js/tonight.js       tonight's number and the evening hello
js/nourish.js       food habits and supplement facts
js/rewards.js       rewards: spend points on real treats
js/coping.js        craving tools: urge rating, body check, thought answers, day-after plan
js/reminders.js     reminder scheduler, notifications, .ics export
sw.js               offline cache
```

> Solstice isn't medical advice. If you drink heavily every day, talk to a doctor before cutting back suddenly.
