// Logo, quick upgrades, speech bubbles, random gags and reactions
(() => {
const {puff, body, add, M, S, group, burst, shut, kick} = World;
const rand = (a, b) => a + Math.random()*(b-a);

$('logo').innerHTML = [...'PUFF PALS'].map((c,i) => `<i style="color:${['#ff7fae','#3fc7c0','#ffb627','#a97bea'][i%4]};animation-delay:${i*.12}s">${c === ' ' ? '&nbsp;' : c}</i>`).join('') + '<small>Cloud Clicker</small>';

let sayTimer;
function say(text, sec = 1.8) { window.onSay?.(text); $('say').textContent = text; $('say').className = 'show'; clearTimeout(sayTimer); sayTimer = setTimeout(() => $('say').className = '', sec*1000); }

// one animation at a time
let act = null, asleep = false;
function stop() { if (!act) return; act = null; puff.rotation.set(0,0,0); body.position.y = 1.35; fly.visible = false; }
function run(dur, tick, end) { if (asleep) return; stop(); act = {t:0, dur, tick, end}; }

const fly = group(), wingMat = M(0xffa63d, {emissive:0xff7a00, emissiveIntensity:.3});
const wings = [-1,1].map(k => { const w = group(fly); add(w, S(.3), wingMat, k*.27, 0, 0, [1,.15,.8]); return w; });
add(fly, S(.08), M(0x35203a), 0, 0, 0, [1,1,2.6]); fly.visible = false;

const twirl = text => { say(text); run(1.2, p => puff.rotation.y = p*Math.PI*4); };
const dance = text => { say(text); run(2.4, p => { puff.rotation.z = Math.sin(p*28)*.22; puff.rotation.y = Math.sin(p*14)*.6; }); };
const shake = text => { say(text); run(.9, p => puff.rotation.y = Math.sin(p*25)*.5); };
function float() {
  say("Uh oh, I'm floating!", 2.5);
  run(3.5, p => { body.position.y = 1.35 + (p < .8 ? Math.sin(p/.8*Math.PI/2)*2 : 2*(1-((p-.8)/.2)**2)); puff.rotation.z = Math.sin(p*14)*.12; },
    () => { kick(-5); burst({x:0,y:.4,z:1.5}, 14); say('Boing!'); });
}
function sneeze() {
  let step = 0;
  say('Ooh, a butterfly!');
  run(5, (p, t) => {
    fly.visible = true;
    wings.forEach((w,i) => w.rotation.z = (i ? 1 : -1)*Math.sin(t*28)*.9);
    if (t < 2.8) { const q = t/2.8; fly.position.set(-6*(1-q) + Math.sin(t*5)*(1-q), 1.65 + (1-q)*2 + Math.sin(t*7)*.2, 1.6); }
    else if (t < 3.8) { if (!step++) say('Ah... ah...', 1); shut(.2); puff.rotation.z = Math.sin(t*40)*.04; }
    else { if (step > 0) { step = -1e9; say('CHOO!'); kick(-6); burst({x:0,y:1.6,z:1.5}, 24); } fly.position.x += .15; fly.position.y += .09; }
  });
}
function hiccups() {
  let n = -1;
  run(2.4, p => { const i = Math.floor(p*3); if (i !== n && i < 3) { n = i; say('Hic!', .5); kick(4); } });
}
const GAGS = [sneeze, float, hiccups, () => twirl('Wheee!'), () => dance('Dance break!')];
let last = -1;
(function next() {
  setTimeout(() => { if (!act && !asleep && !tab && !document.hidden) { let i; do i = Math.floor(rand(0, GAGS.length)); while (i === last); GAGS[last = i](); } next(); }, rand(7000, 12000));
})();

let prev = performance.now();
(function frame(now) {
  const dt = Math.min((now-prev)/1000, .05); prev = now;
  if (act) { act.t += dt; const p = Math.min(act.t/act.dur, 1); act.tick(p, act.t); if (p >= 1) { const end = act.end; stop(); if (end) end(); } }
  const at = World.screen(body.position.y + 2);
  $('say').style.left = at.x + 'px'; $('say').style.top = Math.max(at.y, 190) + 'px';
  requestAnimationFrame(frame);
})(prev);

// nap when left alone
let touched = Date.now();
addEventListener('pointerdown', () => { touched = Date.now(); if (asleep) { asleep = false; shut(0); kick(-4); say("Huh?! I'm awake!"); } }, true);
setInterval(() => {
  if (!asleep && Date.now()-touched > 40000) { stop(); asleep = true; }
  if (asleep) { shut(2); say('Zzz...', 1.5); }
}, 1000);

function confetti(n) {
  for (let i = 0; i < n; i++) {
    const d = document.createElement('i'); d.className = 'confetti';
    d.style.cssText = `left:${rand(0,100)}vw;background:${['#ff8fb8','#ffd166','#8ecae6','#cdb4db','#8fdc8f'][i%5]};animation-delay:${rand(0,.5)}s`;
    document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
  }
}
// lucky star to catch
(function lucky() {
  setTimeout(() => {
    const b = document.createElement('button'); b.className = 'lucky'; b.innerHTML = ic('star'); b.setAttribute('aria-label', 'Catch the lucky star');
    b.style.top = rand(35, 60) + '%';
    b.onclick = e => { const n = Math.max(50, tapPower()*25); earn(n); pop(e.clientX, e.clientY, '+' + fmt(n), true); confetti(30); say('Lucky star!'); b.remove(); };
    document.body.appendChild(b); setTimeout(() => b.remove(), 7000); lucky();
  }, rand(18000, 32000));
})();

// reactions
let taps = [], seen = s.q.tap, fedAt = fedUntil, lv = level();
World.canvas.addEventListener('pointerup', () => {
  if (s.q.tap === seen) return;
  seen = s.q.tap; const now = Date.now(); taps = taps.filter(t => now-t < 3000).concat(now);
  const m = document.querySelector('.money'); m.classList.remove('bump'); void m.offsetWidth; m.classList.add('bump');
  if (taps.length >= 10) { taps = []; twirl('Hehe, that tickles!'); }
});
$('feed').addEventListener('click', () => {
  if (fedUntil === fedAt) return;
  fedAt = fedUntil; say('Nom nom nom!', 1.2);
  setTimeout(() => { say('BURRRP!'); kick(-5); burst({x:0,y:1.5,z:1.6}, 10); }, 1500);
});
const react = (key, state, fn) => { const old = ACT[key]; ACT[key] = i => { const before = state(); old(i); if (state() !== before) fn(); }; };
react('up', () => s.up.join(), () => dance('Ooh, upgrade!'));
react('wear', () => s.on.join(), () => twirl('Do I look fabulous?'));
react('pal', () => s.pal, () => twirl('Hi, friend!'));
const plainToast = toast;
toast = m => { plainToast(m); if (m.startsWith('You need')) shake('Not enough yet!'); };

// quick upgrade cards
const QUICK = [2, 0];
$('quick').innerHTML = QUICK.map(i => `<button data-i="${i}" title="${UPS[i][0]}" aria-label="${UPS[i][0]}">${ic(UPS[i][1])}<span></span></button>`).join('');
$('quick').onclick = e => { const b = e.target.closest('button'); if (b) { ACT.up(+b.dataset.i); save(); hud(); refresh(); } };
function refresh() {
  $('quick').querySelectorAll('button').forEach(b => { const i = +b.dataset.i; b.lastChild.textContent = '⭐ ' + fmt(cost(i)); b.classList.toggle('can', s.stars >= cost(i)); });
  document.querySelector('[data-t=quests]').classList.toggle('alert', QUESTS.some((q,i) => s.q[q[1]] >= q[2] && !s.q.done.includes(i)));
  if (level() > lv) { confetti(70); dance('Level up!'); }
  lv = level();
}
setInterval(refresh, 500); refresh();
})();
