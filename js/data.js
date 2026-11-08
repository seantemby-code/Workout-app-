/* Static content: exercise library, categories, tips */
const CATS = {
  push:     { name: 'Push',     color: 'var(--orange)',  hex: '#f29c8a' },
  pull:     { name: 'Pull',     color: 'var(--teal)',    hex: '#8fc9c0' },
  legs:     { name: 'Legs',     color: 'var(--mustard)', hex: '#f2c38a' },
  core:     { name: 'Core',     color: 'var(--rose)',    hex: '#e39aa8' },
  cardio:   { name: 'Cardio',   color: 'var(--olive)',   hex: '#a9c79a' },
  mobility: { name: 'Mobility', color: 'var(--sky)',     hex: '#9db5e6' }
};

/* type: reps | time (seconds). base = intermediate target. side: true = per side */
const EXERCISES = [
  // Push
  { id: 'pushup', name: 'Push-up', cat: 'push', diff: 2, type: 'reps', base: 12, cue: 'Hands under shoulders, body one straight plank. Lower your chest to a fist above the floor, then press away.' },
  { id: 'knee_pushup', name: 'Knee Push-up', cat: 'push', diff: 1, type: 'reps', base: 12, cue: 'Knees down, hips in line with shoulders. Full range beats fast reps.' },
  { id: 'incline_pushup', name: 'Incline Push-up', cat: 'push', diff: 1, type: 'reps', base: 12, cue: 'Hands on a counter, bench or sturdy chair. The higher the surface, the easier.' },
  { id: 'diamond_pushup', name: 'Diamond Push-up', cat: 'push', diff: 3, type: 'reps', base: 8, cue: 'Thumbs and index fingers touch to form a diamond. Elbows brush your ribs.' },
  { id: 'pike_pushup', name: 'Pike Push-up', cat: 'push', diff: 2, type: 'reps', base: 8, cue: 'Hips high in an upside-down V. Lower the crown of your head toward the floor — hello, shoulders.' },
  { id: 'decline_pushup', name: 'Decline Push-up', cat: 'push', diff: 3, type: 'reps', base: 10, cue: 'Feet on a chair or step. Keep the core braced so the hips don\'t sag.' },
  { id: 'chair_dip', name: 'Chair Dip', cat: 'push', diff: 2, type: 'reps', base: 12, cue: 'Hands on the edge of a sturdy chair, lower until elbows hit 90°, drive back up.' },
  // Pull
  { id: 'superman', name: 'Superman Hold', cat: 'pull', diff: 1, type: 'time', base: 30, cue: 'Face down, lift arms, chest and legs off the floor. Squeeze your glutes and breathe.' },
  { id: 'snow_angel', name: 'Reverse Snow Angel', cat: 'pull', diff: 1, type: 'reps', base: 10, cue: 'Face down, arms hovering. Sweep hands from hips to overhead in a slow arc.' },
  { id: 'ytw', name: 'Prone Y-T-W', cat: 'pull', diff: 1, type: 'reps', base: 8, cue: 'Face down. Lift arms into a Y, then a T, then a W. That\'s one rep.' },
  { id: 'door_row', name: 'Doorframe Row', cat: 'pull', diff: 2, type: 'reps', base: 12, cue: 'Grip both sides of a sturdy doorframe, lean back, and pull your chest to the frame.' },
  { id: 'table_row', name: 'Table Row', cat: 'pull', diff: 3, type: 'reps', base: 8, cue: 'Lie under a sturdy table, grip the edge, keep a rigid body and pull your chest up.' },
  { id: 'towel_row', name: 'Towel Isometric Row', cat: 'pull', diff: 2, type: 'time', base: 30, cue: 'Loop a towel around a post or under your feet and pull as hard as you can, squeezing shoulder blades.' },
  // Legs
  { id: 'squat', name: 'Air Squat', cat: 'legs', diff: 1, type: 'reps', base: 15, cue: 'Feet shoulder width, sit back and down, chest proud. Heels stay planted.' },
  { id: 'reverse_lunge', name: 'Reverse Lunge', cat: 'legs', diff: 1, type: 'reps', base: 10, side: true, cue: 'Step back, drop the back knee toward the floor, drive through the front heel.' },
  { id: 'glute_bridge', name: 'Glute Bridge', cat: 'legs', diff: 1, type: 'reps', base: 15, cue: 'On your back, feet flat. Drive hips up, pause and squeeze at the top.' },
  { id: 'jump_squat', name: 'Jump Squat', cat: 'legs', diff: 2, type: 'reps', base: 12, cue: 'Squat down, explode up, land softly and sink straight into the next rep.' },
  { id: 'split_squat', name: 'Bulgarian Split Squat', cat: 'legs', diff: 3, type: 'reps', base: 8, side: true, cue: 'Rear foot on a chair. Lower straight down, front knee tracking over toes.' },
  { id: 'wall_sit', name: 'Wall Sit', cat: 'legs', diff: 2, type: 'time', base: 45, cue: 'Back flat on the wall, thighs parallel to the floor. Breathe through the burn.' },
  { id: 'calf_raise', name: 'Calf Raise', cat: 'legs', diff: 1, type: 'reps', base: 20, cue: 'Rise onto the balls of your feet, pause, lower slowly. Use a step for more range.' },
  { id: 'sl_bridge', name: 'Single-leg Bridge', cat: 'legs', diff: 2, type: 'reps', base: 10, side: true, cue: 'One foot planted, the other leg extended. Keep the hips level as you lift.' },
  { id: 'cossack', name: 'Cossack Squat', cat: 'legs', diff: 3, type: 'reps', base: 8, side: true, cue: 'Wide stance. Shift into one hip, the other leg straight with toes up.' },
  // Core
  { id: 'plank', name: 'Forearm Plank', cat: 'core', diff: 1, type: 'time', base: 40, cue: 'Elbows under shoulders, squeeze glutes, ribs down. A straight line from head to heel.' },
  { id: 'side_plank', name: 'Side Plank', cat: 'core', diff: 2, type: 'time', base: 30, side: true, cue: 'Stack your feet, lift hips high. Switch sides halfway through.' },
  { id: 'dead_bug', name: 'Dead Bug', cat: 'core', diff: 1, type: 'reps', base: 12, cue: 'On your back, lower opposite arm and leg slowly while pressing your low back into the floor.' },
  { id: 'bicycle', name: 'Bicycle Crunch', cat: 'core', diff: 2, type: 'reps', base: 20, cue: 'Elbow to opposite knee, the other leg long. Slow and controlled wins.' },
  { id: 'hollow', name: 'Hollow Hold', cat: 'core', diff: 3, type: 'time', base: 30, cue: 'Low back glued down, arms and legs long and hovering. Bend knees to make it easier.' },
  { id: 'leg_raise', name: 'Lying Leg Raise', cat: 'core', diff: 2, type: 'reps', base: 12, cue: 'Legs straight, lower them slowly without letting your back arch.' },
  // Cardio
  { id: 'jacks', name: 'Jumping Jacks', cat: 'cardio', diff: 1, type: 'time', base: 40, cue: 'Light on your feet. Step it out for a low-impact version.' },
  { id: 'high_knees', name: 'High Knees', cat: 'cardio', diff: 2, type: 'time', base: 30, cue: 'Drive knees to hip height, pump the arms, stay on the balls of your feet.' },
  { id: 'mountain', name: 'Mountain Climbers', cat: 'cardio', diff: 2, type: 'time', base: 30, cue: 'From a high plank, drive knees to chest one at a time. Hips stay low.' },
  { id: 'burpee', name: 'Burpee', cat: 'cardio', diff: 3, type: 'reps', base: 10, cue: 'Squat, kick back to plank, chest down, jump the feet in, leap up. Step it out if needed.' },
  { id: 'skater', name: 'Skater Hops', cat: 'cardio', diff: 2, type: 'time', base: 30, cue: 'Leap side to side, landing on one leg with the other sweeping behind.' },
  { id: 'shadow_box', name: 'Shadow Boxing', cat: 'cardio', diff: 1, type: 'time', base: 45, cue: 'Guard up, bounce, throw crisp jabs and crosses. Light on your feet.' },
  // Mobility
  { id: 'wgs', name: 'World\'s Greatest Stretch', cat: 'mobility', diff: 1, type: 'time', base: 45, cue: 'Deep lunge, elbow to instep, then rotate and reach to the ceiling. Alternate sides.' },
  { id: 'catcow', name: 'Cat-Cow', cat: 'mobility', diff: 1, type: 'time', base: 40, cue: 'On all fours, round the spine on the exhale, arch gently on the inhale.' },
  { id: 'couch', name: 'Couch Stretch', cat: 'mobility', diff: 1, type: 'time', base: 45, side: true, cue: 'Back knee against a wall or couch, squeeze that glute, stay tall. Undoes desk hips.' },
  { id: 'dd_cobra', name: 'Down Dog to Cobra', cat: 'mobility', diff: 1, type: 'reps', base: 8, cue: 'Flow from downward dog, through a plank, into cobra and back. Move with the breath.' },
  { id: 'deep_squat', name: 'Deep Squat Hold', cat: 'mobility', diff: 1, type: 'time', base: 40, cue: 'Sink to the bottom of a squat, elbows pressing knees out. Hold onto something if needed.' }
];
const EX = Object.fromEntries(EXERCISES.map(e => [e.id, e]));

