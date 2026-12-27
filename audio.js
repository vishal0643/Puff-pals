// Synthesised sound effects and music, so no audio files are needed
s.prefs = Object.assign({res:0, music:true, sound:true}, s.prefs);
const Sound = (() => {
let ctx, fx, bgm, step = 0, hostOn = true;
function apply() { if (!ctx) return; const on = hostOn && !window.paused; fx.gain.value = on && s.prefs.sound ? 1 : 0; bgm.gain.value = on && s.prefs.music ? 1 : 0; }
function boot() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  fx = ctx.createGain(); bgm = ctx.createGain(); fx.connect(ctx.destination); bgm.connect(ctx.destination); apply(); setInterval(music, 300);
}
function tone(f, dur, {type='sine', to=f, vol=.2, at=0, out=fx} = {}) {
  if (!ctx) return;
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t+dur);
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t+.015); g.gain.exponentialRampToValueAtTime(.001, t+dur);
  o.connect(g).connect(out); o.start(t); o.stop(t+dur+.02);
}
const notes = (list, gap=.08, opt={}) => list.forEach((f,i) => tone(f, .18, {...opt, at:i*gap}));
const FX = {
  tap:() => tone(480+Math.random()*200, .09, {to:920}), crit:() => notes([660,880,1320]), click:() => tone(700, .05, {vol:.1}),
  buy:() => notes([523,659,784,1047]), nope:() => notes([220,165], .12, {type:'square', vol:.07}), yum:() => notes([300,360,300], .11, {type:'triangle'}),
  burp:() => tone(140, .45, {type:'sawtooth', to:55, vol:.18}), boing:() => tone(160, .35, {to:620}), sneeze:() => tone(900, .25, {type:'sawtooth', to:90}),
  hic:() => tone(420, .1, {to:1100}), whee:() => tone(350, .8, {to:1200, vol:.12}), lucky:() => notes([880,1175,1568,2093], .07), chirp:() => notes([740,988], .07, {vol:.1})};
const TUNE = [523,0,659,784,0,880,784,0,659,0,587,659,0,523,392,0];
function music() {
  if (ctx.state !== 'running') return;
  const f = TUNE[step%16]; if (f) tone(f, .5, {type:'triangle', vol:.05, out:bgm});
  if (step%4 === 0) tone([131,175,196,131][(step/4|0)%4], 1.1, {vol:.07, out:bgm});
  step++;
}
const play = n => FX[n]();
const SAY = {'CHOO!':'sneeze','Boing!':'boing','BURRRP!':'burp','Hic!':'hic','Wheee!':'whee','Lucky star!':'lucky','Level up!':'buy','Ooh, upgrade!':'buy','Not enough yet!':'nope','Nom nom nom!':'yum'};
window.onSay = t => { if (t !== 'Zzz...') play(SAY[t] || 'chirp'); };
const plainPop = pop;
pop = (x, y, text, crit) => { plainPop(x, y, text, crit); play(crit ? 'crit' : 'tap'); };
addEventListener('pointerdown', boot, true);
addEventListener('click', e => { if (e.target.closest('button')) play('click'); });
document.addEventListener('visibilitychange', () => ctx && (document.hidden ? ctx.suspend() : ctx.resume()));
return {apply, platform:on => { hostOn = on; apply(); }, pause:p => { window.paused = p; apply(); }};
})();
