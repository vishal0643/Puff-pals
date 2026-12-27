// Game rules, UI and save data
const $ = id => document.getElementById(id);
const EMOJI = {star:'⭐',gem:'💎',worlds:'🌍',upgrades:'🔨',pals:'📔',dress:'👕',quests:'📜',shop:'🏪',feed:'🍪',super:'⚡',tap:'👆',auto:'☁️',magnet:'🧲',sleep:'😴',crown:'👑',chef:'🧑‍🍳',glasses:'👓',scarf:'🧣',bowtie:'🎀',backpack:'🎒',wings:'🪽'};
const ic = n => `<img class="ic" src="assets/icons/${n}.png" alt="${EMOJI[n]}" onerror="this.outerHTML='<i class=ic>'+this.alt+'</i>'">`;
const fmt = n => n >= 1e9 ? (n/1e9).toFixed(2)+'B' : n >= 1e6 ? (n/1e6).toFixed(2)+'M' : n >= 1e4 ? (n/1e3).toFixed(1)+'K' : Math.floor(n).toLocaleString();

// [name, icon, effect, base cost]
const UPS = [['Star tap','tap','+1 per tap',25],['Super star tap','star','+15 per tap',600],['Cloud auto-clicker','auto','+2 per second',50],['Cloud factory','auto','+25 per second',1500],['Star cookie','feed','+25% treat boost',300],['Rainbow food','feed','+10s treat time',800],['Stardust magnet','magnet','+5% all income',1000],['Sleepy cloud','sleep','+1h offline income',700]];
// [name, colour, cost]
const PALS = [['Puffy Pink','#ff8fb8',0],['Minty Wing','#9fe3c4',500],['Berry Bun','#c3a4f0',2000],['Sunnie','#ffdc5e',5000],['Choco Cloud','#a8765a',12000],['Rainbow Swirl','#ff9d6e',30000],['Moon Mochi','#8c9bf0',70000],['Peach Pop','#ffb59a',160000],['Sky Jelly','#7fd0f5',400000],['Golden Puff','#f5b82e',1000000]];
// [id, name, slot, price, currency, bonus text]
const WEAR = [['crown','Star crown','hat',0,'stars','+15% tap'],['chef','Chef hat','hat',2000,'stars','+10% treat boost'],['glasses','Starry glasses','face',8000,'stars','+10% critical chance'],['scarf','Striped scarf','neck',5000,'stars','+12% tap'],['bowtie','Cloudy bowtie','neck',12000,'stars','+5% auto'],['backpack','Acorn backpack','back',28000,'stars','+8% auto'],['wings','Angel wings','back',60,'gems','+10% all (level 10)']];
// [name, total stardust needed]
const WORLDS = [['Cotton Cloud Meadow',0],['Candy Sky Islands',5000],['Moonbeam Valley',50000],['Rainbow Heights',250000],['Dreamland Peaks',1000000],['Bubble Lagoon',3000000],['Mushroom Forest',10000000],['Snowflake Village',30000000],['Honey Sunset Farm',100000000],['Starry Space Garden',300000000]];
// [text, stat, goal, stardust, gems]
const QUESTS = [['Tap 500 times','tap',500,2000,5],['Feed your pal 3 times','feed',3,1000,5],['Earn 100K stardust','earn',100000,10000,15],['Buy 1 upgrade','buy',1,500,3]];

const KEY = 'puffpals-v1';
const fresh = () => ({stars:0,total:0,gems:20,up:UPS.map(()=>0),pals:[0],pal:0,own:['crown'],on:['crown'],world:0,hunger:60,day:'',q:{},time:Date.now()});
let s = fresh();
try { s = Object.assign(s, JSON.parse(localStorage.getItem(KEY))); } catch (e) {}
let save = () => { s.time = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };
function daily() { const d = new Date().toDateString(); if (s.day !== d) { s.day = d; s.q = {tap:0,feed:0,earn:0,buy:0,done:[]}; } }
daily();

