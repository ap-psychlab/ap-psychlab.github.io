/* Waves — the tones a sound wave is heard as: APPSYCH_WAVES.tone (Web Audio, made in the page)
 *
 * A tone plays only while the site's sound is on and the page has had a click
 * (APPSYCH_UI.sound.playable()); the AudioContext is made the first time one plays, never when the page opens. The lesson
 * never starts one while its voice is speaking (lesson.js checks). Every tone has a picture that says the same thing, so
 * nothing is lost with sound off.
 *   tone.freq(wl)          a wave's pitch: wl is its wavelength, 0 (short, high) to 1 (long, low)
 *   tone.vol(amp)          its loudness, from its amplitude (0 to 1)
 *   tone.beep(f, vol, ms)  one tone that ends by itself (the lesson's: it can't be left sounding
 *                          when the lesson is paused); false if it couldn't play
 *   tone.start(f, vol)     a tone that lasts until stop() (Explore's); false if it couldn't play
 *   tone.set(f, vol)       change the tone that is sounding
 *   tone.stop(), tone.on()
 */
(function () {
  'use strict';
  const W = window.APPSYCH_WAVES = window.APPSYCH_WAVES || {};
  let ac = null, osc = null, gain = null, until = 0;
  function make(f, vol) {
    const UI = window.APPSYCH_UI;
    if (!UI.sound.playable()) return false;
    stop();
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === 'suspended') ac.resume();
      osc = ac.createOscillator(); gain = ac.createGain();
      osc.type = 'sine'; osc.frequency.value = f; gain.gain.value = 0;
      osc.connect(gain); gain.connect(ac.destination); osc.start();
      gain.gain.setTargetAtTime(vol, ac.currentTime, .04);
      return true;
    } catch (e) { osc = gain = null; return false; }
  }
  function stop() {
    if (!osc) return;
    const o = osc, g = gain;
    osc = gain = null; until = 0;
    try { g.gain.cancelScheduledValues(ac.currentTime); g.gain.setTargetAtTime(0, ac.currentTime, .03); o.stop(ac.currentTime + .25); } catch (e) { /* already stopped */ }
  }
  W.tone = {
    freq: wl => 46000 / (90 + 170 * wl),
    vol: amp => amp * amp * .16,
    start: function (f, vol) { const ok = make(f, vol); until = ok ? Infinity : 0; return ok; },
    beep: function (f, vol, ms) {
      if (!make(f, vol)) return false;
      const end = ac.currentTime + ms / 1000, o = osc;
      gain.gain.setTargetAtTime(0, end, .04); o.stop(end + .3);
      o.onended = function () { if (osc === o) { osc = gain = null; until = 0; } };
      until = performance.now() + ms;
      return true;
    },
    set: function (f, vol) {
      if (!osc) return;
      osc.frequency.setTargetAtTime(f, ac.currentTime, .04);
      gain.gain.setTargetAtTime(vol, ac.currentTime, .05);      // a beep's own ending is already scheduled, later
    },
    stop: stop,
    on: () => !!osc && (until === Infinity || performance.now() < until)
  };
})();
