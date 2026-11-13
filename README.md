# Solstice — in rhythm with your day

<p><img src="screenshots/today.png" width="200"> <img src="screenshots/workout.png" width="200"> <img src="screenshots/progress.png" width="200"></p>

A simple, gamified daily checklist for four goals: **move more, sleep better, eat well and drink less.**

**Design principles:** one main action per screen, plain language, big tap targets, automatic light/dark mode, and colour used only to tell the four goals apart. Logging happens in quick bottom sheets so you never lose your place. Points and badges show up as small, non-blocking messages.

**Two themes, picked by your phone's light/dark setting.** Both avoid gradients, rounded cards, pastel icon tiles and mascots: flat colour, square corners, type doing the work.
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
| **Reminders** | 10 optional reminders, each with its own time and days. They skip anything you've already done |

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

### Made to fit you (sensory, routine and body-signal settings)
- **Separate switches** in Profile for vibration, sounds and animations (defaults: vibration on, sounds off, animations on).
- **Friendly but clear wording:** greetings say what's left today, streak messages are plain facts, and there are no idioms or sayings.
- **Kind, honest setbacks:** if your streak restarts, Today says so plainly, reminds you of your best, and gives one next step.
- **Body-signal prompts at fixed times:** lunch and dinner fruit & veg checks.
- **Evening reset:** at the time you'd usually drink, pick a short alternative: quiet time, a shower, a walk, a stretch, an alcohol-free drink, or something absorbing. Most have an optional timer.
- **Feeling overloaded?** Quick calming options: somewhere quiet, lights and sound down, headphones, breathing, or lying down.
- **One reminder at a time,** and never while you're in the middle of a timer, sheet or workout.

### Purpose: where you're heading, and whether it's working
- **Your why.** One sentence on what this is for. It shows on Today, in the weekly review, in the craving and bottle-shop screens, and after a slip.
- **Step-down plan.** Lower the weekly drinks limit a little at a time (for example 12 → 7, down 1 every 2 weeks). It only steps down after a week you stayed within the limit and logged at least 5 days; a harder week holds it where it is.
- **Goal suggestions.** The weekly review looks at your last four full weeks and offers to raise a goal you keep meeting, or ease one that is out of reach.
- **Is it working?** A monthly four-question check-in (energy, sleep, mood, feeling in control), your first month against your latest from your own logs, and a named **savings goal** for the money not spent on drinks.
- **Trends.** Week-by-week charts for the last 4 weeks or 3 months, plus past weekly reviews.
- **Heads up for tonight.** If today is usually a heavier day, you've stopped at the shop on this weekday before, you slept badly, or you logged stress, Today says so early and shows your plan.
- **Minimum day.** For sick, overloaded or travel days: the list shrinks to an alcohol check-in and a mood check-in, and doing both keeps your streak. Up to two a week.
- **One thing that matters.** One non-health priority for today, chosen the night before if you like.
- **Evening list.** Your own things to do in the evening; they appear in Evening reset and the craving screen.

### Looking after your data
- **Yesterday.** Anything not logged yesterday can be logged from Today, and the points count towards yesterday, so a late log can still save a streak.
- **Workout resume.** A workout in progress is saved after every step. If the app closes, a bar offers to resume it.
- **Damaged saves.** Solstice keeps one known-good copy per day. A save it can't read is set aside (never overwritten) and the last good copy is restored.
- **Backups.** Imports are checked before they replace anything, and Today reminds you to export a backup about once a month.
- **Discreet notifications.** An optional switch so notifications and calendar entries only say "you have a reminder".

### Workouts
- Optional **warm-up and cool-down**, **swap an exercise** mid-workout, and optional **spoken cues**.

### Tests
```bash
node --test tests/*.test.js
```
Covers the streak rules, late logging, minimum days and save recovery.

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
js/wayhome.js      Way home (the trip from work)
js/purpose.js      why, step-down plan, check-ins, trends, heads-up, minimum day, one thing, catch-up
js/reminders.js     reminder scheduler, notifications, .ics export
tests/             node tests for streaks, late logging and save recovery
sw.js               offline cache
```

> Solstice isn't medical advice. If you drink heavily every day, talk to a doctor before cutting back suddenly.