let fedUntil = 0, superUntil = 0, superReady = 0, tab = '';
const has = k => s.on.includes(k);
const level = () => 1 + Math.floor(Math.sqrt(s.total/500));
const fed = () => Date.now() < fedUntil ? 1.25 + s.up[4]*.25 + (has('chef') ? .1 : 0) : 1;
const all = () => (1 + s.up[6]*.05 + (has('wings') ? .1 : 0)) * fed();
const tapPower = () => (1 + s.up[0] + s.up[1]*15) * (1 + (has('crown') ? .15 : 0) + (has('scarf') ? .12 : 0)) * all() * (Date.now() < superUntil ? 5 : 1);
const autoBase = () => (s.up[2]*2 + s.up[3]*25 + s.pals.reduce((a,i) => a+i*3, 0)) * (1 + (has('bowtie') ? .05 : 0) + (has('backpack') ? .08 : 0));
const cost = i => Math.floor(UPS[i][3] * Math.pow(1.17, s.up[i]));
function earn(n) { const before = level(); s.stars += n; s.total += n; s.q.earn += n; if (level() > before) { s.gems += 5; toast(`Level ${level()}! +5 gems`); } }
function pay(n, cur='stars') { if (s[cur] < n) { toast(`You need ${fmt(n - s[cur])} more ${cur === 'gems' ? 'gems' : 'stardust'}`); return false; } s[cur] -= n; return true; }

let toastTimer;
function toast(t) { $('toast').textContent = t; $('toast').className = 'show'; clearTimeout(toastTimer); toastTimer = setTimeout(() => $('toast').className = '', 2200); }
function pop(x, y, text, crit) { const e = document.createElement('div'); e.className = 'pop' + (crit ? ' crit' : ''); e.textContent = text; e.style.left = x - 30 + Math.random()*40 + 'px'; e.style.top = y - 30 + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 900); }

function hud() {
  const l = level(), lo = (l-1)**2*500, hi = l*l*500, next = WORLDS.find(w => w[1] > s.total), now = Date.now();
  $('lvl').textContent = `Level ${l} ${PALS[s.pal][0]}`;
  $('xp').style.width = (s.total-lo)/(hi-lo)*100 + '%';
  $('stars').textContent = fmt(s.stars); $('gems').textContent = fmt(s.gems);
  $('stats').textContent = `Tap +${fmt(tapPower())} | Auto ${fmt(autoBase()*all())}/s`;
  $('mileText').textContent = next ? `${next[0]} at ${fmt(next[1])}` : 'All worlds unlocked';
  $('mileBar').style.width = (next ? s.total/next[1]*100 : 100) + '%';
  $('feedText').textContent = `${Math.round(s.hunger)}%`;
  $('superText').textContent = now < superUntil ? `x5 ${Math.ceil((superUntil-now)/1000)}s` : now < superReady ? `Wait ${Math.ceil((superReady-now)/1000)}s` : '';
}

const item = (icon, title, info, label, action) => `<div class="card item">${icon}<b>${title}</b><span>${info}</span><button data-a="${action}">${label}</button></div>`;
const TABS = {
  worlds: () => WORLDS.map((w,i) => item(ic('worlds'), w[0], s.total >= w[1] ? 'Unlocked' : `Earn ${fmt(w[1])} in total`, s.world === i ? 'You are here' : s.total >= w[1] ? 'Visit' : 'Locked', 'world:'+i)),
  upgrades: () => UPS.map((u,i) => item(ic(u[1]), u[0], `Level ${s.up[i]}<br>${u[2]}`, fmt(cost(i))+' stardust', 'up:'+i)),
  pals: () => PALS.map((p,i) => item(`<i class="ic" style="background:${p[1]};border-radius:50%"></i>`, p[0], `+${i*3} per second`, s.pal === i ? 'Playing' : s.pals.includes(i) ? 'Play' : fmt(p[2])+' stardust', 'pal:'+i)),
  dress: () => WEAR.map((w,i) => item(ic(w[0]), w[1], w[5], has(w[0]) ? 'Take off' : s.own.includes(w[0]) ? 'Wear' : `${fmt(w[3])} ${w[4] === 'gems' ? 'gems' : 'stardust'}`, 'wear:'+i)),
  quests: () => QUESTS.map((q,i) => item(ic('quests'), q[0], `${fmt(Math.min(s.q[q[1]], q[2]))} / ${fmt(q[2])}<br>Reward: ${fmt(q[3])} stardust, ${q[4]} gems`, s.q.done.includes(i) ? 'Claimed' : s.q[q[1]] >= q[2] ? 'Claim' : 'In progress', 'quest:'+i)),
  shop: () => [item(ic('star'), 'Stardust jar', 'One hour of income', '10 gems', 'shop:0'), item(ic('super'), 'Recharge', 'Super click ready now', '5 gems', 'shop:1'), item(ic('feed'), 'Feast', 'Full tummy and 2 min boost', '8 gems', 'shop:2')]
};
const NAMES = {worlds:'Worlds',upgrades:'Upgrades',pals:'Pals',dress:'Dress up',quests:'Quests',shop:'Shop'};
function draw() {
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('on', b.dataset.t === tab));
  $('drawer').hidden = !tab;
  if (tab) $('drawer').innerHTML = `<h2>${NAMES[tab]}${tab === 'pals' ? ` ${s.pals.length}/10` : ''}</h2><div class="grid">${TABS[tab]().join('')}</div>`;
}
function scene() { World.setColor(PALS[s.pal][1]); World.setWear(s.on); World.setPals(s.pals.filter(i => i !== s.pal).map(i => PALS[i][1])); }

