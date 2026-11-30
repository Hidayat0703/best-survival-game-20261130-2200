// Original tiny synthesized cues. No recordings, fetches or external assets.
export function createSound() {
  let context;
  let muted=false;
  return {
    unlock() { try { context ??= new AudioContext(); if(context.state==='suspended') context.resume(); } catch { muted=true; } },
    play(cue) {
      if(!context || muted) return;
      const frequencies={gather:280,craft:530,eat:390,warning:125,hurt:85,swing:170,deny:110,win:740};
      const oscillator=context.createOscillator(), gain=context.createGain();
      oscillator.type=cue==='warning'?'sine':'triangle'; oscillator.frequency.setValueAtTime(frequencies[cue]??250,context.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime((frequencies[cue]??250)*.62,context.currentTime+.14);
      gain.gain.setValueAtTime(.035,context.currentTime); gain.gain.exponentialRampToValueAtTime(.001,context.currentTime+.18);
      oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime+.19);
    },
  };
}
