// Calm Dots — gentle background music, made live in the browser with the Web Audio API.
// Nothing is downloaded: every sound is generated here, so there are no music licences to worry about.
// The game always starts with sound OFF. Music fades in slowly, and there's a warning above 30% volume.

(() => {
  const SAFE_VOLUME = 30;     // percent: above this, we warn first
  const DEFAULT_VOLUME = 20;  // percent
  const FADE_IN = 6;          // seconds: music creeps in gently
  const FADE_OUT = 1.5;       // seconds
  const VOLUME_KEY = "calmDotsVolume";
  const NAMES = { off: "Off", pads: "Soft pads", chimes: "Gentle chimes", waves: "Ocean waves" };

  let ctx = null;        // the browser's audio engine (made on first use)
  let master = null;     // overall volume
  let playing = null;    // { id, gain, stop } for the music that's on now
  let pendingId = null;  // music waiting for "Play" after the volume warning
  let volume = loadVolume();

  const $ = (id) => document.getElementById(id);
  const panel = $("sound-panel");
  const button = $("sound-btn");
  const slider = $("volume");
  const warning = $("vol-warning");
  const warnButtons = $("warn-buttons");

  function loadVolume() {
    const saved = Number(localStorage.getItem(VOLUME_KEY));
    return Number.isFinite(saved) && localStorage.getItem(VOLUME_KEY) !== null ? saved : DEFAULT_VOLUME;
  }

  // Ears hear loudness on a curve, so the slider feels even from quiet to loud.
  const gainFor = (percent) => Math.pow(percent / 100, 1.5);

  function ensureAudio() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = gainFor(volume);
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume();
  }

  function start(id) {
    ensureAudio();
    stopMusic();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    gain.gain.setValueAtTime(0, t);
    gain.gain.linearRampToValueAtTime(1, t + FADE_IN);
    gain.connect(master);
    playing = { id, gain, stop: MUSIC[id](ctx, gain) };
    updateButton();
  }

  function stopMusic() {
    if (!playing) return;
    const { gain, stop } = playing;
    const t = ctx.currentTime;
    gain.gain.cancelScheduledValues(t);
    gain.gain.setValueAtTime(gain.gain.value, t);
    gain.gain.linearRampToValueAtTime(0, t + FADE_OUT);
    setTimeout(() => { stop(); gain.disconnect(); }, FADE_OUT * 1000 + 100);
    playing = null;
    updateButton();
  }

  function setVolume(percent) {
    volume = percent;
    slider.value = percent;
    $("volume-value").textContent = percent + "%";
    localStorage.setItem(VOLUME_KEY, String(percent));
    if (master) master.gain.setTargetAtTime(gainFor(percent), ctx.currentTime, 0.15);
    showWarning();
  }

  function showWarning() {
    warning.hidden = volume <= SAFE_VOLUME && !pendingId;
    warnButtons.hidden = !pendingId;
  }

  function updateButton() {
    button.textContent = "♪ " + (playing ? NAMES[playing.id] : "Sound off");
  }

  function checkedTrack() { return panel.querySelector('input[name="track"]:checked').value; }
  function checkTrack(id) { panel.querySelector(`input[name="track"][value="${id}"]`).checked = true; }

  function chooseTrack(id) {
    pendingId = null;
    if (id === "off") stopMusic();
    else if (volume > SAFE_VOLUME) pendingId = id;   // ask first
    else start(id);
    showWarning();
  }

  // ---- The three pieces of music ----
  const randInt = (n) => Math.floor(Math.random() * n);

  // Slow, soft chords that drift from one to the next.
  function pads(ctx, out) {
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 800;
    filter.connect(out);
    const chords = [
      [130.81, 164.81, 196.00, 246.94], // C major 7
      [110.00, 130.81, 164.81, 196.00], // A minor 7
      [87.31, 110.00, 130.81, 164.81],  // F major 7
      [98.00, 123.47, 146.83, 220.00],  // G add 9
    ];
    const LEN = 10;
    let i = 0;
    const play = () => {
      if (ctx.state !== "running") return;
      const t = ctx.currentTime;
      chords[i++ % chords.length].forEach((freq) => {
        ["sine", "triangle"].forEach((type, k) => {
          const osc = ctx.createOscillator();
          osc.type = type;
          osc.frequency.value = freq;
          osc.detune.value = k * 5; // a tiny bit out of tune, for warmth
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, t);
          g.gain.linearRampToValueAtTime(0.045, t + 4);
          g.gain.setValueAtTime(0.045, t + LEN);
          g.gain.linearRampToValueAtTime(0, t + LEN + 4);
          osc.connect(g).connect(filter);
          osc.start(t);
          osc.stop(t + LEN + 4.1);
        });
      });
    };
    play();
    const timer = setInterval(play, LEN * 1000);
    return () => clearInterval(timer);
  }

  // Soft bell notes now and then, with a gentle echo and a low hum underneath.
  function chimes(ctx, out) {
    const echo = ctx.createDelay(2);
    echo.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.35;
    const soften = ctx.createBiquadFilter();
    soften.type = "lowpass";
    soften.frequency.value = 2200;
    echo.connect(soften).connect(feedback).connect(echo);
    const wet = ctx.createGain();
    wet.gain.value = 0.5;
    soften.connect(wet).connect(out);
    const bells = ctx.createGain();
    bells.connect(out);
    bells.connect(echo);

    const hum = ctx.createOscillator();
    hum.frequency.value = 130.81;
    const humGain = ctx.createGain();
    humGain.gain.value = 0.04;
    hum.connect(humGain).connect(out);
    hum.start();

    const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50]; // a calm five-note scale
    let timer;
    const ring = () => {
      if (ctx.state === "running") {
        const t = ctx.currentTime;
        const freq = notes[randInt(notes.length)];
        [[1, 0.12, 3.5], [2.76, 0.025, 1.2]].forEach(([mult, peak, length]) => {
          const osc = ctx.createOscillator();
          osc.frequency.value = freq * mult;
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, t);
          g.gain.exponentialRampToValueAtTime(peak, t + 0.03);
          g.gain.exponentialRampToValueAtTime(0.0001, t + length);
          osc.connect(g).connect(bells);
          osc.start(t);
          osc.stop(t + length + 0.1);
        });
      }
      timer = setTimeout(ring, 1500 + Math.random() * 2500);
    };
    ring();
    return () => { clearTimeout(timer); hum.stop(); };
  }

  // Soft rushing noise that swells and settles, like waves on a beach.
  function waves(ctx, out) {
    const length = ctx.sampleRate * 8;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0, peak = 0;
    for (let i = 0; i < length; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; // "brown" noise: deep and soft
      data[i] = last;
    }
    const drift = data[length - 1] - data[0];
    for (let i = 0; i < length; i++) {
      data[i] -= drift * (i / (length - 1)); // make the loop join up without a click
      peak = Math.max(peak, Math.abs(data[i]));
    }
    for (let i = 0; i < length; i++) data[i] *= 0.8 / peak;

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 350;
    const swell = ctx.createGain();
    swell.gain.value = 0.15;
    source.connect(filter).connect(swell).connect(out);
    source.start();

    let timer;
    const wave = () => {
      const seconds = 7 + Math.random() * 4;
      if (ctx.state === "running") {
        const t = ctx.currentTime;
        for (const [param, low, high] of [[swell.gain, 0.15, 0.7], [filter.frequency, 350, 1100]]) {
          param.cancelScheduledValues(t);
          param.setValueAtTime(low, t);
          param.linearRampToValueAtTime(high, t + seconds * 0.4);
          param.linearRampToValueAtTime(low, t + seconds);
        }
      }
      timer = setTimeout(wave, seconds * 1000);
    };
    wave();
    return () => { clearTimeout(timer); source.stop(); };
  }

  const MUSIC = { pads, chimes, waves };

  // ---- Buttons and controls ----
  button.addEventListener("click", () => panel.showModal());
  panel.querySelectorAll('input[name="track"]').forEach((radio) =>
    radio.addEventListener("change", () => chooseTrack(radio.value)));
  slider.addEventListener("input", () => setVolume(Number(slider.value)));
  $("play-safe").addEventListener("click", () => { const id = pendingId; pendingId = null; setVolume(SAFE_VOLUME); start(id); });
  $("play-anyway").addEventListener("click", () => { const id = pendingId; pendingId = null; start(id); showWarning(); });
  panel.addEventListener("close", () => {
    if (pendingId) {           // closed without choosing: put the choice back to what's playing
      pendingId = null;
      checkTrack(playing ? playing.id : "off");
      showWarning();
    }
  });

  // Pause the music while the game is in the background, and carry on when you come back.
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend();
    else if (playing) ctx.resume();
  });

  setVolume(volume);
  checkTrack("off");
  updateButton();
})();
