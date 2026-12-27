// Playgama Bridge v2: init, saves, pause and audio, game_ready. The game still runs if the SDK can't load.
if (window.bridge) bridge.initialize().then(async () => {
  const P = bridge.platform, E = bridge.EVENT_NAME || {};
  Sound.platform(P.isAudioEnabled !== false); Sound.pause(!!P.isPaused);
  P.on(E.AUDIO_STATE_CHANGED || 'audio_state_changed', Sound.platform);
  P.on(E.PAUSE_STATE_CHANGED || 'pause_state_changed', Sound.pause);
  const cloud = await bridge.storage.get(KEY);
  if (cloud && cloud.total > s.total) {
    Object.assign(s, cloud); s.prefs = Object.assign({res:0, music:true, sound:true}, s.prefs);
    daily(); World.setWorld(s.world); scene(); hud();
  }
  save = () => { s.time = Date.now(); bridge.storage.set(KEY, s).catch(() => {}); };
  save(); P.sendMessage('game_ready');
}).catch(e => console.warn('Playgama Bridge unavailable', e));
