// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Kids TV: sound effects and an original theme tune, made from simple waves.
// Copyright (C) 2026 carol.
"use strict";

var SOUND_RATE = 22050;

var synth = (function () {
  const R = SOUND_RATE;
  function tone(freq, dur, vol, kind, decay, fEnd, attack) {
    vol = vol === undefined ? 0.4 : vol; kind = kind || "sine"; decay = decay === undefined ? 6 : decay; attack = attack || 0.006;
    const n = Math.floor(R * dur), out = new Float32Array(n);
    let ph = 0;
    for (let i = 0; i < n; i++) {
      const t = i / R, f = fEnd === undefined || fEnd === null ? freq : freq + (fEnd - freq) * i / n;
      ph += 2 * Math.PI * f / R;
      let s;
      if (kind === "square") s = Math.sin(ph) >= 0 ? 0.5 : -0.5;
      else if (kind === "tri") s = 2 / Math.PI * Math.asin(Math.sin(ph));
      else if (kind === "saw") s = ((ph / (2 * Math.PI)) % 1) * 2 - 1;
      else s = Math.sin(ph) + 0.2 * Math.sin(2 * ph);
      const env = Math.min(1, t / attack) * Math.exp(-t * decay) * Math.min(1, (dur - t) * 60);
      out[i] = s * env * vol;
    }
    return out;
  }
  function noise(dur, vol, decay, smooth, swell, seed) {
    vol = vol === undefined ? 0.4 : vol; decay = decay === undefined ? 20 : decay; smooth = smooth || 1;
    let a = seed || 7;
    const rnd = () => { a = (a * 1103515245 + 12345) & 0x7fffffff; return a / 0x3fffffff - 1; };
    const n = Math.floor(R * dur), out = new Float32Array(n), raw = new Float32Array(n);
    for (let i = 0; i < n; i++) raw[i] = rnd();
    let acc = 0;
    for (let i = 0; i < n; i++) {
      let v = raw[i];
      if (smooth > 1) { acc += raw[i]; if (i >= smooth) acc -= raw[i - smooth]; v = acc / smooth * 1.8; }
      const t = i / R, env = swell ? Math.sin(Math.PI * t / dur) : Math.exp(-t * decay);
      out[i] = v * env * vol;
    }
    return out;
  }
  function mix(parts) {
    let end = 0;
    for (const [off, s] of parts) end = Math.max(end, Math.floor(off * R) + s.length);
    const buf = new Float32Array(end);
    for (const [off, s] of parts) { const o = Math.floor(off * R); for (let i = 0; i < s.length; i++) buf[o + i] += s[i]; }
    return buf;
  }
  function arp(freqs, gap, dur, vol, kind, decay) { return mix(freqs.map((f, i) => [i * gap, tone(f, dur, vol, kind, decay)])); }
  return { tone, noise, mix, arp };
})();

var NOTE = function (name) {
  // "C4", "F#5", "Bb3" -> frequency
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) return 0;
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, (base + (Number(m[3]) - 4) * 12) / 12);
};

var SOUND_DEFS = (function () {
  const { tone: t, noise: nz, mix: m, arp } = synth;
  const d = {};
  d.click = () => m([[0, nz(0.02, 0.4, 120)], [0, t(1200, 0.03, 0.2, "sine", 80)]]);
  d.tv_on = () => m([[0, nz(0.25, 0.35, 0, 30, true, 5)], [0.05, t(200, 0.4, 0.2, "sine", 3, 1600)], [0.35, t(1568, 0.15, 0.15, "sine", 12)]]);
  d.channel = () => m([[0, nz(0.12, 0.3, 25, 1, false, 8)], [0.08, t(880, 0.06, 0.2, "square", 30)]]);
  d.page = () => t(660, 0.06, 0.18, "tri", 30, 880);
  d.favorite = () => arp([784, 988, 1319], 0.06, 0.2, 0.25, "sine", 10);
  d.unfavorite = () => arp([988, 659], 0.07, 0.15, 0.22, "sine", 12);
  d.right = () => arp([784, 1047, 1319], 0.07, 0.25, 0.28, "tri", 9);
  d.wrong = () => m([[0, t(220, 0.25, 0.3, "square", 8, 160)], [0.12, t(196, 0.25, 0.25, "square", 8, 140)]]);
  d.quiz_done = () => m([...[523, 659, 784, 1047, 1319].map((f, i) => [i * 0.1, t(f, 0.4, 0.22, "square", 6)]), [0.5, t(1568, 0.8, 0.2, "tri", 2)]]);
  d.link = () => arp([660, 990], 0.06, 0.12, 0.22, "sine", 15);
  d.nothing = () => t(330, 0.15, 0.2, "tri", 12, 250);
  return d;
})();
var SOUND_NAMES = Object.keys(SOUND_DEFS);
var makeSound = function (name) { return SOUND_DEFS[name] ? SOUND_DEFS[name]() : null; };

