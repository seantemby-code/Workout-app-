/* Static content: exercise library, categories, tips */
const CATS = {
  push:     { name: 'Push',     color: 'var(--orange)',  hex: '#d9622b' },
  pull:     { name: 'Pull',     color: 'var(--teal)',    hex: '#2f9a8f' },
  legs:     { name: 'Legs',     color: 'var(--mustard)', hex: '#e8a93a' },
  core:     { name: 'Core',     color: 'var(--rose)',    hex: '#cf5d4f' },
  cardio:   { name: 'Cardio',   color: 'var(--olive)',   hex: '#9aa63f' },
  mobility: { name: 'Mobility', color: 'var(--sky)',     hex: '#79b1c2' }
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
  { id: 'shadow_box', name: 'Shadow Boxing', cat: 'cardio', diff: 1, type: 'time', base: 45, cue: 'Guard up, bounce, throw crisp jabs and crosses. Pretend the band is playing.' },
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
  hiit:     { name: 'HIIT', slots: ['cardio', 'legs', 'cardio', 'push', 'cardio', 'core', 'cardio', 'legs'] },
  mobility: { name: 'Stretch', slots: ['mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility', 'mobility'] }
};
const LEVELS = {
  beginner:     { name: 'Beginner', diff: 1, mult: 0.75, rest: 45 },
  intermediate: { name: 'Intermediate', diff: 2, mult: 1, rest: 35 },
  advanced:     { name: 'Advanced', diff: 3, mult: 1.3, rest: 25 }
};
const MIX_WORDS = ['Atomic', 'Sputnik', 'Palm Springs', 'Teak & Steel', 'Boomerang', 'Starburst', 'Jet Age', 'Lounge Room', 'Hi-Fi', 'Moonlight', 'Copper', 'Saturday', 'Satellite', 'Sunset Strip', 'Bossa Nova', 'Space Age'];

const SLEEP_TIPS = [
  'Dim the lights an hour before bed — your brain reads it as sunset and starts making melatonin.',
  'Keep the same wake-up time on weekends. Consistency beats a lie-in.',
  'Cool room, warm feet. Aim for about 18°C / 65°F.',
  'Caffeine has a long tail: try to finish your last coffee before 2pm.',
  'Alcohol knocks you out but fragments deep sleep. A dry night is a better night.',
  'Phone on the far side of the room. Read something on paper instead.',
  'Get daylight in your eyes within an hour of waking to set your body clock.',
  'Can\'t sleep after 20 minutes? Get up, do something dull in dim light, and try again.'
];
const FUEL_TIPS = [
  'Swap the afternoon biscuit for a handful of nuts and an apple — fibre plus fat keeps you full longer.',
  'Build plates by halves: half veg, a quarter protein, a quarter smart carbs.',
  'Thirsty often masquerades as hungry. Have a glass of water and wait ten minutes.',
  'Frozen veg counts. It\'s picked at peak ripeness and saves you a shop.',
  'Protein at breakfast helps steady cravings all day — eggs, yoghurt, beans on toast.',
  'Sparkling water with citrus scratches the soda itch without the sugar.',
  'Eat the rainbow: each colour brings different nutrients. Aim for three colours a meal.',
  'Cook once, eat twice. Make a double batch and lunch is sorted.'
];
const MOCKTAILS = [
  { name: 'Palm Springs Spritz', how: 'Soda water, a splash of grapefruit, rosemary sprig, lots of ice.', a: '#e8a93a', b: '#cf5d4f' },
  { name: 'Teak Old Fashioned', how: 'Cold-brew black tea, a little maple syrup, orange peel, one big ice cube.', a: '#7a4d2e', b: '#d9622b' },
  { name: 'Mint Condition', how: 'Muddled mint and lime, ginger beer, crushed ice.', a: '#9aa63f', b: '#2f9a8f' },
  { name: 'Sputnik Sour', how: 'Lemon, a little honey, aquafaba foam, soda top.', a: '#f4ecdc', b: '#e8a93a' },
  { name: 'Blue Lagoon Lounge', how: 'Butterfly pea tea, tonic, squeeze of lemon — watch it change colour.', a: '#26465c', b: '#79b1c2' }
];
const URGE_PROMPTS = [
  'Notice where the craving sits in your body. Is it tight, warm, restless?',
  'Cravings rise, peak and fall like a wave — usually within 15 to 20 minutes.',
  'Breathe in for four. Hold for four. Out slowly for six.',
  'What do you actually need right now — rest, company, a reward, a break?',
  'Picture tomorrow morning: clear head, good sleep, a streak still alive.',
  'You don\'t have to fight the wave. Just ride it until it passes.'
];
