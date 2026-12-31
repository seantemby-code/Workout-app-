/* Food and supplements while cutting down.
   - Tonight's plate: 3 small food habits, with your own "did dinner first help?" numbers
   - Honest supplement list: what is worth it, what isn't, what is risky with alcohol */
(() => {
  const S = () => Store.state;
  const chev = () => I.right.replace('<svg', '<svg class="chev"');
  const f1 = n => (Math.round(n * 10) / 10).toString();
  const PLATE = [
    { id: 'snack', t: 'Afternoon snack', s: 'Around 4pm, before you\'re starving' },
    { id: 'dinner', t: 'Dinner before the first drink', s: 'A proper plate, not nibbles' },
    { id: 'water', t: 'A big glass of water or something fizzy', s: 'Before the first drink, and between drinks' }
  ];
  const plate = (d = U.today()) => (S().plate || (S().plate = {}))[d] || {};

  /* drinks on dinner-first days vs other plate days: only once there are 3 of each */
  function compare() {
    const g = { yes: [], no: [] };
    Object.entries(S().plate || {}).forEach(([d, p]) => { const n = S().drinks[d]; if (n !== undefined && Object.values(p).some(Boolean)) g[p.dinner ? 'yes' : 'no'].push(n); });
    return g.yes.length >= 3 && g.no.length >= 3 ? g : null;
  }

  const FOOD = [
    ['Eat dinner first', 'Food slows how fast alcohol gets into your blood and lowers the peak. It doesn\'t cancel the alcohol, but you\'re less likely to be hungry and pouring.'],
    ['Easy dinners that do the job', 'Something with protein, something filling, something green: eggs on wholegrain toast with spinach, lentil soup and bread, tuna pasta with peas, a frozen stir-fry with rice.'],
    ['Foods with vitamin B1', 'Heavy drinking runs B1 low. Find it in wholegrain bread, fortified cereal, Vegemite, pork, lentils, beans, nuts and seeds.'],
    ['Have the sweet thing', 'Sugar cravings are common when people drink less. Fruit, yoghurt, a hot chocolate or an ice block is a fine swap for now.'],
    ['Keep the glass, change what\'s in it', 'Soda water with citrus, kombucha, alcohol-free beer or iced tea. Check the label if you want zero: some kombucha has a little alcohol.'],
    ['Milk kefir as a snack', 'Filling, with some protein. It isn\'t proven to cut drinking. Choose milk kefir: water kefir and home brews can contain more alcohol.'],
    ['Go easy on late coffee', 'Caffeine after lunch can make you jittery and wreck sleep, and both make a drink more tempting.']
  ];
  const SUPPS = [
    ['Worth taking', 'Vitamin B1 (thiamine)', 'The one with real guideline support. Australian GP guidance is 100mg a day for people with alcohol dependence who are still drinking. Cheap at chemists and supermarkets. It protects your brain and nerves. It won\'t cut cravings or prevent withdrawal.', 'RACGP journal, 2024', 'https://www1.racgp.org.au/ajgp/2024/april/malnutrition-nutritional-deficiency-and-alcohol'],
    ['Optional', 'A basic multivitamin', 'Reasonable if you\'ve been skipping meals. Food does more. Avoid ones with high-dose vitamin A, which is hard on the liver alongside alcohol.'],
    ['Only if low', 'Magnesium', 'Heavy drinking can lower it, but guidance is to replace it when a blood test shows it\'s low. I found no good evidence that it helps you drink less. Nuts, beans and leafy greens have plenty.'],
    ['Not proven', 'NAC (N-acetylcysteine)', 'Small studies are mixed. A larger Australian trial is under way. Don\'t count on it yet.', 'Trial plan, 2025', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12421191/'],
    ['Not proven', 'Kudzu', 'A few small trials hint at fewer drinks. Study quality is unclear and products vary a lot.', 'Small trial, 2012', 'https://pubmed.ncbi.nlm.nih.gov/23070022/'],
    ['Skip it', 'Milk thistle, L-glutamine, "detox" and hangover pills', 'No good evidence they help you drink less, and milk thistle doesn\'t make drinking safe for your liver. Spend the money on dinner.']
  ];
  const AVOID = [
    ['Kava', 'Linked to liver damage, and alcohol adds to the risk.'],
    ['Valerian, melatonin, sleeping tablets and drowsy antihistamines', 'With alcohol they add to drowsiness, and some can slow your breathing.'],
    ['Someone else\'s Valium or similar', 'Dangerous with alcohol, even in small amounts.'],
    ['Phenibut, GHB or anything sold as "legal alcohol"', 'High risk of overdose and dependence.'],
    ['Extra paracetamol', 'Heavy drinking makes your liver more sensitive to it. Ask a pharmacist what\'s safe for you.']
  ];
  const ANTIDEP = [
    ['St John\'s wort, 5-HTP, tryptophan, SAMe', 'Often sold for mood. With many antidepressants they can cause a dangerous build-up of serotonin. Don\'t combine them.'],
    ['Ibuprofen, aspirin, naproxen', 'With common antidepressants (SSRIs) they raise the risk of bleeding, and alcohol adds to it. Ask a pharmacist first.'],
    ['Cough syrup with dextromethorphan', 'Can also clash. Ask before buying cold and flu medicines.'],
    ['Grapefruit', 'Affects some medicines, including sertraline. Use orange or lime in drinks.'],
    ['Your prescription itself', 'Keep taking it as prescribed. Don\'t skip doses to drink, or stop suddenly.']
  ];
  const row = (tag, t, d, s, u) => `<div class="gp-sec"><div class="row between"><b>${t}</b>${tag ? `<span class="egrade">${tag}</span>` : ''}</div><p class="small">${d}</p>${u ? `<a class="small" style="color:var(--link);text-decoration:underline" href="${u}" target="_blank" rel="noopener">${s}</a>` : ''}</div>`;

  App.views.nourish = () => {
    const p = plate(), c = compare();
    return `<a class="back" href="#/sip">${I.back} Alcohol</a>
    <h1 style="margin:4px 0 4px">Food and supplements</h1>
    <p class="muted">Food helps more than pills here. Nothing on this page makes it safe to stop suddenly.</p>
    <section class="sec"><div class="sec-head"><h2>Tonight's plate</h2><span class="small muted">+5 XP each</span></div>
      <div class="list">${PLATE.map(x => `<button class="item" data-act="plate" data-k="${x.id}" aria-pressed="${!!p[x.id]}"><span class="check-done" style="opacity:${p[x.id] ? 1 : .25}" aria-hidden="true">${Art.sunCheck()}</span><span class="grow"><span class="t" style="display:block">${x.t}</span><span class="s" style="display:block">${x.s}</span></span></button>`).join('')}</div>
      <div class="note-card" style="margin-top:10px">${c ? `Dinner first: ${f1(U.avg(c.yes))} drinks on average. Other nights: ${f1(U.avg(c.no))}. That's a pattern, not proof.` : 'Tick these and log your drinks. After a few of each, you\'ll see whether dinner first changes your evenings.'}</div></section>
    <section class="sec"><h2 style="margin-bottom:10px">Food that helps</h2><div class="card">${FOOD.map(([t, d]) => row('', t, d)).join('')}</div>
      <p class="fine" style="margin-top:8px">The dinner advice is backed by studies of blood alcohol. The rest is practical, not proven to cut drinking.</p></section>
    <section class="sec"><h2 style="margin-bottom:10px">Supplements, honestly</h2><div class="card">${SUPPS.map(x => row(...x)).join('')}</div></section>
    <section class="sec"><h2 style="margin-bottom:10px">If you take an antidepressant</h2><div class="card">${ANTIDEP.map(([t, d]) => row('', t, d)).join('')}</div></section>
    <section class="sec"><h2 style="margin-bottom:10px">Don't mix with alcohol</h2><div class="card">${AVOID.map(([t, d]) => row('', t, d)).join('')}</div>
      <p class="fine" style="margin-top:8px">Take other medicines, or pregnant? A pharmacist can check for clashes for free, no appointment.</p></section>`;
  };
  App.act.plate = el => {
    const d = U.today(), k = el.dataset.k, p = { ...plate(d) };
    p[k] = !p[k]; S().plate[d] = p;
    if (p[k]) Game.award(`plate:${d}:${k}`, 5, 'Looked after yourself');
    App.commit();
  };
  App.nourish = {
    link: () => `<a class="item compact" href="#/nourish">${Art.badge(I.plate, 'var(--food)')}<span class="grow"><span class="t" style="display:block">Food and supplements</span><span class="s" style="display:block">${PLATE.filter(x => plate()[x.id]).length} of 3 on tonight's plate</span></span>${chev()}</a>`
  };
})();