var NOTE = function (name) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!m) return 0;
  const base = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 }[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0);
  return 440 * Math.pow(2, (base + (Number(m[3]) - 4) * 12) / 12);
};
// The Sona Kids TV theme, written for this app.
var MUSIC = {
  theme: { bpm: 120, lead: "C5 - E5 G5 C6 - B5 A5 | G5 - E5 - C5 - - . | D5 - F5 A5 D6 - C6 B5 | A5 - G5 - E5 - - . | F5 - A5 - C6 - A5 - | G5 - E5 - C5 - E5 - | D5 E5 F5 G5 A5 - B5 - | C6 - - - . . . .",
    bass: "C3 . G3 . C3 . G3 . | A2 . E3 . A2 . E3 . | D3 . A3 . D3 . A3 . | G2 . D3 . G2 . B2 . | F2 . C3 . F2 . C3 . | C3 . G3 . A2 . E3 . | F2 . G2 . G2 . G2 . | C3 . G2 . C3 . . .", drums: "k.hsk.hs", vol: 0.42 }
};
var MUSIC_NAMES = Object.keys(MUSIC);
var makeMusic = function (name) {
  const song = MUSIC[name], R = SOUND_RATE, { tone, noise } = synth;
  const eighth = 60 / song.bpm / 2;
  const notes = line => line.replace(/\|/g, " ").trim().split(/\s+/);
  const lead = notes(song.lead), bass = notes(song.bass);
  const total = Math.max(lead.length, bass.length);
  const out = new Float32Array(Math.ceil(total * eighth * R) + R);
  const add = (at, s, v) => { const o = Math.floor(at * R); for (let i = 0; i < s.length && o + i < out.length; i++) out[o + i] += s[i] * v; };
  const play = (list, kind, vol, decay) => {
    for (let i = 0; i < list.length; i++) {
      const f = NOTE(list[i]);
      if (!f) continue;
      let len = 1; while (list[i + len] === "-") len++;
      add(i * eighth, tone(f, len * eighth * 0.95, vol, kind, decay), 1);
    }
  };
  play(lead, "square", 0.16, 1.5);
  play(lead, "tri", 0.1, 1.5);
  play(bass, "tri", 0.3, 2);
  for (let i = 0; i < total; i++) {
    const c = song.drums[i % song.drums.length];
    if (c === "k") add(i * eighth, tone(110, 0.15, 0.45, "sine", 18, 45), 1);
    if (c === "s") add(i * eighth, noise(0.12, 0.22, 28, 2, false, i + 3), 1);
    if (c === "h") add(i * eighth, noise(0.04, 0.1, 90, 1, false, i + 5), 1);
  }
  const len = Math.floor(total * eighth * R);
  const res = out.subarray(0, len);
  for (let i = 0; i < res.length; i++) res[i] = Math.max(-1, Math.min(1, res[i] * song.vol));
  return res;
};

// Make a WAV file (16 bit, mono) from samples. Used by the Linux app.
var wavBytes = function (samples) {
  const n = samples.length, buf = new Uint8Array(44 + n * 2), v = new DataView(buf.buffer);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) buf[o + i] = s.charCodeAt(i); };
  str(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); str(8, "WAVE"); str(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, SOUND_RATE, true); v.setUint32(28, SOUND_RATE * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, "data"); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, samples[i])) * 30000), true);
  return buf;
};

if (typeof module !== "undefined" && module.exports) module.exports = { SOUND_NAMES, MUSIC_NAMES, makeSound, makeMusic, wavBytes, SOUND_RATE };
