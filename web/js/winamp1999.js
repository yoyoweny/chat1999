/**
 * Winamp 2.x Retro MIDI Synthesizer for Chat1999
 * - 100% client-side Web Audio API (zero copyrighted MP3s, zero bandwidth cost)
 * - 4 iconic 100% public-domain tracks deeply associated with late-1990s China
 * - Supports nostalgic 56K dial Easter egg, OICQ reply chime, Win98 alert beep,
 *   and 56K carrier-lost static burst for the Crosswire easter egg
 */

const NOTE_SEMITONES = {
  C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
  "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11
};

function noteToFreq(note) {
  if (!note) return 0;
  const m = String(note).match(/^([A-G][#b]?)(-?\d)$/);
  if (!m) return 0;
  const semi = NOTE_SEMITONES[m[1]] + (Number(m[2]) + 1) * 12;
  return 440 * Math.pow(2, (semi - 69) / 12);
}

/* Helper to convert sixteenth-note events [step, note, stepDur, vel] into beats (1 beat = 2 sixteenths) */
function fromSixteenths(events) {
  return events.map(([s, n, d, v]) => [s / 2, n, d / 2, v ?? 0.8]);
}

const TRACKS = [
  {
    id: "auld-lang-syne",
    title: "01. 友谊地久天长 · 千禧夜八音盒 (公版 MIDI)",
    shortTitle: "01. 友谊地久天长",
    tag: "跨年公版",
    bpm: 86,
    beatsPerBar: 4,
    bars: 16,
    loopsPerPlay: 2,
    leadVoice: "musicbox",
    pickup: { note: "C4", vel: 0.72 },
    chords: [
      { bar: 0, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 1, pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" },
      { bar: 2, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 3, pad: ["F3", "Bb3", "D4"], bass: "Bb2" },
      { bar: 4, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 5, pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" },
      { bar: 6, pad: ["F3", "Bb3", "D4"], bass: "Bb2", split: { pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" } },
      { bar: 7, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 8, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 9, pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" },
      { bar: 10, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 11, pad: ["F3", "Bb3", "D4"], bass: "Bb2" },
      { bar: 12, pad: ["F3", "A3", "C4"], bass: "F2" },
      { bar: 13, pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" },
      { bar: 14, pad: ["F3", "Bb3", "D4"], bass: "Bb2", split: { pad: ["E3", "G3", "Bb3", "C4"], bass: "C2" } },
      { bar: 15, pad: ["F3", "A3", "C4"], bass: "F2" }
    ],
    melody: [
      [0, "F4", 1.5, 0.85], [1.5, "F4", 0.5, 0.68], [2, "F4", 1, 0.78], [3, "A4", 1, 0.86],
      [4, "G4", 1.5, 0.82], [5.5, "F4", 0.5, 0.66], [6, "G4", 1, 0.78], [7, "A4", 1, 0.82],
      [8, "F4", 1.5, 0.84], [9.5, "F4", 0.5, 0.66], [10, "A4", 1, 0.8], [11, "C5", 1, 0.88],
      [12, "D5", 3, 0.9], [15, "D5", 1, 0.75],
      [16, "C5", 1.5, 0.88], [17.5, "A4", 0.5, 0.7], [18, "A4", 1, 0.8], [19, "F4", 1, 0.76],
      [20, "G4", 1.5, 0.84], [21.5, "F4", 0.5, 0.68], [22, "G4", 1, 0.78], [23, "A4", 1, 0.82],
      [24, "F4", 1.5, 0.84], [25.5, "D4", 0.5, 0.68], [26, "D4", 1, 0.76], [27, "C4", 1, 0.74],
      [28, "F4", 3, 0.88], [31, "D5", 1, 0.78],
      [32, "C5", 1.5, 0.9], [33.5, "A4", 0.5, 0.72], [34, "A4", 1, 0.82], [35, "F4", 1, 0.76],
      [36, "G4", 1.5, 0.84], [37.5, "F4", 0.5, 0.68], [38, "G4", 1, 0.78], [39, "D5", 1, 0.88],
      [40, "C5", 1.5, 0.9], [41.5, "A4", 0.5, 0.72], [42, "A4", 1, 0.82], [43, "C5", 1, 0.86],
      [44, "D5", 3, 0.92], [47, "F5", 1, 0.86],
      [48, "C5", 1.5, 0.9], [49.5, "A4", 0.5, 0.72], [50, "A4", 1, 0.82], [51, "F4", 1, 0.76],
      [52, "G4", 1.5, 0.84], [53.5, "F4", 0.5, 0.68], [54, "G4", 1, 0.78], [55, "A4", 1, 0.84],
      [56, "F4", 1.5, 0.84], [57.5, "D4", 0.5, 0.68], [58, "D4", 1, 0.76], [59, "C4", 1, 0.74],
      [60, "F4", 3, 0.9], [63, "C4", 1, 0.7]
    ],
    arpPattern: [0, 1, 2, 1],
    perc: "none"
  },
  {
    id: "canon-in-d",
    title: "02. 卡农 D 大调 · 1999 个人主页钢琴 (Canon in D)",
    shortTitle: "02. 卡农 D 大调",
    tag: "主页经典",
    bpm: 74,
    beatsPerBar: 4,
    bars: 8,
    loopsPerPlay: 2,
    leadVoice: "epiano",
    chords: [
      { bar: 0, pad: ["D3", "F#3", "A3"], bass: "D2", split: { pad: ["C#3", "E3", "A3"], bass: "A1" } },
      { bar: 1, pad: ["B2", "D3", "F#3"], bass: "B1", split: { pad: ["A2", "C#3", "F#3"], bass: "F#1" } },
      { bar: 2, pad: ["B2", "D3", "G3"], bass: "G1", split: { pad: ["A2", "D3", "F#3"], bass: "D2" } },
      { bar: 3, pad: ["B2", "D3", "G3"], bass: "G1", split: { pad: ["C#3", "E3", "A3"], bass: "A1" } },
      { bar: 4, pad: ["D3", "F#3", "A3"], bass: "D2", split: { pad: ["C#3", "E3", "A3"], bass: "A1" } },
      { bar: 5, pad: ["B2", "D3", "F#3"], bass: "B1", split: { pad: ["A2", "C#3", "F#3"], bass: "F#1" } },
      { bar: 6, pad: ["B2", "D3", "G3"], bass: "G1", split: { pad: ["A2", "D3", "F#3"], bass: "D2" } },
      { bar: 7, pad: ["B2", "D3", "G3"], bass: "G1", split: { pad: ["C#3", "E3", "A3"], bass: "A1" } }
    ],
    melody: [
      // Bars 0-3: iconic descending long tones
      [0, "F#5", 2, 0.84], [2, "E5", 2, 0.8],
      [4, "D5", 2, 0.82], [6, "C#5", 2, 0.78],
      [8, "B4", 2, 0.8], [10, "A4", 2, 0.76],
      [12, "B4", 2, 0.8], [14, "C#5", 2, 0.82],
      // Bars 4-7: classic flowing eighth-note arpeggiated melody
      [16, "D5", 0.5, 0.76], [16.5, "F#5", 0.5, 0.8], [17, "A5", 0.5, 0.84], [17.5, "F#5", 0.5, 0.72],
      [18, "C#5", 0.5, 0.74], [18.5, "E5", 0.5, 0.78], [19, "A5", 0.5, 0.82], [19.5, "E5", 0.5, 0.7],
      [20, "D5", 0.5, 0.76], [20.5, "F#5", 0.5, 0.8], [21, "B5", 0.5, 0.84], [21.5, "F#5", 0.5, 0.72],
      [22, "C#5", 0.5, 0.74], [22.5, "F#5", 0.5, 0.78], [23, "A5", 0.5, 0.82], [23.5, "F#5", 0.5, 0.7],
      [24, "B4", 0.5, 0.74], [24.5, "D5", 0.5, 0.78], [25, "G5", 0.5, 0.84], [25.5, "D5", 0.5, 0.72],
      [26, "A4", 0.5, 0.74], [26.5, "D5", 0.5, 0.78], [27, "F#5", 0.5, 0.82], [27.5, "D5", 0.5, 0.7],
      [28, "G4", 0.5, 0.72], [28.5, "B4", 0.5, 0.76], [29, "D5", 0.5, 0.8], [29.5, "G5", 0.5, 0.84],
      [30, "A4", 0.5, 0.74], [30.5, "C#5", 0.5, 0.78], [31, "E5", 0.5, 0.82], [31.5, "A5", 0.5, 0.85]
    ],
    arpPattern: [0, 1, 2, 1],
    perc: "none"
  },
  {
    id: "farewell-songbie",
    title: "03. 送别（长亭外）· 世纪末校园电钢 (公版 MIDI)",
    shortTitle: "03. 送别（长亭外）",
    tag: "校园公版",
    bpm: 76,
    beatsPerBar: 4,
    bars: 16,
    loopsPerPlay: 2,
    leadVoice: "epiano",
    chords: [
      { bar: 0, pad: ["C3", "E3", "G3"], bass: "C2" },
      { bar: 1, pad: ["C3", "F3", "A3"], bass: "F2", split: { pad: ["C3", "E3", "G3"], bass: "C2" } },
      { bar: 2, pad: ["C3", "E3", "G3"], bass: "C2" },
      { bar: 3, pad: ["B2", "D3", "F3", "G3"], bass: "G1" },
      { bar: 4, pad: ["C3", "E3", "G3"], bass: "C2", split: { pad: ["B2", "E3", "G3"], bass: "E2" } },
      { bar: 5, pad: ["C3", "F3", "A3"], bass: "F2", split: { pad: ["C3", "E3", "G3"], bass: "C2" } },
      { bar: 6, pad: ["B2", "D3", "F3", "G3"], bass: "G1" },
      { bar: 7, pad: ["C3", "E3", "G3"], bass: "C2" },
      { bar: 8, pad: ["C3", "F3", "A3"], bass: "F2" },
      { bar: 9, pad: ["B2", "D3", "G3"], bass: "G1", split: { pad: ["C3", "E3", "G3"], bass: "C2" } },
      { bar: 10, pad: ["C3", "F3", "A3"], bass: "F2", split: { pad: ["C3", "E3", "G3"], bass: "C2" } },
      { bar: 11, pad: ["B2", "D3", "F3", "G3"], bass: "G1" },
      { bar: 12, pad: ["C3", "E3", "G3"], bass: "C2", split: { pad: ["B2", "E3", "G3"], bass: "E2" } },
      { bar: 13, pad: ["C3", "F3", "A3"], bass: "F2", split: { pad: ["C3", "E3", "G3"], bass: "C2" } },
      { bar: 14, pad: ["B2", "D3", "F3", "G3"], bass: "G1" },
      { bar: 15, pad: ["C3", "E3", "G3"], bass: "C2" }
    ],
    melody: [
      [0, "G4", 1, 0.8], [1, "E4", 0.5, 0.7], [1.5, "G4", 0.5, 0.74], [2, "C5", 2, 0.86],
      [4, "A4", 1, 0.8], [5, "C5", 1, 0.84], [6, "G4", 2, 0.78],
      [8, "G4", 1, 0.78], [9, "C4", 0.5, 0.68], [9.5, "D4", 0.5, 0.7], [10, "E4", 1, 0.76], [11, "D4", 0.5, 0.7], [11.5, "C4", 0.5, 0.68],
      [12, "D4", 3.6, 0.76],
      [16, "G4", 1, 0.8], [17, "E4", 0.5, 0.7], [17.5, "G4", 0.5, 0.74], [18, "C5", 1.5, 0.86], [19.5, "B4", 0.5, 0.74],
      [20, "A4", 1, 0.8], [21, "C5", 1, 0.84], [22, "G4", 2, 0.78],
      [24, "G4", 1, 0.78], [25, "D4", 0.5, 0.7], [25.5, "E4", 0.5, 0.72], [26, "F4", 1, 0.78], [27, "B3", 1, 0.72],
      [28, "C4", 3.6, 0.82],
      [32, "A4", 1, 0.82], [33, "C5", 1, 0.86], [34, "C5", 2, 0.88],
      [36, "B4", 1, 0.82], [37, "A4", 0.5, 0.74], [37.5, "B4", 0.5, 0.78], [38, "C5", 2, 0.86],
      [40, "A4", 0.5, 0.76], [40.5, "B4", 0.5, 0.78], [41, "C5", 0.5, 0.82], [41.5, "A4", 0.5, 0.76], [42, "A4", 0.5, 0.74], [42.5, "G4", 0.5, 0.72], [43, "E4", 0.5, 0.7], [43.5, "C4", 0.5, 0.68],
      [44, "D4", 3.6, 0.78],
      [48, "G4", 1, 0.8], [49, "E4", 0.5, 0.7], [49.5, "G4", 0.5, 0.74], [50, "C5", 1.5, 0.86], [51.5, "B4", 0.5, 0.74],
      [52, "A4", 1, 0.8], [53, "C5", 1, 0.84], [54, "G4", 2, 0.78],
      [56, "G4", 1, 0.78], [57, "D4", 0.5, 0.7], [57.5, "E4", 0.5, 0.72], [58, "F4", 1, 0.78], [59, "B3", 1, 0.72],
      [60, "C4", 3.6, 0.84]
    ],
    arpPattern: [0, 2, 1, 2],
    perc: "none"
  },
  {
    id: "fur-elise",
    title: "04. 致爱丽丝 · 1999 教室八音盒 (Für Elise)",
    shortTitle: "04. 致爱丽丝",
    tag: "铃声经典",
    bpm: 132,
    beatsPerBar: 3,
    bars: 17,
    loopsPerPlay: 2,
    leadVoice: "musicbox",
    chords: [
      { bar: 1, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 2, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 3, pad: ["G#2", "B2", "E3"], bass: "E2" },
      { bar: 4, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 5, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 6, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 7, pad: ["G#2", "B2", "E3"], bass: "E2" },
      { bar: 8, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 9, pad: ["C3", "E3", "G3"], bass: "C2" },
      { bar: 10, pad: ["B2", "D3", "G3"], bass: "G1" },
      { bar: 11, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 12, pad: ["G#2", "B2", "E3"], bass: "E2" },
      { bar: 13, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 14, pad: ["A2", "C3", "E3"], bass: "A1" },
      { bar: 15, pad: ["G#2", "B2", "E3"], bass: "E2" },
      { bar: 16, pad: ["A2", "C3", "E3"], bass: "A1" }
    ],
    melody: fromSixteenths([
      // Bar 0 pickup
      [4, "E5", 1, 0.84], [5, "D#5", 1, 0.8],
      // Bars 1-4 (A1)
      [6, "E5", 1, 0.86], [7, "D#5", 1, 0.78], [8, "E5", 1, 0.84], [9, "B4", 1, 0.78], [10, "D5", 1, 0.82], [11, "C5", 1, 0.8],
      [12, "A4", 2, 0.82], [15, "C4", 1, 0.72], [16, "E4", 1, 0.74], [17, "A4", 1, 0.78],
      [18, "B4", 2, 0.8], [21, "E4", 1, 0.72], [22, "G#4", 1, 0.74], [23, "B4", 1, 0.78],
      [24, "C5", 2, 0.84], [27, "E4", 1, 0.72], [28, "E5", 1, 0.84], [29, "D#5", 1, 0.8],
      // Bars 5-8 (A2)
      [30, "E5", 1, 0.86], [31, "D#5", 1, 0.78], [32, "E5", 1, 0.84], [33, "B4", 1, 0.78], [34, "D5", 1, 0.82], [35, "C5", 1, 0.8],
      [36, "A4", 2, 0.82], [39, "C4", 1, 0.72], [40, "E4", 1, 0.74], [41, "A4", 1, 0.78],
      [42, "B4", 2, 0.8], [45, "E4", 1, 0.72], [46, "C5", 1, 0.82], [47, "B4", 1, 0.78],
      [48, "A4", 3, 0.84], [51, "B4", 1, 0.74], [52, "C5", 1, 0.78], [53, "D5", 1, 0.82],
      // Bars 9-12 (B bridge)
      [54, "E5", 3, 0.86], [57, "G4", 1, 0.72], [58, "F5", 1, 0.84], [59, "E5", 1, 0.8],
      [60, "D5", 3, 0.82], [63, "F4", 1, 0.7], [64, "E5", 1, 0.82], [65, "D5", 1, 0.78],
      [66, "C5", 3, 0.82], [69, "E4", 1, 0.7], [70, "D5", 1, 0.8], [71, "C5", 1, 0.76],
      [72, "B4", 3, 0.78], [75, "E4", 1, 0.72], [76, "E5", 1, 0.84], [77, "D#5", 1, 0.8],
      // Bars 13-16 (A return)
      [78, "E5", 1, 0.86], [79, "D#5", 1, 0.78], [80, "E5", 1, 0.84], [81, "B4", 1, 0.78], [82, "D5", 1, 0.82], [83, "C5", 1, 0.8],
      [84, "A4", 2, 0.82], [87, "C4", 1, 0.72], [88, "E4", 1, 0.74], [89, "A4", 1, 0.78],
      [90, "B4", 2, 0.8], [93, "E4", 1, 0.72], [94, "C5", 1, 0.82], [95, "B4", 1, 0.78],
      [96, "A4", 5, 0.84]
    ]),
    arpPattern: [0, 1, 2],
    perc: "none"
  }
];

export function createWinampPlayer({ onStateChange } = {}) {
  let ctx = null;
  let masterFilter = null;
  let compressor = null;
  let masterGain = null;
  let analyser = null;
  let noiseBuffer = null;

  let playing = false;
  let trackIndex = 0;
  let volume = 0.55;
  let sfxEnabled = false;
  let elapsedSec = 0;

  let schedTimer = null;
  let nextBeatTime = 0;
  let currentBeatInLoop = 0;
  let loopsDone = 0;
  let lastTickAt = 0;
  let decayData = new Uint8Array(32);
  let pitchScale = 1;
  let wasPlayingBeforeRift = false;
  let riftActive = false;
  let riftPitchTimer = null;
  let riftPauseTimer = null;
  let finaleFadeTimer = null;
  let riftNoiseNode = null;
  let riftNoiseGain = null;
  let riftLfoNode = null;
  let riftHumNode = null;
  let riftHumGain = null;
  let tapeAmbNode = null;
  let tapeAmbGain = null;
  let tapeSnippetNodes = [];
  let tapeDuckedBgm = false;
  let lastTypeTickAt = 0;
  let lastCounterTickAt = 0;

  function notify() {
    if (typeof onStateChange === "function") {
      onStateChange(getState());
    }
  }

  function ensureContext() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();

        masterFilter = ctx.createBiquadFilter();
        masterFilter.type = "lowpass";
        masterFilter.frequency.value = 3800;
        masterFilter.Q.value = 0.6;

        compressor = ctx.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.knee.value = 24;
        compressor.ratio.value = 3;
        compressor.attack.value = 0.01;
        compressor.release.value = 0.2;

        masterGain = ctx.createGain();
        masterGain.gain.value = Math.max(0.0001, volume * 0.42);

        analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyser.smoothingTimeConstant = 0.72;

        masterFilter.connect(compressor);
        compressor.connect(masterGain);
        masterGain.connect(analyser);
        analyser.connect(ctx.destination);

        const sr = ctx.sampleRate;
        noiseBuffer = ctx.createBuffer(1, sr, sr);
        const ch = noiseBuffer.getChannelData(0);
        for (let i = 0; i < sr; i++) {
          ch[i] = Math.random() * 2 - 1;
        }
      } catch {
        ctx = null;
        masterFilter = null;
        compressor = null;
        masterGain = null;
        analyser = null;
        noiseBuffer = null;
        return null;
      }
    }
    if (ctx.state === "suspended") {
      try {
        ctx.resume().catch(() => {});
      } catch {
        // Ignore resume errors in restricted WebViews
      }
    }
    return ctx;
  }

  function playEpiano(freq, time, dur, vel = 0.8, musicBox = false) {
    if (!ctx || !freq) return;
    const scaled = freq * pitchScale;
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(scaled, time);

    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(scaled * 2, time);

    const g2 = ctx.createGain();
    g2.gain.value = musicBox ? 0.16 : 0.09;

    const peak = (musicBox ? 0.22 : 0.26) * vel;
    const decayDur = musicBox ? Math.max(0.42, dur * 1.15) : Math.max(0.28, dur * 1.05);

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(
      Math.max(0.0008, peak * 0.28),
      time + Math.min(0.22, decayDur * 0.45)
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, time + decayDur);

    osc1.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(masterFilter);

    osc1.start(time);
    osc2.start(time);
    osc1.stop(time + decayDur + 0.03);
    osc2.stop(time + decayDur + 0.03);
  }

  function playPad(notes, time, dur, vel = 0.35) {
    if (!ctx || !notes?.length) return;
    const filt = ctx.createBiquadFilter();
    filt.type = "lowpass";
    filt.frequency.value = 1150;
    const gain = ctx.createGain();
    const peak = (0.14 / notes.length) * vel;

    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.14);
    gain.gain.setValueAtTime(peak * 0.85, Math.max(time + 0.18, time + dur - 0.16));
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.08);

    filt.connect(gain);
    gain.connect(masterFilter);

    notes.forEach((n, idx) => {
      const f = noteToFreq(n) * pitchScale;
      if (!f) return;
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(f, time);
      osc.detune.value = (idx - 1) * 4;
      osc.connect(filt);
      osc.start(time);
      osc.stop(time + dur + 0.12);
    });
  }

  function playBass(freq, time, dur, vel = 0.65) {
    if (!ctx || !freq) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq * pitchScale, time);

    const peak = 0.22 * vel;
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(peak, time + 0.012);
    gain.gain.exponentialRampToValueAtTime(peak * 0.65, time + dur * 0.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + dur + 0.04);

    osc.connect(gain);
    gain.connect(masterFilter);
    osc.start(time);
    osc.stop(time + dur + 0.07);
  }

  function scheduleQuarterBeat(track, beatIdx, time) {
    const spb = 60 / track.bpm;
    const bpb = track.beatsPerBar || 4;
    const bar = Math.floor(beatIdx / bpb);
    const beatInBar = beatIdx % bpb;
    const chord = track.chords.find((c) => c.bar === bar);

    for (const [bStart, note, dur, vel] of track.melody) {
      if (bStart >= beatIdx && bStart < beatIdx + 1) {
        const offset = (bStart - beatIdx) * spb;
        const f = noteToFreq(note);
        playEpiano(f, time + offset, dur * spb, vel, track.leadVoice === "musicbox");
      }
    }

    if (chord) {
      const halfBar = Math.floor(bpb / 2);
      const isSecondHalf = bpb === 4 && beatInBar >= halfBar && chord.split;
      const active = isSecondHalf ? chord.split : chord;

      if (beatInBar === 0 || (bpb === 4 && beatInBar === halfBar && chord.split)) {
        const padBeats = chord.split ? halfBar : bpb;
        playPad(active.pad, time, padBeats * spb, track.leadVoice === "musicbox" ? 0.36 : 0.5);
        playBass(noteToFreq(active.bass), time, Math.max(1.2, padBeats * 0.85) * spb, 0.68);
      }

      if (track.arpPattern?.length) {
        const idx = track.arpPattern[beatInBar % track.arpPattern.length];
        const arpNote = active.pad[idx % active.pad.length];
        playEpiano(noteToFreq(arpNote), time, 0.65 * spb, 0.22, track.leadVoice === "musicbox");
      }
    }
  }

  function startScheduler() {
    clearInterval(schedTimer);
    const lookaheadSec = 0.16;
    schedTimer = setInterval(() => {
      if (!playing || !ctx) return;
      const now = ctx.currentTime;
      if (lastTickAt) {
        elapsedSec += Math.max(0, now - lastTickAt);
      }
      lastTickAt = now;

      const track = TRACKS[trackIndex];
      const spb = 60 / track.bpm;
      const bpb = track.beatsPerBar || 4;
      const totalBeats = track.bars * bpb;

      while (nextBeatTime < now + lookaheadSec) {
        scheduleQuarterBeat(track, currentBeatInLoop, nextBeatTime);
        currentBeatInLoop += 1;
        nextBeatTime += spb;

        if (currentBeatInLoop >= totalBeats) {
          currentBeatInLoop = 0;
          loopsDone += 1;
          if (loopsDone >= (track.loopsPerPlay || 2)) {
            loopsDone = 0;
            trackIndex = (trackIndex + 1) % TRACKS.length;
            elapsedSec = 0;
          }
        }
      }
      notify();
    }, 50);
  }

  function stopScheduler(fadeOut = true) {
    clearInterval(schedTimer);
    schedTimer = null;
    lastTickAt = 0;
    if (ctx && masterGain && fadeOut) {
      const now = ctx.currentTime;
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setTargetAtTime(0.0001, now, 0.025);
    }
  }

  function play() {
    clearTimeout(finaleFadeTimer);
    finaleFadeTimer = null;
    const audioCtx = ensureContext();
    if (!audioCtx || playing) return;

    playing = true;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.42), now, 0.035);

    const track = TRACKS[trackIndex];
    const spb = 60 / track.bpm;
    nextBeatTime = now + 0.08;

    if (currentBeatInLoop === 0 && track.pickup) {
      playEpiano(noteToFreq(track.pickup.note), now + 0.02, spb * 0.9, track.pickup.vel * 0.85, true);
      nextBeatTime = now + spb * 0.65;
    }

    lastTickAt = now;
    startScheduler();
    notify();
  }

  function pause() {
    clearTimeout(finaleFadeTimer);
    finaleFadeTimer = null;
    if (!playing) return;
    playing = false;
    stopScheduler(true);
    notify();
  }

  function togglePlay() {
    if (playing) pause();
    else play();
  }

  async function tryAutoPlay() {
    const audioCtx = ensureContext();
    if (!audioCtx) return false;
    if (playing) return true;
    try {
      await Promise.race([
        audioCtx.resume().catch(() => {}),
        new Promise((resolve) => setTimeout(resolve, 120))
      ]);
    } catch {
      return false;
    }
    if (audioCtx.state === "running") {
      play();
      return true;
    }
    return false;
  }

  function stop() {
    clearTimeout(finaleFadeTimer);
    finaleFadeTimer = null;
    playing = false;
    stopScheduler(true);
    currentBeatInLoop = 0;
    loopsDone = 0;
    elapsedSec = 0;
    notify();
  }

  function selectTrack(idx, autoStart = true) {
    const safeIdx = ((idx % TRACKS.length) + TRACKS.length) % TRACKS.length;
    const wasPlaying = playing;
    if (playing) {
      stopScheduler(true);
      playing = false;
    }
    trackIndex = safeIdx;
    currentBeatInLoop = 0;
    loopsDone = 0;
    elapsedSec = 0;
    if (autoStart || wasPlaying) {
      play();
    } else {
      notify();
    }
  }

  function next() {
    selectTrack(trackIndex + 1, playing);
  }

  function prev() {
    selectTrack(trackIndex - 1, playing);
  }

  function setVolume(val01) {
    volume = Math.max(0, Math.min(1, Number(val01) || 0));
    if (ctx && masterGain && playing) {
      masterGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.42), ctx.currentTime, 0.02);
    }
    notify();
  }

  function playModemDial() {
    const audioCtx = ensureContext();
    if (!audioCtx || !noiseBuffer || volume <= 0) return;
    const sfxGain = audioCtx.createGain();
    sfxGain.gain.value = Math.max(0.03, volume * 0.22);
    sfxGain.connect(audioCtx.destination);

    const tones = [
      [697, 1209],
      [770, 1477],
      [697, 1477]
    ];
    const t0 = audioCtx.currentTime + 0.02;
    tones.forEach(([f1, f2], idx) => {
      const start = t0 + idx * 0.14;
      [f1, f2].forEach((freq) => {
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, start);
        g.gain.setValueAtTime(0.0001, start);
        g.gain.linearRampToValueAtTime(0.24, start + 0.008);
        g.gain.setValueAtTime(0.22, start + 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, start + 0.105);
        osc.connect(g);
        g.connect(sfxGain);
        osc.start(start);
        osc.stop(start + 0.12);
      });
    });

    const hsStart = t0 + 0.48;
    const carrier = audioCtx.createOscillator();
    const cg = audioCtx.createGain();
    carrier.type = "sine";
    carrier.frequency.setValueAtTime(2100, hsStart);
    carrier.frequency.setValueAtTime(1650, hsStart + 0.22);
    carrier.frequency.setValueAtTime(2100, hsStart + 0.42);
    cg.gain.setValueAtTime(0.0001, hsStart);
    cg.gain.linearRampToValueAtTime(0.14, hsStart + 0.04);
    cg.gain.setValueAtTime(0.1, hsStart + 0.55);
    cg.gain.exponentialRampToValueAtTime(0.0001, hsStart + 0.72);
    carrier.connect(cg);
    cg.connect(sfxGain);
    carrier.start(hsStart);
    carrier.stop(hsStart + 0.75);

    const hiss = audioCtx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1850;
    bp.Q.value = 1.6;
    const hg = audioCtx.createGain();
    hg.gain.setValueAtTime(0.0001, hsStart + 0.26);
    hg.gain.linearRampToValueAtTime(0.16, hsStart + 0.36);
    hg.gain.exponentialRampToValueAtTime(0.0001, hsStart + 0.92);
    hiss.connect(bp);
    bp.connect(hg);
    hg.connect(sfxGain);
    hiss.start(hsStart + 0.25);
    hiss.stop(hsStart + 0.96);
  }

  function playReplyChime() {
    if (!sfxEnabled || volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.01;
    const vol = Math.max(0.03, volume * 0.22);
    const notes = [
      [noteToFreq("E5"), 0, 0.11],
      [noteToFreq("A5"), 0.09, 0.15]
    ];
    for (const [freq, off, dur] of notes) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0 + off);
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.linearRampToValueAtTime(vol, t0 + off + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0 + off);
      osc.stop(t0 + off + dur + 0.02);
    }
  }

  function playAlertBeep() {
    if (!sfxEnabled || volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.01;
    const vol = Math.max(0.03, volume * 0.2);
    const notes = [
      [noteToFreq("G5"), 0, 0.075],
      [noteToFreq("E5"), 0.08, 0.1]
    ];
    for (const [freq, off, dur] of notes) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, t0 + off);
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.linearRampToValueAtTime(vol, t0 + off + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0 + off);
      osc.stop(t0 + off + dur + 0.02);
    }
  }

  function stopRiftNoiseNodes(fadeSec = 0.35) {
    if (!ctx) return;
    const oldNoise = riftNoiseNode;
    const oldGain = riftNoiseGain;
    const oldLfo = riftLfoNode;
    const oldHum = riftHumNode;
    const oldHumGain = riftHumGain;
    riftNoiseNode = null;
    riftNoiseGain = null;
    riftLfoNode = null;
    riftHumNode = null;
    riftHumGain = null;
    const now = ctx.currentTime;
    for (const g of [oldGain, oldHumGain]) {
      if (!g) continue;
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(Math.max(0.0001, g.gain.value || 0.0001), now);
        g.gain.exponentialRampToValueAtTime(0.0001, now + fadeSec);
      } catch {
        // Ignore stopped node scheduling
      }
    }
    setTimeout(() => {
      try { oldNoise?.stop(); } catch {}
      try { oldLfo?.stop(); } catch {}
      try { oldHum?.stop(); } catch {}
    }, Math.ceil((fadeSec + 0.08) * 1000));
  }

  function enterRiftAudio() {
    if (riftActive) return;
    riftActive = true;
    wasPlayingBeforeRift = playing;
    clearInterval(riftPitchTimer);
    clearTimeout(riftPauseTimer);

    const audioCtx = ensureContext();
    if (!audioCtx) return;

    if (playing) {
      const now = audioCtx.currentTime;
      masterFilter?.frequency.cancelScheduledValues(now);
      masterFilter?.frequency.setValueAtTime(masterFilter.frequency.value || 3800, now);
      masterFilter?.frequency.exponentialRampToValueAtTime(980, now + 0.85);

      masterGain?.gain.cancelScheduledValues(now);
      masterGain?.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value || 0.0001), now);
      masterGain?.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);

      riftPauseTimer = setTimeout(() => {
        if (playing) {
          playing = false;
          stopScheduler(false);
          notify();
        }
      }, 880);
    }

    if (noiseBuffer && volume > 0) {
      const now = audioCtx.currentTime;
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      src.loop = true;

      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 380;
      bp.Q.value = 1.1;

      const gain = audioCtx.createGain();
      const baseVol = Math.max(0.012, volume * 0.055);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(baseVol, now + 0.75);

      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.type = "sine";
      lfo.frequency.value = 0.22;
      lfoGain.gain.value = baseVol * 0.24;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(audioCtx.destination);
      src.start(now);
      lfo.start(now);

      riftNoiseNode = src;
      riftNoiseGain = gain;
      riftLfoNode = lfo;

      // Subtle 1999 chassis/fan low hum (110Hz) for late-night machine-room atmosphere
      const hum = audioCtx.createOscillator();
      const humGain = audioCtx.createGain();
      hum.type = "sine";
      hum.frequency.value = 110;
      const humVol = Math.max(0.004, volume * 0.018);
      humGain.gain.setValueAtTime(0.0001, now);
      humGain.gain.linearRampToValueAtTime(humVol, now + 0.9);
      hum.connect(humGain);
      humGain.connect(audioCtx.destination);
      hum.start(now);
      riftHumNode = hum;
      riftHumGain = humGain;
    }
  }

  function dipRiftAmbient(durationMs = 2000) {
    if (!ctx || !riftNoiseGain) return;
    const now = ctx.currentTime;
    const base = Math.max(0.012, volume * 0.055);
    const low = Math.max(0.002, base * 0.35);
    const durSec = Math.max(0.6, durationMs / 1000);
    try {
      riftNoiseGain.gain.cancelScheduledValues(now);
      riftNoiseGain.gain.setValueAtTime(Math.max(0.002, riftNoiseGain.gain.value || base), now);
      riftNoiseGain.gain.linearRampToValueAtTime(low, now + 0.35);
      riftNoiseGain.gain.setValueAtTime(low, now + durSec * 0.72);
      riftNoiseGain.gain.linearRampToValueAtTime(base, now + durSec);
    } catch {
      // Ignore stopped audio node
    }
  }

  function snapCutRiftAudio() {
    clearInterval(riftPitchTimer);
    clearTimeout(riftPauseTimer);
    riftPitchTimer = null;
    riftPauseTimer = null;
    stopRiftNoiseNodes(0.04);
    playCarrierLost(true);
  }

  function exitRiftAudio() {
    if (!riftActive) return;
    riftActive = false;
    clearInterval(riftPitchTimer);
    clearTimeout(riftPauseTimer);
    riftPitchTimer = null;
    riftPauseTimer = null;
    stopRiftNoiseNodes(0.35);

    pitchScale = 1;
    if (ctx && masterFilter) {
      const now = ctx.currentTime;
      masterFilter.frequency.cancelScheduledValues(now);
      masterFilter.frequency.setTargetAtTime(3800, now, 0.14);
    }
    if (wasPlayingBeforeRift) {
      wasPlayingBeforeRift = false;
      if (playing && ctx && masterGain) {
        const now = ctx.currentTime;
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.42), now, 0.08);
      } else {
        play();
      }
    }
  }

  function softFadeOutForFinale() {
    clearTimeout(finaleFadeTimer);
    finaleFadeTimer = null;
    if (!playing || !ctx || !masterGain) return;
    const now = ctx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value || 0.0001), now);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
    finaleFadeTimer = setTimeout(() => {
      finaleFadeTimer = null;
      if (playing) {
        playing = false;
        stopScheduler(false);
        notify();
      }
    }, 950);
  }

  function playAuldLangSyneCoda() {
    clearTimeout(finaleFadeTimer);
    finaleFadeTimer = null;
    const audioCtx = ensureContext();
    if (!audioCtx || volume <= 0) return;

    stopScheduler(false);
    playing = true;
    pitchScale = 1;
    trackIndex = 0; // auld-lang-syne
    currentBeatInLoop = 48; // bars 12-15 warm coda
    loopsDone = 1;
    elapsedSec = 33;

    const now = audioCtx.currentTime;
    if (masterFilter) {
      masterFilter.frequency.cancelScheduledValues(now);
      masterFilter.frequency.setValueAtTime(3800, now);
    }
    if (masterGain) {
      masterGain.gain.cancelScheduledValues(now);
      masterGain.gain.setValueAtTime(0.0001, now);
      masterGain.gain.linearRampToValueAtTime(Math.max(0.0001, volume * 0.34), now + 1.4);
    }

    nextBeatTime = now + 0.12;
    lastTickAt = now;
    startScheduler();
    notify();
  }

  function playTapeFlip() {
    const audioCtx = ensureContext();
    if (!audioCtx || !noiseBuffer || volume <= 0) return;
    const t0 = audioCtx.currentTime + 0.01;
    const out = audioCtx.createGain();
    out.gain.value = Math.max(0.03, volume * 0.22);
    out.connect(audioCtx.destination);

    // Two low mechanical cassette clicks
    for (const off of [0, 0.14]) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(off === 0 ? 155 : 210, t0 + off);
      osc.frequency.exponentialRampToValueAtTime(58, t0 + off + 0.055);
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.linearRampToValueAtTime(0.38, t0 + off + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + 0.06);
      osc.connect(g);
      g.connect(out);
      osc.start(t0 + off);
      osc.stop(t0 + off + 0.07);
    }

    // 0.85s magnetic tape hiss
    const hiss = audioCtx.createBufferSource();
    hiss.buffer = noiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2400;
    bp.Q.value = 1.2;
    const hg = audioCtx.createGain();
    hg.gain.setValueAtTime(0.0001, t0 + 0.12);
    hg.gain.linearRampToValueAtTime(0.16, t0 + 0.28);
    hg.gain.setValueAtTime(0.13, t0 + 0.72);
    hg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.98);
    hiss.connect(bp);
    bp.connect(hg);
    hg.connect(out);
    hiss.start(t0 + 0.12);
    hiss.stop(t0 + 1.0);
  }

  function playOicqBeep() {
    const audioCtx = ensureContext();
    if (!audioCtx || volume <= 0) return;
    const t0 = audioCtx.currentTime + 0.01;
    const vol = Math.max(0.025, volume * 0.18);
    for (let i = 0; i < 4; i++) {
      const start = t0 + i * 0.09;
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1280, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(vol, start + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.045);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(start);
      osc.stop(start + 0.055);
    }
  }

  function playDingToast() {
    const audioCtx = ensureContext();
    if (!audioCtx || volume <= 0) return;
    const t0 = audioCtx.currentTime + 0.01;
    const vol = Math.max(0.02, volume * 0.16);
    for (const [freq, ratio] of [[1046.5, 1], [2093, 0.35]]) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol * ratio, t0 + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.35);
    }
  }

  function playMidnightChime() {
    const audioCtx = ensureContext();
    if (!audioCtx || volume <= 0) return;
    const t0 = audioCtx.currentTime + 0.02;
    const vol = Math.max(0.03, volume * 0.22);
    const chord = [
      [261.63, 0, 1.9, 1.0],
      [392.0, 0.04, 1.85, 0.72],
      [523.25, 0.08, 1.8, 0.56]
    ];
    for (const [freq, off, dur, ratio] of chord) {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, t0 + off);
      g.gain.setValueAtTime(0.0001, t0 + off);
      g.gain.linearRampToValueAtTime(vol * ratio, t0 + off + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + off + dur);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0 + off);
      osc.stop(t0 + off + dur + 0.05);
    }
  }

  function playHddThinkTick() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !noiseBuffer) return;
    const t0 = audioCtx.currentTime + 0.005;
    const out = audioCtx.createGain();
    out.gain.value = Math.max(0.012, volume * 0.09);
    out.connect(audioCtx.destination);

    // Tiny HDD seek click + low mechanical thud
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 1750 + Math.random() * 420;
    bp.Q.value = 3.2;
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.35, t0 + 0.003);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.028);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(out);
    src.start(t0);
    src.stop(t0 + 0.036);

    const osc = audioCtx.createOscillator();
    const og = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, t0);
    osc.frequency.exponentialRampToValueAtTime(68, t0 + 0.026);
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(0.24, t0 + 0.003);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.03);
    osc.connect(og);
    og.connect(out);
    osc.start(t0);
    osc.stop(t0 + 0.036);
  }

  function playNeuralPulse() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.005;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(860 + Math.random() * 140, t0);
    const v = Math.max(0.006, volume * 0.035);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.055);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.065);
  }

  function playTypeTick(side = "1999") {
    if (volume <= 0) return;
    const nowMs = performance.now();
    const minGap = side === "2026" ? 54 : 68;
    if (nowMs - lastTypeTickAt < minGap) return;
    lastTypeTickAt = nowMs;

    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.002;
    if (side === "paper" && noiseBuffer) {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 3100 + Math.random() * 500;
      bp.Q.value = 2.0;
      const g = audioCtx.createGain();
      const v = Math.max(0.006, volume * 0.032);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.02);
      src.connect(bp);
      bp.connect(g);
      g.connect(audioCtx.destination);
      src.start(t0);
      src.stop(t0 + 0.026);
      return;
    }

    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    if (side === "2026") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(1120 + Math.random() * 140, t0);
      const v = Math.max(0.004, volume * 0.022);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.016);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.022);
    } else {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(185 + Math.random() * 35, t0);
      const v = Math.max(0.007, volume * 0.038);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(v, t0 + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.02);
      osc.connect(g);
      g.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.026);
    }
  }

  function startTapeAmbient() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;

    const now = audioCtx.currentTime;
    // Gently duck active BGM while the faint cassette motif plays
    if (playing && masterGain && !tapeDuckedBgm) {
      tapeDuckedBgm = true;
      try {
        masterGain.gain.cancelScheduledValues(now);
        masterGain.gain.setValueAtTime(Math.max(0.0001, masterGain.gain.value || 0.0001), now);
        masterGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.09), now, 0.14);
      } catch {}
    }

    if (!tapeAmbNode && noiseBuffer) {
      try {
        const src = audioCtx.createBufferSource();
        src.buffer = noiseBuffer;
        src.loop = true;
        const bp = audioCtx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.value = 2300;
        bp.Q.value = 0.9;
        const g = audioCtx.createGain();
        const target = Math.max(0.006, volume * 0.03);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(target, now + 0.45);
        src.connect(bp);
        bp.connect(g);
        g.connect(audioCtx.destination);
        src.start(now);
        tapeAmbNode = src;
        tapeAmbGain = g;
      } catch {}
    }

    // Play a warm ~3.6s lo-fi nostalgic electric-piano snippet (100% original motif)
    while (tapeSnippetNodes.length) {
      const oldOsc = tapeSnippetNodes.pop();
      try { oldOsc.stop(); } catch {}
    }
    try {
      const lp = audioCtx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 1350;
      lp.Q.value = 0.8;
      lp.connect(audioCtx.destination);

      const motif = [
        ["E4", 0.35, 0.55],
        ["G4", 0.8, 0.45],
        ["B4", 1.2, 0.55],
        ["C5", 1.65, 0.7],
        ["A4", 2.2, 0.45],
        ["G4", 2.6, 0.45],
        ["E4", 3.0, 0.85]
      ];
      const baseVol = Math.max(0.012, volume * 0.075);
      for (const [note, off, dur] of motif) {
        const freq = noteToFreq(note);
        if (!freq) continue;
        const t0 = now + off;
        const o1 = audioCtx.createOscillator();
        const o2 = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o1.type = "sine";
        o2.type = "triangle";
        o1.frequency.setValueAtTime(freq, t0);
        o2.frequency.setValueAtTime(freq, t0);
        o1.detune.value = -7;
        o2.detune.value = 7;

        const g2 = audioCtx.createGain();
        g2.gain.value = 0.25;

        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(baseVol, t0 + 0.028);
        g.gain.exponentialRampToValueAtTime(Math.max(0.0004, baseVol * 0.35), t0 + dur * 0.55);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur + 0.14);

        o1.connect(g);
        o2.connect(g2);
        g2.connect(g);
        g.connect(lp);

        o1.start(t0);
        o2.start(t0);
        o1.stop(t0 + dur + 0.18);
        o2.stop(t0 + dur + 0.18);
        tapeSnippetNodes.push(o1, o2);
      }
    } catch {}
  }

  function stopTapeAmbient() {
    if (!ctx) return;
    if (!tapeAmbNode && !tapeSnippetNodes.length && !tapeDuckedBgm) return;
    const oldSrc = tapeAmbNode;
    const oldGain = tapeAmbGain;
    tapeAmbNode = null;
    tapeAmbGain = null;
    const now = ctx.currentTime;
    if (oldGain) {
      try {
        oldGain.gain.cancelScheduledValues(now);
        oldGain.gain.setValueAtTime(Math.max(0.0001, oldGain.gain.value || 0.0001), now);
        oldGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
      } catch {}
    }
    if (oldSrc) {
      setTimeout(() => {
        try { oldSrc.stop(); } catch {}
      }, 360);
    }
    while (tapeSnippetNodes.length) {
      const osc = tapeSnippetNodes.pop();
      try { osc.stop(); } catch {}
    }
    if (tapeDuckedBgm) {
      tapeDuckedBgm = false;
      if (playing && masterGain && !riftActive) {
        try {
          masterGain.gain.cancelScheduledValues(now);
          masterGain.gain.setTargetAtTime(Math.max(0.0001, volume * 0.42), now, 0.12);
        } catch {}
      }
    }
  }

  function playDialLookupHum() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.01;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1180, t0);
    osc.frequency.setValueAtTime(980, t0 + 0.25);
    osc.frequency.setValueAtTime(1120, t0 + 0.48);
    const v = Math.max(0.008, volume * 0.042);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.05);
    g.gain.setValueAtTime(v * 0.8, t0 + 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.78);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.82);
  }

  function playPaperRustle() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !noiseBuffer) return;
    const t0 = audioCtx.currentTime + 0.005;
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1400, t0);
    bp.frequency.exponentialRampToValueAtTime(2200, t0 + 0.16);
    bp.Q.value = 1.4;
    const g = audioCtx.createGain();
    const v = Math.max(0.01, volume * 0.065);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.18);
    src.connect(bp);
    bp.connect(g);
    g.connect(audioCtx.destination);
    src.start(t0);
    src.stop(t0 + 0.22);
  }

  function playStampThud() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.005;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(125, t0);
    osc.frequency.exponentialRampToValueAtTime(52, t0 + 0.11);
    const v = Math.max(0.025, volume * 0.18);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.16);
    if (noiseBuffer) {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuffer;
      const bp = audioCtx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 950;
      bp.Q.value = 1.8;
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, t0);
      ng.gain.linearRampToValueAtTime(v * 0.45, t0 + 0.004);
      ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.06);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(audioCtx.destination);
      src.start(t0);
      src.stop(t0 + 0.075);
    }
  }

  function playCounterTick() {
    if (volume <= 0) return;
    const nowMs = performance.now();
    if (nowMs - lastCounterTickAt < 48) return;
    lastCounterTickAt = nowMs;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.002;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, t0);
    const v = Math.max(0.005, volume * 0.032);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.022);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.028);
  }

  function playClockTick() {
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx) return;
    const t0 = audioCtx.currentTime + 0.005;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920, t0);
    osc.frequency.exponentialRampToValueAtTime(380, t0 + 0.03);
    const v = Math.max(0.015, volume * 0.11);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.045);
    osc.connect(g);
    g.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.055);
  }

  function playCarrierLost(force = false) {
    if (!force && !sfxEnabled) return;
    if (volume <= 0) return;
    const audioCtx = ensureContext();
    if (!audioCtx || !noiseBuffer) return;
    const t0 = audioCtx.currentTime + 0.01;
    const sfxGain = audioCtx.createGain();
    sfxGain.gain.value = Math.max(0.03, volume * 0.2);
    sfxGain.connect(audioCtx.destination);

    // Falling carrier tone (1800Hz -> 420Hz)
    const osc = audioCtx.createOscillator();
    const og = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1800, t0);
    osc.frequency.exponentialRampToValueAtTime(420, t0 + 0.42);
    og.gain.setValueAtTime(0.0001, t0);
    og.gain.linearRampToValueAtTime(0.18, t0 + 0.02);
    og.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.46);
    osc.connect(og);
    og.connect(sfxGain);
    osc.start(t0);
    osc.stop(t0 + 0.48);

    // Soft 0.5s band-passed static burst
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuffer;
    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1900, t0);
    bp.frequency.exponentialRampToValueAtTime(850, t0 + 0.46);
    bp.Q.value = 1.4;
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.0001, t0);
    ng.gain.linearRampToValueAtTime(0.22, t0 + 0.03);
    ng.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    src.connect(bp);
    bp.connect(ng);
    ng.connect(sfxGain);
    src.start(t0);
    src.stop(t0 + 0.52);
  }

  function setSfxEnabled(enabled, withDialEasterEgg = false) {
    sfxEnabled = Boolean(enabled);
    if (sfxEnabled && withDialEasterEgg) {
      playModemDial();
    }
    notify();
  }

  function getFrequencyData(target) {
    if (!target) return;
    if (playing && analyser) {
      analyser.getByteFrequencyData(decayData);
      const len = Math.min(target.length, decayData.length);
      for (let i = 0; i < len; i++) target[i] = decayData[i];
    } else {
      for (let i = 0; i < target.length; i++) {
        target[i] = Math.max(0, Math.floor(target[i] * 0.82));
      }
    }
  }

  function getTracks() {
    return TRACKS.map(({ id, title, shortTitle, tag }) => ({ id, title, shortTitle, tag }));
  }

  function getState() {
    return {
      playing,
      trackIndex,
      track: TRACKS[trackIndex],
      elapsedSec,
      volume,
      sfxEnabled
    };
  }

  return {
    getTracks,
    getState,
    play,
    pause,
    togglePlay,
    tryAutoPlay,
    stop,
    next,
    prev,
    selectTrack,
    setVolume,
    setSfxEnabled,
    playReplyChime,
    playAlertBeep,
    playCarrierLost,
    enterRiftAudio,
    exitRiftAudio,
    dipRiftAmbient,
    snapCutRiftAudio,
    softFadeOutForFinale,
    playAuldLangSyneCoda,
    playTapeFlip,
    playOicqBeep,
    playDingToast,
    playMidnightChime,
    playHddThinkTick,
    playNeuralPulse,
    playTypeTick,
    startTapeAmbient,
    stopTapeAmbient,
    playDialLookupHum,
    playPaperRustle,
    playStampThud,
    playCounterTick,
    playClockTick,
    getFrequencyData
  };
}