const ACT = {
  world: i => { if (s.total < WORLDS[i][1]) return toast('Keep tapping to unlock this world'); s.world = i; World.setWorld(i); },
  up: i => { if (pay(cost(i))) { s.up[i]++; s.q.buy++; } },
  pal: i => { if (!s.pals.includes(i)) { if (!pay(PALS[i][2])) return; s.pals.push(i); } s.pal = i; scene(); },
  wear: i => { const [id,, slot, price, cur] = WEAR[i];
    if (has(id)) s.on = s.on.filter(k => k !== id);
    else {
      if (!s.own.includes(id)) { if (id === 'wings' && level() < 10) return toast('Angel wings unlock at level 10'); if (!pay(price, cur)) return; s.own.push(id); }
      s.on = s.on.filter(k => WEAR.find(w => w[0] === k)[2] !== slot).concat(id);
    }
    scene(); },
  quest: i => { const q = QUESTS[i]; if (s.q.done.includes(i) || s.q[q[1]] < q[2]) return; s.q.done.push(i); s.gems += q[4]; earn(q[3]); toast('Reward claimed'); },
  shop: i => { if (!pay([10,5,8][i], 'gems')) return; if (i === 0) earn(Math.max(1000, autoBase()*3600)); if (i === 1) superReady = 0; if (i === 2) { s.hunger = 100; fedUntil = Date.now()+120000; World.jump(); } },
  collect: n => { earn(n); tab = ''; }
};

$('drawer').onclick = e => { const b = e.target.closest('[data-a]'); if (!b) return; const [a, n] = b.dataset.a.split(':'); ACT[a](+n); save(); draw(); hud(); };
document.querySelector('nav').innerHTML = Object.keys(NAMES).map(k => `<button data-t="${k}" title="${NAMES[k]}" aria-label="${NAMES[k]}">${ic(k)}</button>`).join('');
document.querySelector('nav').onclick = e => { const b = e.target.closest('button'); if (b) { tab = tab === b.dataset.t ? '' : b.dataset.t; draw(); } };
document.querySelectorAll('[data-ic]').forEach(e => e.innerHTML = ic(e.dataset.ic));

let down;
World.canvas.addEventListener('pointerdown', e => down = [e.clientX, e.clientY]);
World.canvas.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX-down[0], e.clientY-down[1]) > 10) return;
  if (tab) { tab = ''; return draw(); }
  const p = World.hit(e.clientX, e.clientY); if (!p) return;
  const crit = Math.random() < (has('glasses') ? .18 : .08), n = tapPower() * (crit ? 5 : 1);
  s.q.tap++; earn(n); pop(p.x, p.y, (crit ? 'Critical +' : '+') + fmt(n), crit); hud();
});
$('feed').onclick = () => {
  if (!pay(Math.floor(20 + autoBase()*5))) return;
  s.hunger = Math.min(100, s.hunger+25); s.q.feed++; fedUntil = Date.now() + (20 + s.up[5]*10)*1000;
  World.jump(); toast('Yum! Income boosted'); save(); hud();
};
$('super').onclick = () => { const now = Date.now(); if (now < superReady) return; superUntil = now+10000; superReady = now+60000; toast('Every tap is x5 for 10 seconds'); hud(); };
$('cam').onclick = World.view;

// offline reward
const away = Math.min((Date.now()-s.time)/1000, (2 + s.up[7])*3600), gift = Math.floor(autoBase()*away*.5);
World.setWorld(s.world); scene(); hud();
if (away > 60 && gift > 0) { $('drawer').hidden = false; $('drawer').innerHTML = `<h2>Welcome back</h2><p>Your pals gathered ${fmt(gift)} stardust.</p><button class="go" data-a="collect:${gift}">Collect</button>`; }

let last = Date.now(), ticks = 0;
setInterval(() => {
  const now = Date.now(), dt = (now-last)/1000; last = now; daily();
  if (!window.paused) earn(autoBase()*all()*dt); s.hunger = Math.max(0, s.hunger - dt*.3); hud();
  if (++ticks % 25 === 0 && (!gift || ticks > 150)) save();
}, 200);
addEventListener('pagehide', () => save());
