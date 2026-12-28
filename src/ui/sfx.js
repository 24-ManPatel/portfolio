/* Tiny square-wave sound effects. Silent until the visitor turns sound on. */
const TUNES = {
  move: [[440, 0.03]],
  select: [[660, 0.05], [880, 0.07]],
  back: [[440, 0.05], [330, 0.07]],
  hit: [[220, 0.05], [160, 0.05], [110, 0.09]],
  miss: [[200, 0.09], [180, 0.12]],
  win: [[523, 0.09], [659, 0.09], [784, 0.09], [1047, 0.22]],
  bump: [[150, 0.05]],
};
let audio = null;

export function play(name) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio || !TUNES[name]) return;
  audio = audio || new Audio();
  if (audio.state === "suspended") audio.resume();
  let at = audio.currentTime + 0.01;
  for (const [frequency, length] of TUNES[name]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.type = "square";
    tone.frequency.value = frequency;
    volume.gain.setValueAtTime(0.035, at);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + length);
    at += length;
  }
}