const FOCUS = {
  full:     { name: 'Full Body', slots: ['legs', 'push', 'pull', 'core', 'cardio', 'legs', 'push', 'core'] },
  upper:    { name: 'Upper Body', slots: ['push', 'pull', 'push', 'pull', 'core', 'push', 'pull', 'core'] },
  lower:    { name: 'Lower Body', slots: ['legs', 'legs', 'core', 'legs', 'cardio', 'legs', 'legs', 'core'] },
  core:     { name: 'Core', slots: ['core', 'core', 'cardio', 'core', 'core', 'pull', 'core', 'cardio'] },
  hiit:     { name: 'Cardio', slots: ['cardio', 'legs', 'cardio', 'push', 'cardio', 'core', 'cardio', 'legs'] },
  mobility: { name: 'Stretch', slots: ['mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility'] }
};
const LEVELS = {
  beginner:     { name: 'Beginner', diff: 1, mult: 0.75, rest: 45 },
  intermediate: { name: 'Intermediate', diff: 2, mult: 1, rest: 35 },
  advanced:     { name: 'Advanced', diff: 3, mult: 1.3, rest: 25 }
};
const MIX_WORDS = ['Daybreak', 'Solstice', 'Equinox', 'Zenith', 'Meridian', 'Afterglow', 'Dusk', 'Twilight', 'Lunar', 'Aurora', 'Nightfall', 'Starlight', 'Horizon', 'Eclipse', 'Halcyon', 'First Light'];

