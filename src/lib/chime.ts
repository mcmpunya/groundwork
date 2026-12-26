// A soft three-note chime synthesized with WebAudio — no audio files, and
// wrapped so autoplay policies can never break the page.

const NOTES = [523.25, 659.25, 783.99]; // C5 - E5 - G5 arpeggio
const GAP = 0.09; // seconds between note starts
const MASTER_GAIN = 0.08;
const ATTACK = 0.005;
const DECAY = 0.6;

export function playChime(): void {
  try {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    void ctx.resume?.();

    const master = ctx.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(ctx.destination);

    const t0 = ctx.currentTime + 0.02;

    NOTES.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;

      const start = t0 + i * GAP;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(1, start + ATTACK);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + DECAY);

      osc.connect(gain);
      gain.connect(master);
      osc.start(start);
      osc.stop(start + DECAY + 0.05);
    });

    window.setTimeout(() => {
      try {
        void ctx.close();
      } catch {
        // already closed
      }
    }, 1500);
  } catch {
    // Audio is a garnish: never let it surface as an error.
  }
}
