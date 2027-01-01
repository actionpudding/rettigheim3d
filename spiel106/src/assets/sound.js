var audio7 = null,
  sound7 = false;
function toggleSound7() {
  sound7 = !sound7;
  if (sound7) {
    try {
      audio7 = audio7 || new (window.AudioContext || window.webkitAudioContext)();
      audio7.resume().catch(() => {});
      tone7(440, 0.13);
    } catch (e) {
      sound7 = false;
    }
  }
  $("sound7").textContent = sound7 ? "Ton an" : "Ton aus";
}
function tone7(freq, duration) {
  if (!sound7 || !audio7 || audio7.state !== "running") return;
  try {
    let o = audio7.createOscillator(),
      g = audio7.createGain(),
      t = audio7.currentTime;
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    o.frequency.exponentialRampToValueAtTime(freq * 0.65, t + duration);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.075, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    o.connect(g);
    g.connect(audio7.destination);
    o.start(t);
    o.stop(t + duration);
  } catch (e) {}
}