const SLEEP_TIPS = [
  'Dim the lights an hour before bed. Low light tells your body to start making melatonin, the sleep hormone.',
  'Wake up at the same time every day, including weekends. It helps your body clock and your sleep.',
  'A cool bedroom helps you sleep. Aim for about 18°C / 65°F.',
  'Caffeine stays in your body for hours. Try to finish your last coffee before 2pm.',
  'Alcohol can make you fall asleep faster, but it wakes you more during the night. Nights without alcohol usually mean better sleep.',
  'Phone on the far side of the room. Read something on paper instead.',
  'Get daylight in your eyes within an hour of waking to set your body clock.',
  'Can\'t sleep after 20 minutes? Get up, do something dull in dim light, and try again.'
];
const FUEL_TIPS = [
  'Swap the afternoon biscuit for a handful of nuts and an apple. They keep you full for longer.',
  'Build plates by halves: half veg, a quarter protein, a quarter smart carbs.',
  'Thirst can feel like hunger. Drink a glass of water and wait ten minutes.',
  'Frozen veg counts as a serving, and it keeps for months.',
  'Protein at breakfast (eggs, yoghurt, beans on toast) helps reduce cravings later in the day.',
  'Sparkling water with lemon or lime is a good swap for fizzy drinks, without the sugar.',
  'Different coloured fruit and veg have different nutrients. Aim for three colours a meal.',
  'Cook a double batch at dinner, so tomorrow\'s lunch is ready.'
];
const MOCKTAILS = [
  { name: 'Palm Springs Spritz', how: 'Soda water, a splash of grapefruit, rosemary sprig, lots of ice.', a: '#f2c38a', b: '#e39aa8' },
  { name: 'Teak Old Fashioned', how: 'Cold-brew black tea, a little maple syrup, orange peel, one big ice cube.', a: '#7a4d2e', b: '#f29c8a' },
  { name: 'Mint Condition', how: 'Muddled mint and lime, ginger beer, crushed ice.', a: '#a9c79a', b: '#8fc9c0' },
  { name: 'Sputnik Sour', how: 'Lemon, a little honey, aquafaba foam, soda top.', a: '#edeef2', b: '#f2c38a' },
  { name: 'Blue Lagoon Lounge', how: 'Butterfly pea tea, tonic, squeeze of lemon — watch it change colour.', a: '#2b2f5e', b: '#9db5e6' }
];
const URGE_PROMPTS = [
  'Notice where you feel the craving in your body, for example your chest, hands or stomach.',
  'Cravings usually get stronger, peak, then fade within 15 to 20 minutes.',
  'Breathe in for 4 seconds. Hold for 4. Breathe out slowly for 6.',
  'Ask yourself what you need right now: rest, quiet, company, food, or a break.',
  'Think about tomorrow morning: a clear head and better sleep.',
  'You don\'t have to do anything with the craving. Keep breathing until it fades.'
];

