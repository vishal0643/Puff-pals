// Docked panel, camera framing, settings and splash screen
(() => {
const RES = [['Auto',0],['Low',.6],['Medium',1],['High',1.5],['Ultra',2]];
const ratio = i => RES[i][1] || Math.min(devicePixelRatio, 2);
const quality = () => World.quality(ratio(s.prefs.res), s.prefs.res !== 1);
NAMES.settings = 'Settings';
TABS.worlds = () => WORLDS.map((w,i) => item(`<i class="thumb" style="background:${World.bg(i)}"></i>`, w[0], s.total >= w[1] ? 'Unlocked' : `Earn ${fmt(w[1])} in total`, s.world === i ? 'You are here' : s.total >= w[1] ? 'Visit' : 'Locked', 'world:'+i));
TABS.settings = () => [
  ...RES.map(([n],i) => item('', n, `${Math.round(innerWidth*ratio(i))} × ${Math.round(innerHeight*ratio(i))}`, s.prefs.res === i ? '✓ Selected' : 'Use', 'res:'+i)),
  item('', 'Music', s.prefs.music ? 'On' : 'Off', s.prefs.music ? 'Turn off' : 'Turn on', 'music:0'),
  item('', 'Sound effects', s.prefs.sound ? 'On' : 'Off', s.prefs.sound ? 'Turn off' : 'Turn on', 'sound:0'),
  item('', 'Full screen', document.fullscreenElement ? 'On' : 'Off', document.fullscreenElement ? 'Exit' : 'Enter', 'full:0')];
Object.assign(ACT, {
  res: i => { s.prefs.res = i; quality(); },
  music: () => { s.prefs.music = !s.prefs.music; Sound.apply(); },
  sound: () => { s.prefs.sound = !s.prefs.sound; Sound.apply(); },
  full: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()});

let shown = '';
const plainDraw = draw;
draw = () => {
  plainDraw(); document.body.classList.toggle('open', !!tab);
  if (tab) {
    $('drawer').querySelector('h2').insertAdjacentHTML('beforeend', '<button class="close" aria-label="Close">✕</button>');
    if (tab !== shown) { $('drawer').scrollTop = 0; World.front(); }
  }
  shown = tab;
};
$('drawer').addEventListener('click', e => { if (e.target.closest('.close')) { tab = ''; draw(); } });
$('gear').onclick = () => { tab = tab === 'settings' ? '' : 'settings'; draw(); };
document.addEventListener('fullscreenchange', () => draw());

// slide the 3D view so the puff stays visible beside or above the panel
let ox = 0, oy = 0;
(function frame() {
  const wide = innerWidth > innerHeight, open = !$('drawer').hidden;
  ox += ((open && wide ? $('drawer').offsetWidth/2 : 0) - ox)*.14;
  oy += ((open && !wide ? innerHeight*.2 : 0) - oy)*.14;
  World.shift(ox, oy); requestAnimationFrame(frame);
})();
World.canvas.addEventListener('pointerup', e => {
  const r = document.createElement('i'); r.className = 'ripple'; r.style.left = e.clientX+'px'; r.style.top = e.clientY+'px';
  document.body.appendChild(r); setTimeout(() => r.remove(), 500);
});
quality();
setTimeout(() => $('splash').classList.add('gone'), 700);
})();
