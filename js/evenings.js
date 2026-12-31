/* Evening cards: for drinking alone out of loneliness, habit or boredom.
   Pick what is pulling you, get dealt 3 things to try, guess how good it will be, then rate it.
   - Swapping in another activity: behaviour substitution / behavioural activation
   - Guess, then rate: a behavioural experiment, so your own results do the convincing
   - Points are for trying a card, whether or not you also drank, so honesty never costs anything
   Also here: the "is it safe to cut down?" check, your people, and the evidence page. */
(() => {
  const S = () => Store.state;
  const WHY = {
    lonely: { name: 'Lonely', sub: 'I want company', head: 'Lonely' },
    habit: { name: 'Habit', sub: 'It is just what I do at this time', head: 'Habit' },
    bored: { name: 'Bored', sub: 'There is nothing to do', head: 'Bored' }
  };
  /* ids are saved in people's data: don't rename them. people: true = offers your saved people */
  const CARDS = [
    { id: 'l1', kind: 'people', why: 'lonely', name: 'Two-line text', how: 'Text someone you haven\'t spoken to in a while. Two lines is plenty.', mins: 5, people: true },
    { id: 'l2', kind: 'people', why: 'lonely', name: 'Ten-minute call', how: 'Ring someone while you cook or tidy. Say up front you\'ve only got ten minutes.', mins: 10, people: true },
    { id: 'l3', kind: 'people', why: 'lonely', name: 'Be around people', how: 'Take a book to a café, library or food court. You don\'t have to talk to anyone.', mins: 45 },
    { id: 'l4', kind: 'people', why: 'lonely', name: 'Book a thing', how: 'Find one class, club, trivia night or volunteer shift this week and sign up now.', mins: 15 },
    { id: 'l5', kind: 'people', why: 'lonely', name: 'Same show, two couches', how: 'Ask someone to watch the same episode tonight, and message each other through it.', mins: 45, people: true },
    { id: 'l6', kind: 'people', why: 'lonely', name: 'Voice memo', how: 'Send someone a one-minute voice message about the best or silliest part of your day.', mins: 5, people: true },
    { id: 'l7', kind: 'move', why: 'lonely', name: 'Say hi to a dog', how: 'Walk where the dog walkers go. Say hello to at least one dog, and its human.', mins: 25 },
    { id: 'l8', kind: 'people', why: 'lonely', name: 'Find your lot', how: 'Join one online group for something you like, or Daybreak for others cutting down. Post one hello.', mins: 15 },
    { id: 'h1', kind: 'make', why: 'habit', name: 'Same glass, new drink', how: 'Keep the ritual: your best glass, ice, something fizzy, a slice of citrus. Sit where you usually sit.', mins: 10 },
    { id: 'h2', kind: 'rest', why: 'habit', name: 'Swap seats', how: 'Spend the evening in a different spot. Move the lamp, the blanket and your phone charger there too.', mins: 10 },
    { id: 'h3', kind: 'make', why: 'habit', name: 'Dinner first', how: 'Eat a proper dinner now, before you decide anything about a drink.', mins: 30 },
    { id: 'h4', kind: 'rest', why: 'habit', name: 'Work is over', how: 'Shower, comfy clothes, one song played loud. That is the new signal that the day is done.', mins: 15 },
    { id: 'h5', kind: 'move', why: 'habit', name: 'Out at drink o\'clock', how: 'Be out of the house at the time you\'d normally pour. Any walk or errand that isn\'t the bottle shop.', mins: 20 },
    { id: 'h6', kind: 'make', why: 'habit', name: 'Fancy tea', how: 'Make tea or hot chocolate as if a guest was coming. Nice cup, a plate, something small to eat.', mins: 15 },
    { id: 'h7', kind: 'rest', why: 'habit', name: 'Make it awkward', how: 'Put anything you\'re not having tonight somewhere annoying: a high cupboard, the garage, the back of the shed.', mins: 5 },
    { id: 'h8', kind: 'rest', why: 'habit', name: 'Early night', how: 'Fresh sheets or a clean pillowcase, phone in another room, and a book in bed.', mins: 30 },
    { id: 'b1', kind: 'make', why: 'bored', name: 'Mystery dinner', how: 'Cook something you\'ve never made, using at least one thing hiding in your cupboard.', mins: 45 },
    { id: 'b2', kind: 'move', why: 'bored', name: 'One-song dance', how: 'Loudest song you love, curtains optional. You\'re allowed to stop after one.', mins: 5 },
    { id: 'b3', kind: 'play', why: 'bored', name: 'Learn a trick', how: 'Pick one useless skill, like a card shuffle, a whistle or a paper crane, and learn it from a video.', mins: 20 },
    { id: 'b4', kind: 'play', why: 'bored', name: 'Game on', how: 'Play something that needs both hands: a video game, a jigsaw, a puzzle book, an instrument.', mins: 45 },
    { id: 'b5', kind: 'move', why: 'bored', name: 'Photo walk', how: 'Go outside and take five photos of one colour. Choose the colour before you leave.', mins: 25 },
    { id: 'b6', kind: 'make', why: 'bored', name: 'Bad drawing', how: 'Draw the thing in front of you, badly, on purpose. Give it a serious title.', mins: 15 },
    { id: 'b7', kind: 'rest', why: 'bored', name: 'One drawer', how: 'Empty one drawer. Keep, bin, give away. Stop when that drawer is done.', mins: 15 },
    { id: 'b8', kind: 'play', why: 'bored', name: 'The saved list', how: 'Watch, read or listen to the thing you keep saving for later. Tonight is later.', mins: 60 },
    { id: 'l9', kind: 'make', why: 'lonely', name: 'Cook for two', how: 'Make double. Offer some to a neighbour or a workmate, or freeze it for a rough night.', mins: 45 },
    { id: 'l10', kind: 'move', why: 'lonely', name: 'Walk and talk', how: 'Ring someone and walk while you chat. Go home when you hang up.', mins: 20, people: true, call: true },
    { id: 'l11', kind: 'play', why: 'lonely', name: 'Player two', how: 'Play something online with other people: a co-op game, chess, a word game with a friend.', mins: 30 },
    { id: 'h9', kind: 'move', why: 'habit', name: 'One stop early', how: 'Get off a stop early or take the long way. Arrive with your head already somewhere else.', mins: 20 },
    { id: 'h10', kind: 'play', why: 'habit', name: 'Play first', how: 'Twenty minutes of a game, puzzle or book before anything gets poured.', mins: 20 },
    { id: 'h11', kind: 'people', why: 'habit', name: 'Same time call', how: 'Call someone at the time you\'d normally pour. Ask if they\'d like to make it a weekly thing.', mins: 15, people: true, call: true },
    { id: 'b9', kind: 'make', why: 'bored', name: 'Fix one thing', how: 'The wobbly chair, the missing button, the squeaky door. Pick one and finish it.', mins: 25 },
    { id: 'b10', kind: 'move', why: 'bored', name: 'Stretch and story', how: 'Lie on the floor and stretch through one podcast episode or audiobook chapter.', mins: 25 },
    { id: 'b11', kind: 'play', why: 'bored', name: 'Soundtrack', how: 'Build a ten-song playlist for a very specific film that doesn\'t exist.', mins: 25 },
    { id: 'b12', kind: 'people', why: 'bored', name: 'Silly question', how: 'Text two people the same ridiculous question. Compare the answers.', mins: 10, people: true },
    /* bonus: lock n opens after n weekly challenges */
    { id: 'x1', lock: 1, kind: 'move', why: 'bored', name: 'Golden hour', how: 'Look up tonight\'s sunset time and be somewhere with a view for it.', mins: 40 },
    { id: 'x2', lock: 2, kind: 'people', why: 'lonely', name: 'Real postcard', how: 'Write someone an actual postcard or letter. Post it tomorrow.', mins: 20 },
    { id: 'x3', lock: 3, kind: 'play', why: 'habit', name: 'Blanket fort', how: 'Build it properly. Lamp, snacks, film. You\'re never too old.', mins: 60 },
    { id: 'x4', lock: 4, kind: 'make', why: 'bored', name: 'Midnight feast at 8', how: 'Make a snack plate far too fancy for one person. That is the point.', mins: 25 },
    { id: 'x5', lock: 5, kind: 'move', why: 'lonely', name: 'Tourist at home', how: 'Visit one place in your own town you\'ve never been to. Take the photo.', mins: 60 },
    { id: 'x6', lock: 6, kind: 'make', why: 'habit', name: 'Signature drink', how: 'Invent your own alcohol-free drink. Name it, garnish it, write the recipe down.', mins: 20 }
  ];
  const TEXTS = [
    'Hey! You popped into my head today. How are you going?',
    'Random hello from me. What\'s the best thing you\'ve watched lately?',
    'Hi! It\'s been too long. Want to get a coffee or go for a walk this week?'
  ];
  const KIND = { make: 'Making', move: 'Moving', play: 'Games and stories', people: 'People' };
  const wins = () => Object.keys(S().awards).filter(k => k.startsWith('chal:')).length;
  const open = () => CARDS.filter(c => !c.lock || c.lock <= wins());
  /* this week's challenge: one card from each of three kinds */
  function challenge(w = U.weekStart()) {
    const ks = Object.keys(KIND), skip = U.hash('chal' + w) % ks.length, days = U.weekDays(w);
    const done = new Set(rated().filter(e => days.includes(e.date)).map(e => card(e.card).kind));
    const list = ks.filter((_, i) => i !== skip).map(k => ({ k, name: KIND[k], done: done.has(k) }));
    return { list, left: list.filter(x => !x.done), won: !!S().awards[`chal:${w}`] };
  }
  const card = id => CARDS.find(c => c.id === id);
  const log = () => S().evenings || (S().evenings = []);
  const people = () => S().people || (S().people = []);
  const rated = () => log().filter(e => card(e.card) && e.actual);
  const tried = () => new Set(rated().map(e => e.card));
  const one = a => (Math.round(U.avg(a) * 10) / 10).toString();
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const telSafe = p => String(p || '').replace(/[^\d+]/g, '');
  /* the card in play; quietly dropped after 2 days */
  const active = () => {
    const a = S().eveningNow;
    return a && card(a.card) && Date.now() - a.ts < 48 * 3600e3 ? a : null;
  };
  const avgFor = id => { const r = rated().filter(e => e.card === id); return r.length ? U.avg(r.map(e => e.actual)) : 0; };

  /* 3 cards: one that has worked for you (7+), then ones you haven't tried */
  function deal(why, avoid = []) {
    const suit = open().filter(c => c.why === why), done = tried();
    let pool = suit.filter(c => !avoid.includes(c.id));
    if (pool.length < 3) pool = suit;
    const fav = U.shuffle(pool.filter(c => avgFor(c.id) >= 7)).slice(0, 1);
    const rest = U.shuffle(pool.filter(c => !fav.includes(c)));
    const fresh = [...rest.filter(c => !done.has(c.id)), ...rest.filter(c => done.has(c.id))];
    // make sure one card helps with this week's challenge
    const need = challenge().left.map(x => x.k), hand = [...fav, ...fresh].slice(0, 3);
    if (need.length && !hand.some(c => need.includes(c.kind))) { const h = fresh.find(c => need.includes(c.kind)); if (h) hand[2] = h; }
    return hand.map(c => c.id);
  }

  const scale = id => `<div class="scale" id="${id}" role="group" aria-label="From 1 to 10">${Array.from({ length: 10 }, (_, i) => `<button data-v="${i + 1}">${i + 1}</button>`).join('')}</div>
    <div class="scale-ends"><span>1 = awful</span><span>10 = loved it</span></div>`;
  const face = (c, extra = '') => `<span class="ecard-top"><span>${WHY[c.why].head}</span><span>${c.mins} min</span></span><span class="ecard-name">${c.name}</span><span class="ecard-how">${c.how}</span>${extra}`;

  function peopleBox(c) {
    if (!c.people) return '';
    const w = S().wayHome || {}, list = [...people()], call = c.id === 'l2' || c.call;
    // the support person from Way home counts too
    if (telSafe(w.contactPhone) && !list.some(p => telSafe(p.phone) === telSafe(w.contactPhone))) list.push({ name: w.contactName || 'Your support person', phone: w.contactPhone });
    const msg = c.id === 'l5' ? 'Hey! Want to watch the same thing tonight and message through it? You pick the show.' : TEXTS[U.hash(U.today()) % TEXTS.length];
    return `<div class="label">Your people</div>
      ${list.length ? `<div class="list">${list.map(p => {
        const n = telSafe(p.phone);
        return `<div class="item compact"><span class="grow t">${U.esc(p.name)}</span>${n ? `<a class="btn sm secondary" href="${call ? `tel:${n}` : `sms:${n}?&body=${encodeURIComponent(msg)}`}">${call ? 'Call' : 'Text'}</a>` : ''}</div>`;
      }).join('')}</div>${call ? '' : `<p class="fine" style="margin-top:6px">Opens with: "${msg}" You can change it before you send.</p>`}`
      : '<p class="small muted">Add two or three people you\'d be glad to hear from. They\'ll be one tap away next time.</p>'}
      <button class="link-btn" data-act="evPeople">${list.length ? 'Edit your people' : 'Add someone'}</button>`;
  }

  /* ---------- play ---------- */
  App.act.evDeal = () => {
    if (active()) return App.act.evOpen();
    const body = UI.sheet(`<h2>What's pulling you tonight?</h2><p class="muted">Pick the closest one. You'll get three things to try.</p>
      <div class="stack" style="margin-top:16px">${Object.entries(WHY).map(([k, w]) => `<button class="btn block secondary ev-why" data-w="${k}"><span>${w.name}</span><small>${w.sub}</small></button>`).join('')}</div>
      <button class="link-btn" style="width:100%;margin-top:8px" data-act="urge">It's a strong craving right now</button>`);
    body.querySelectorAll('[data-w]').forEach(b => b.onclick = () => hand(body, b.dataset.w, deal(b.dataset.w)));
  };

  function hand(body, why, ids) {
    const done = tried();
    body.innerHTML = `<h2>Pick a card</h2><p class="muted">Whichever one annoys you least is fine.</p>
      <div class="ehand">${ids.map((id, i) => { const c = card(id), a = avgFor(id); return `<button class="ecard" style="--i:${i}" data-c="${id}">${face(c, `<span class="ecard-tag">${a >= 7 ? `Worked before: you gave it ${one([a])}` : done.has(id) ? 'Tried before' : 'New to you'}</span>`)}</button>`; }).join('')}</div>
      <button class="btn block secondary" style="margin-top:14px" id="ev-again">Deal again</button>
      <button class="link-btn" style="width:100%;margin-top:4px" data-act="closeSheet">Not tonight</button>`;
    body.querySelectorAll('[data-c]').forEach(b => b.onclick = () => guess(body, why, b.dataset.c));
    body.querySelector('#ev-again').onclick = () => hand(body, why, deal(why, ids));
    U.buzz(20);
  }

  function guess(body, why, id) {
    body.innerHTML = `<div class="ecard flat">${face(card(id))}</div>
      <h2 style="margin-top:18px">How good do you think it will be?</h2><p class="muted">Your honest guess. Low is fine. Afterwards you'll see if you were right.</p>
      <div style="margin-top:14px">${scale('ev-guess')}</div>`;
    body.querySelectorAll('#ev-guess button').forEach(b => b.onclick = () => {
      S().eveningNow = { ts: Date.now(), date: U.today(), why, card: id, expect: +b.dataset.v };
      Store.save(); App.refresh(); App.act.evOpen();
    });
  }

  App.act.evOpen = () => {
    const a = active(); if (!a) return App.act.evDeal();
    const c = card(a.card);
    const body = UI.sheet(`<div class="ecard flat">${face(c)}</div>${peopleBox(c)}
      <p class="small muted" style="margin-top:14px">Your guess: ${a.expect} out of 10. Give it a go, then come back.</p>
      <button class="btn block" style="margin-top:14px" id="ev-did">I tried it</button>
      <button class="btn block secondary" style="margin-top:8px" data-act="closeSheet">Come back later</button>
      <button class="link-btn" style="width:100%;margin-top:4px" id="ev-drop">Didn't happen. Put it back</button>`);
    body.querySelector('#ev-drop').onclick = () => { S().eveningNow = null; Store.save(); UI.closeSheet(); App.refresh(); UI.toast('Back in the deck. No points lost.'); };
    body.querySelector('#ev-did').onclick = () => {
      body.innerHTML = `<h2>How good was it really?</h2><p class="muted">${c.name}. A low score is useful too: it won't be dealt as a favourite.</p>
        <div style="margin-top:14px">${scale('ev-actual')}</div>`;
      body.querySelectorAll('#ev-actual button').forEach(b => b.onclick = () => finish(body, a, +b.dataset.v));
    };
  };

  function finish(body, a, actual) {
    const isNew = !tried().has(a.card), n = log().filter(e => e.date === a.date).length;
    log().push({ ...a, actual, doneTs: Date.now() });
    S().eveningNow = null;
    if (n < 2) Game.award(`evening:${a.date}:${n}`, 20, 'Tried an evening card');
    const before = wins(), ch = challenge(U.weekStart(a.date));
    if (!ch.left.length) Game.award(`chal:${U.weekStart(a.date)}`, 60, 'Weekly challenge done');
    const bonus = wins() > before && CARDS.find(c => c.lock === wins());
    App.commit();
    const d = actual - a.expect;
    body.innerHTML = `<h2>${d > 0 ? 'Better than you guessed' : d === 0 ? 'You called it' : 'Not one of the greats'}</h2>
      ${bars(a.expect, actual)}
      <p class="muted" style="margin-top:12px">${d > 0 ? 'Worth remembering next time your brain says it won\'t help.' : d === 0 ? 'Good guess. Now you know what this one gives you.' : 'That is what trying things is for. Next time, try a different card.'}</p>
      ${wins() > before ? `<div class="note-card" style="margin-top:12px"><b>Weekly challenge done. +60 XP</b>${bonus ? `New card unlocked: ${bonus.name}.` : 'Nicely done.'}</div>` : ch.left.length ? `<p class="small" style="margin-top:8px">This week's challenge, still to go: ${ch.left.map(x => x.name.toLowerCase()).join(', ')}.</p>` : ''}
      <p class="small" style="margin-top:8px"><b>${tried().size} of ${CARDS.length}</b> cards tried${isNew ? '. That was a new one.' : '.'}</p>
      <button class="btn block" style="margin-top:16px" data-act="closeSheet">Done</button>`;
    U.buzz([30, 40, 30]);
  }
  const bars = (g, r) => `<div class="ebars">${[['You guessed', g], ['It was', r]].map(([k, v], i) => `<div><span>${k}</span><span class="track"><i class="${i ? 'real' : ''}" style="width:${v * 10}%"></i></span><b>${v}</b></div>`).join('')}</div>`;

  /* ---------- your people ---------- */
  App.act.evPeople = () => {
    const back = () => active() ? App.act.evOpen() : UI.closeSheet();
    const body = UI.sheet(`<h2>Your people</h2><p class="muted">People you'd be glad to hear from. In studies, people guessed too low about how much a surprise hello is appreciated.</p>
      ${people().length ? `<div class="list" style="margin-top:14px">${people().map(p => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${U.esc(p.name)}</span><span class="s" style="display:block">${U.esc(p.phone)}</span></span><button class="icon-btn" data-del="${U.esc(p.id)}" aria-label="Remove ${U.esc(p.name)}">${I.trash}</button></div>`).join('')}</div>` : ''}
      <div class="grid2" style="margin-top:14px"><label class="field"><span>Name</span><input class="input" id="ev-name" maxlength="30" autocomplete="off"></label>
      <label class="field"><span>Phone</span><input class="input" id="ev-phone" type="tel" maxlength="20" autocomplete="off"></label></div>
      <button class="btn block secondary" style="margin-top:12px" id="ev-add">Add</button>
      <button class="btn block" style="margin-top:8px" id="ev-ok">Done</button>
      <p class="fine" style="margin-top:10px">Saved on this phone only. Nobody is contacted unless you press send.</p>`);
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { S().people = people().filter(p => p.id !== b.dataset.del); Store.save(); App.act.evPeople(); });
    const add = () => {
      const name = body.querySelector('#ev-name').value.trim(), phone = body.querySelector('#ev-phone').value.trim();
      if (!name && !phone) return true;
      if (!name || !telSafe(phone)) { UI.toast('Add a name and a phone number'); return false; }
      people().push({ id: U.uid(), name, phone }); Store.save(); return true;
    };
    body.querySelector('#ev-add').onclick = () => { if (add()) App.act.evPeople(); };
    body.querySelector('#ev-ok').onclick = () => { if (add()) { App.refresh(); back(); } };
  };

  /* ---------- is it safe to cut down? ---------- */
  const ASK = [
    'When you go without a drink, do you get shaky, sweaty, sick or very anxious?',
    'Do you ever need a drink in the morning to feel steady?',
    'Have you ever had a seizure, seen things that weren\'t there, or been badly confused when you stopped or cut down?',
    'Do you drink about a bottle of wine (7 or more standard drinks) on most days?'
  ];
  App.act.evSafety = () => {
    const ans = {};
    const body = UI.sheet(`<h2>Is it safe to cut down?</h2><p class="muted">For most people, yes. But if your body has got used to alcohol, stopping suddenly can be dangerous. Four quick questions.</p>
      ${ASK.map((t, i) => `<div style="margin-top:18px"><p style="font-weight:700;margin-bottom:8px" id="ev-q${i}">${t}</p><div class="seg" role="group" aria-labelledby="ev-q${i}" data-q="${i}"><button data-v="0">No</button><button data-v="1">Yes</button></div></div>`).join('')}
      <button class="btn block" style="margin-top:20px" id="ev-check">See my answer</button>
      <p class="fine" style="margin-top:10px">This is a prompt to get advice, not a diagnosis. Answers stay on this phone.</p>`);
    body.querySelectorAll('[data-q] button').forEach(b => b.onclick = () => {
      ans[b.parentNode.dataset.q] = +b.dataset.v;
      b.parentNode.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    });
    body.querySelector('#ev-check').onclick = () => {
      if (Object.keys(ans).length < ASK.length) return UI.toast('Answer all four first');
      const risk = Object.values(ans).some(Boolean), signs = !!(ans[0] || ans[1] || ans[2]);
      S().safety = { date: U.today(), risk, cleared: false, answers: ASK.map((_, i) => !!ans[i]) };
      if (risk && S().mode === 'normal') App.ready.start();
      Store.save(); App.refresh();
      body.innerHTML = risk && !signs
        ? `<h2>Go gradually, not suddenly</h2><p style="margin-top:8px">No warning signs, but at this amount your body may be used to alcohol, so <b>don't stop suddenly or skip straight to alcohol-free days</b>. Small weekly steps are the safer way to do it. Medical advice is the safest start, whenever you want it.</p>${emergency}<button class="btn block" style="margin-top:16px" id="ev-next">What to do next</button>`
        : risk
        ? `<h2>Talk to a doctor before you cut down</h2><p style="margin-top:8px">You said yes to at least one. Your body may be used to alcohol, so <b>don't stop suddenly or plan alcohol-free days yet</b>. A GP can help you do it safely, often at home.</p>${S().mode === 'ready' ? '<p style="margin-top:8px">The app is now in <b>Getting ready</b>: limits and alcohol-free goals are paused.</p>' : ''}${helpLinks()}<button class="btn block" style="margin-top:16px" id="ev-next">What to do next</button>`
        : `<h2>No warning signs in your answers</h2><p style="margin-top:8px">Cutting down at your own pace should be fine. If you ever get shaky, sweaty or sick when you skip a drink, stop cutting down and talk to a doctor.</p>${emergency}<button class="btn block" style="margin-top:16px" data-act="closeSheet">OK</button>`;
      const nx = body.querySelector('#ev-next'); if (nx) nx.onclick = () => { UI.closeSheet(); App.go('ready'); };
    };
  };
  const emergency = '<div class="note-card" style="margin-top:14px"><b>Emergency</b>A seizure, confusion, or seeing or hearing things that aren\'t there after stopping: call <a href="tel:000" style="font-weight:700;text-decoration:underline">000</a> straight away.</div>';
  const helpLinks = () => `${emergency}<div class="list" style="margin-top:12px">
    <a class="item compact" href="tel:1800250015"><span class="grow"><span class="t" style="display:block">Alcohol and Drug Hotline</span><span class="s" style="display:block">1800 250 015 · free, confidential, 24/7</span></span>${chev()}</a></div>`;
  function safetyCard() {
    if (S().mode === 'ready') return App.ready.card();
    if (S().mode === 'plan') return '';
    const x = S().safety;
    if (!x) return `<section class="sec"><button class="card row" style="width:100%;text-align:left" data-act="evSafety"><span class="grow"><span style="display:block;font-weight:700">First, is it safe to cut down?</span><span class="small muted" style="display:block">4 quick questions. Worth doing before anything else.</span></span>${chev()}</button></section>`;
    return '';
  }

  /* ---------- the page ---------- */
  App.views.evenings = () => {
    const r = rated(), done = tried(), a = active();
    const best = [...done].map(id => ({ c: card(id), v: avgFor(id) })).filter(x => x.v >= 6).sort((x, y) => y.v - x.v).slice(0, 3);
    const over = r.filter(e => e.actual > e.expect).length;
    return `<a class="back" href="#/sip">${I.back} Alcohol</a>
    <h1 style="margin:4px 0 4px">Evening cards</h1>
    <p class="muted">For when a drink is really about being lonely, bored, or just used to it.</p>
    ${safetyCard()}
    <section class="sec">${a ? nowCard(a) : `<button class="btn block" data-act="evDeal">${I.shuffle} Deal me three</button>`}</section>
    <section class="sec"><div class="sec-head"><h2>This week's challenge</h2><span class="small muted">+60 XP</span></div><div class="list">${challenge().list.map(x => `<div class="item compact"><span class="check-done" style="opacity:${x.done ? 1 : .25}" role="img" aria-label="${x.done ? 'Done' : 'To do'}">${Art.sunCheck()}</span><span class="grow t">One "${x.name.toLowerCase()}" card</span></div>`).join('')}</div><p class="fine" style="margin-top:6px">${wins() < 6 ? `${challenge().won ? 'Done. A new one starts Monday.' : 'Finish it to unlock a bonus card.'} ${wins()} of 6 unlocked.` : 'All 6 bonus cards unlocked.'}</p></section>
    <section class="sec"><div class="sec-head"><h2>Guess and reality</h2></div><div class="card">
      ${r.length >= 3 ? `${bars(one(r.map(e => e.expect)), one(r.map(e => e.actual)))}<p class="small muted" style="margin-top:10px">${over} of ${r.length} cards turned out better than you guessed.</p>`
        : `<p class="small muted">Try ${3 - r.length} more card${3 - r.length === 1 ? '' : 's'} to see how your guesses compare with how the evenings really went.</p>`}</div></section>
    ${best.length ? `<section class="sec"><h2 style="margin-bottom:10px">What works for you</h2><div class="list">${best.map(x => `<div class="item compact"><span class="grow"><span class="t" style="display:block">${x.c.name}</span><span class="s" style="display:block">${WHY[x.c.why].name}</span></span><b>${one([x.v])}/10</b></div>`).join('')}</div></section>` : ''}
    <section class="sec"><div class="sec-head"><h2>Your deck</h2><span class="small muted">${done.size} of ${CARDS.length} tried</span></div>
      ${Object.entries(WHY).map(([k, w]) => `<div class="label">${w.name}</div><div class="edeck">${open().filter(c => c.why === k).map(c => `<span class="${done.has(c.id) ? 'on' : ''}">${c.name}${done.has(c.id) ? '<span class="sr"> (tried)</span>' : ''}</span>`).join('')}</div>`).join('')}</section>
    <section class="sec"><div class="list">
      <button class="item compact" data-act="evPeople"><span class="grow"><span class="t" style="display:block">Your people</span><span class="s" style="display:block">${people().length ? people().map(p => U.esc(p.name)).join(', ') : 'Who could you text on a lonely night?'}</span></span>${chev()}</button>
      <button class="item compact" data-act="evWhy"><span class="grow"><span class="t" style="display:block">Does this actually work?</span><span class="s" style="display:block">What the research says, including the weak bits</span></span>${chev()}</button>
      ${S().safety ? `<button class="item compact" data-act="evSafety"><span class="grow"><span class="t" style="display:block">Is it safe to cut down?</span><span class="s" style="display:block">Redo the 4 questions</span></span>${chev()}</button>` : ''}
    </div></section>`;
  };
  const nowCard = a => `<button class="ecard" data-act="evOpen">${face(card(a.card), `<span class="ecard-tag">In play. Tap when you've tried it</span>`)}</button>`;

  const EVIDENCE = [
    ['Moderate', 'Apps and online tools', 'Across 41 studies, people using digital tools drank about 23g less alcohol a week, roughly 2 standard drinks, than people given little or no help. Swapping in another activity and problem solving were linked with better results.', 'Cochrane review, 2017', 'https://www.cochranelibrary.com/cdsr/doi/10.1002/14651858.CD011479.pub2/full'],
    ['Promising', 'Filling evenings with other good things', 'Called behavioural activation. The studies are few and mostly small, so treat it as a good bet, not proof.', 'Systematic review, 2018', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6162964/'],
    ['Good', 'Reaching out', 'In experiments with over 5,900 people, they underestimated how much others liked hearing from them. This is about connection. It did not test drinking.', 'Liu and colleagues, 2022', 'https://pubmed.ncbi.nlm.nih.gov/35816566/'],
    ['Small effect', 'If-then plans', 'They cut weekly drinking a little, and worked better on paper than online. Try writing yours on a note on the fridge.', 'Meta-analysis, 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10087331/'],
    ['Untested', 'This card game', 'The pieces come from research, but nobody has tested this exact app. Your own guess-and-reality scores are the best evidence for you.', '', '']
  ];
  App.act.evWhy = () => UI.sheet(`<h2>Does this actually work?</h2><p class="muted">Honest version.</p>
    ${EVIDENCE.map(([g, t, d, s, u]) => `<div style="margin-top:18px"><div class="row between"><b>${t}</b><span class="egrade">${g}</span></div><p class="small" style="margin-top:4px">${d}</p>${u ? `<a class="small" style="color:var(--link);text-decoration:underline" href="${u}" target="_blank" rel="noopener">${s}</a>` : ''}</div>`).join('')}
    <button class="btn block" style="margin-top:20px" data-act="closeSheet">Close</button>`);

  App.evenings = {
    tried, safetyCard, helpLinks, ASK,
    /* one-tap texts to saved people, for other screens */
    textPeople(msg) {
      const l = people().filter(p => telSafe(p.phone));
      return l.length ? `<div class="label">Or text someone</div><div class="list">${l.slice(0, 4).map(p => `<div class="item compact"><span class="grow t">${U.esc(p.name)}</span><a class="btn sm secondary" href="sms:${telSafe(p.phone)}?&body=${encodeURIComponent(msg)}">Text</a></div>`).join('')}</div>` : '<button class="link-btn" style="margin-top:8px" data-act="evPeople">Add someone to text</button>';
    },
    /* Today: the card in play, or an offer from 3pm until one is done */
    today() {
      const a = active(); if (a) return `<section class="sec"><div class="sec-head"><h2>Tonight's card</h2></div>${nowCard(a)}</section>`;
      if (new Date().getHours() < 15 || log().some(e => e.date === U.today())) return '';
      return `<section class="sec"><button class="card row" style="width:100%;text-align:left" data-act="evDeal"><span class="grow"><span style="display:block;font-weight:700">Lonely, bored, or just used to it?</span><span class="small muted" style="display:block">Get dealt three things to try tonight</span></span>${chev()}</button></section>`;
    },
    link: () => `<a class="item compact" href="#/evenings">${Art.badge(I.shuffle, 'var(--move)')}<span class="grow"><span class="t" style="display:block">Evening cards</span><span class="s" style="display:block">For lonely, bored and habit drinks</span></span>${chev()}</a>`
  };
})();