/* ---- Alcohol: evidence-based tools ---- */
/* wine pours in Australian standard drinks (10g alcohol), at about 13% */
const WINE_POURS = [
  { name: 'Small glass', ml: 100, std: 1 },
  { name: 'Standard glass', ml: 150, std: 1.5 },
  { name: 'Large glass', ml: 250, std: 2.5 },
  { name: 'Bottle', ml: 750, std: 7.5 }
];
/* what was going on when you drank (for spotting patterns) */
const TRIGGERS = [
  { id: 'stress', name: 'Stressed' },
  { id: 'habit', name: 'Habit / time of day' },
  { id: 'unwind', name: 'Switching off from work' },
  { id: 'reward', name: 'Treating myself' },
  { id: 'social', name: 'Social' },
  { id: 'bored', name: 'Bored' },
  { id: 'lonely', name: 'Lonely' },
  { id: 'tired', name: 'Tired or hungry' }
];
/* craving help: what the drink is doing for you, and other ways to get it */
const NEEDS = [
  { id: 'unwind', name: 'Switch off from work', swaps: ['Hot shower and comfy clothes: a clear "work is over" signal', 'A 10-minute walk outside, no phone', 'An alcohol-free drink in your favourite wine glass'] },
  { id: 'stress', name: 'Calm down', swaps: ['Three minutes of slow breathing', 'Write down what\'s on your mind, then close the notebook', 'A short workout or stretch to burn off the tension'] },
  { id: 'reward', name: 'Treat myself', swaps: ['A really good dessert, cheese or dark chocolate', 'Put tonight\'s wine money toward something you want', 'A bath, a good album or an episode you\'ve been saving'] },
  { id: 'habit', name: 'Just habit', swaps: ['Change the routine: a different room, a different glass', 'Make dinner first. Cravings drop once you\'ve eaten', 'Wait 20 minutes. Most cravings pass on their own'] },
  { id: 'bored', name: 'Something to do', swaps: ['Cook something new', '20 minutes on a hobby: music, drawing, a puzzle', 'Tidy one small thing, like a drawer or your desk'] },
  { id: 'lonely', name: 'Company', swaps: ['Text or call someone you like', 'Walk to a café, park or the shops', 'Join an online group, like Daybreak\'s community'] },
  { id: 'tired', name: 'Rest or food', swaps: ['Eat a proper meal or snack now', 'A cup of tea and an early night', 'Lie down for 15 minutes with the lights low'] }
];
/* if-then plans (implementation intentions) */
const PLAN_PRESETS = [
  { when: 'I get home from work', then: 'change clothes and make a sparkling water before anything else' },
  { when: 'I feel stressed in the evening', then: 'go for a 10-minute walk first' },
  { when: 'I start cooking dinner', then: 'pour an alcohol-free drink into my wine glass' },
  { when: 'it\'s Friday or Saturday night', then: 'decide my number before the first glass' },
  { when: 'I\'ve finished my glass', then: 'put the bottle away and make a tea' },
  { when: 'someone offers me a top-up', then: 'say "I\'m good, thanks" and ask for water' }
];
const ALCOHOL_TIPS = [
  'Don\'t keep wine at home on weeknights. If it isn\'t there, it\'s much easier not to drink it.',
  'Buy single bottles, not a case. A full rack makes the next bottle feel free.',
  'Use a smaller glass and pour 100ml. That\'s one standard drink of wine.',
  'Eat before your first drink. Drinking on an empty stomach makes the next glass easier.',
  'Alternate every drink with a glass of water.',
  'Start later. Pushing your first drink back an hour often means one fewer.',
  'Decide your number before you start, and tell someone.',
  'Put the bottle back in the fridge after you pour. You\'re less likely to top up if you can\'t see it.',
  'Plan your alcohol-free days at the start of the week, not on the night.',
  'A heavier night isn\'t failure. Notice what led to it and plan for that moment next time.'
];
