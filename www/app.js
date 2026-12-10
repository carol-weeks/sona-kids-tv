// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Kids TV for phones (Android) and Windows. Copyright (C) 2026 carol.
// The show list and sounds are the same files the Linux app uses.
"use strict";
const NAME = "Sona Kids TV";
const $ = id => document.getElementById(id);
const native = window.AppNative || null;
const DEFAULTS = { speech: true, rate: 1, sounds: true, effectsVolume: 90, music: true, musicVolume: 30, contrast: false, big: false };
const saved = (() => { try { return JSON.parse(localStorage.getItem("sonakidstv") || "{}"); } catch (e) { return {}; } })();
const S = Object.assign({}, DEFAULTS, saved.settings || {});
const D = { favorites: saved.favorites || [], quizzes: saved.quizzes || {} };
function save() { try { localStorage.setItem("sonakidstv", JSON.stringify({ settings: S, favorites: D.favorites, quizzes: D.quizzes })); } catch (e) { say("Could not save.", true); } }

// ---- Speech: the device's voice; the status line for screen readers.
let flip = false, lastText = "";
function say(text, urgent) {
  if (!text) return;
  lastText = text; flip = !flip;
  $("status").textContent = text + (flip ? "" : " ");
  if (!S.speech) return;
  if (native && native.speak) native.speak(text, S.rate, !!urgent);
  else if (window.speechSynthesis) { if (urgent) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text); u.rate = S.rate; speechSynthesis.speak(u); }
}

// ---- Sound
let ac = null; const buffers = {}; let musicNode = null, musicGain = null;
function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === "suspended") ac.resume(); return ac; }
function buffer(name, isMusic) {
  const key = (isMusic ? "m:" : "") + name;
  if (!buffers[key]) { const data = isMusic ? makeMusic(name) : makeSound(name); if (!data) return null; const b = ac.createBuffer(1, data.length, SOUND_RATE); b.copyToChannel(data, 0); buffers[key] = b; }
  return buffers[key];
}
function play(name) {
  if (!S.sounds || !audio()) return;
  const b = buffer(name); if (!b) return;
  const src = ac.createBufferSource(), g = ac.createGain();
  src.buffer = b; g.gain.value = S.effectsVolume / 100;
  src.connect(g).connect(ac.destination); src.start();
}
function music(on) {
  if (musicNode) { try { musicNode.stop(); } catch (e) { /* stopped */ } musicNode = null; }
  if (!on || !S.music || !audio()) return;
  musicNode = ac.createBufferSource(); musicNode.buffer = buffer("theme", true); musicNode.loop = true;
  musicGain = ac.createGain(); musicGain.gain.value = S.musicVolume / 100;
  musicNode.connect(musicGain).connect(ac.destination); musicNode.start();
}

// ---- Pages
function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else if (k.startsWith("aria-") || k === "role") e.setAttribute(k, v);
    else e[k] = v;
  }
  e.append(...kids); return e;
}
function button(text, fn, desc, sound) {
  const b = el("button", { type: "button", onclick: () => { audio(); play(sound || "click"); fn(); } }, text);
  if (desc) { b.setAttribute("aria-description", desc); b.title = desc; }
  return b;
}
let backFn = null;
function page(title, kids, focus, back) {
  backFn = back || null;
  const m = $("main"); m.textContent = "";
  const h = el("h1", { tabIndex: -1, textContent: title });
  m.append(h, ...kids);
  document.title = title + " - " + NAME;
  scrollTo(0, 0);
  (focus || h).focus();
}
function applyLooks() { document.body.classList.toggle("contrast", S.contrast); document.documentElement.classList.toggle("big", S.big); }
function check(label, key, after) { return el("label", { className: "opt" }, el("input", { type: "checkbox", checked: !!S[key], onchange: e => { S[key] = e.target.checked; save(); if (after) after(); } }), label); }
function select(label, items, current, onChange) {
  const s = el("select", { onchange: () => onChange(s.value) });
  for (const [v, t] of items) s.append(el("option", { value: String(v), textContent: t, selected: String(v) === String(current) }));
  return el("label", { className: "field" }, label, s);
}
function slider(label, key, after) { const r = el("input", { type: "range", min: 0, max: 100, step: 5, value: S[key], oninput: () => { S[key] = Number(r.value); save(); if (after) after(); } }); return el("label", { className: "field" }, label, r); }
const channelName = id => CHANNELS.find(c => c.id === id).name;
const points = () => Object.values(D.quizzes).reduce((a, q) => a + (q.points || 0), 0);
function showLabel(s) {
  const q = D.quizzes[s.id];
  return s.name + ", " + s.year + (s.quiz.length ? (q ? ", quiz " + q.score + " of " + q.total : ", has a quiz") : "") + (D.favorites.includes(s.id) ? ", favorite" : "");
}

function home() {
  music(true);
  const chans = CHANNELS.map(c => button(c.name, () => channel(c.id), SHOWS.filter(s => onChannel(s, c.id)).length + " shows", "channel"));
  page(NAME, [el("p", { textContent: "A guide to kids' TV shows, from 1990s favorites to today's learning shows: " + SHOWS.length + " shows, with quizzes and places to watch. You have " + points() + " quiz points." }),
    el("h2", { textContent: "Channels" }), ...chans,
    button("Find a show", find), button("My favorites (" + D.favorites.length + ")", favorites), button("My quiz points", log),
    button("Settings", settings), button("How to use Sona Kids TV", help)], chans[0]);
}
function list(title, shows, back, empty) {
  const items = shows.map(s => button(showLabel(s), () => showPage(s.id, () => list(title, shows, back, empty))));
  page(title, [el("p", { textContent: shows.length ? shows.length + " shows." : empty }), ...items, button("Back", back)], items[0], back);
}
function channel(id) { list(channelName(id), SHOWS.filter(s => onChannel(s, id)).sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)), home, ""); }
function favorites() { list("My favorites", D.favorites.map(id => SHOW[id]).filter(Boolean), home, "No favorites yet. On a show's page, choose Add to my favorites."); }
function find() {
  const box = el("input", { type: "search", "aria-label": "Type part of a show's name" });
  const found = el("div");
  const run = () => {
    found.textContent = "";
    const res = box.value.trim() ? searchShows(box.value) : [];
    for (const s of res) found.append(button(showLabel(s), () => showPage(s.id, find)));
    if (box.value.trim()) say(res.length ? res.length + " found." : "Nothing found.", true);
  };
  box.addEventListener("input", run);
  page("Find a show", [el("label", { className: "field" }, "Type part of a show's name", box), found, button("Back", home)], box, home);
}
function showPage(id, back) {
  const s = SHOW[id], q = D.quizzes[id];
  const fav = D.favorites.includes(id);
  const tv = el("div", { className: "tv", role: "img", "aria-label": "A TV showing " + s.name },
    el("div", { className: "screen", textContent: s.name }), el("div", { className: "knob k1" }), el("div", { className: "knob k2" }));
  const kids = [tv, el("p", { textContent: channelName(s.channel) + (s.also.length ? ", and Learning Shows" : "") + ". First shown in " + s.year + ". " + s.kind + "." }), el("p", { textContent: s.desc }),
    el("h2", { textContent: "About the show" }), el("p", { textContent: s.about })];
  const first = s.quiz.length ? button("Take the quiz: " + s.quiz.length + " questions", () => quiz(id, back)) : null;
  if (s.quiz.length) kids.push(el("p", { textContent: q ? "Your best quiz score: " + q.score + " of " + q.total + "." : "You have not taken the quiz yet. It is worth up to " + quizPoints(s) + " points." }), first);
  kids.push(el("h2", { textContent: "Where to watch" }), el("p", { textContent: "These open in your web browser and search for places that show it legally. Find audio description lists where the show has a spoken description of what is on screen." }));
  for (const [label, url] of watchLinks(s)) kids.push(button(label, () => openUrl(url), "Opens your web browser", "link"));
  kids.push(button(fav ? "Remove from my favorites" : "Add to my favorites", () => {
    if (fav) D.favorites = D.favorites.filter(x => x !== id); else D.favorites.push(id);
    save(); play(fav ? "unfavorite" : "favorite"); showPage(id, back); say(fav ? "Removed from favorites." : "Added to favorites.", true);
  }), button("Back", back));
  page(s.name, kids, first || kids.find(k => k.tagName === "BUTTON"), back);
  play("tv_on");
}
function openUrl(url) {
  if (native && native.openUrl) native.openUrl(url);
  else window.open(url, "_blank", "noopener");
  say("Opening your web browser.", true);
}
function quiz(id, back) {
  const s = SHOW[id], qs = makeQuiz(s);
  let i = 0, score = 0;
  const ask = () => {
    const [q, choices, right] = qs[i];
    const result = el("p");
    const next = button(i + 1 < qs.length ? "Next question" : "See my score", () => { i++; if (i < qs.length) ask(); else done(); });
    next.hidden = true;
    const bs = choices.map((c, k) => button((k + 1) + ". " + c, () => {
      if (!next.hidden) return;
      const ok = k === right; if (ok) score++;
      play(ok ? "right" : "wrong");
      result.textContent = ok ? "Right!" : "Not quite. The answer is: " + choices[right] + ".";
      bs.forEach(b => b.disabled = true);
      next.hidden = false; next.focus(); say(result.textContent, true);
    }));
    page(s.name + " quiz", [el("p", { textContent: "Question " + (i + 1) + " of " + qs.length + "." }), el("h2", { textContent: q }), ...bs, result, next], bs[0], () => showPage(id, back));
    say("Question " + (i + 1) + ". " + q + " " + choices.map((c, k) => (k + 1) + ": " + c).join(". "), true);
  };
  const done = () => {
    const total = qs.length, pts = score * 10, old = D.quizzes[id];
    if (!old || score >= old.score) D.quizzes[id] = { score, total, points: pts };
    save(); play("quiz_done");
    const msg = "You got " + score + " of " + total + ". " + (score === total ? "Perfect! " : "") + "You have " + points() + " quiz points in all.";
    const again = button("Take the quiz again", () => quiz(id, back));
    page("Quiz score", [el("p", { textContent: msg }), again, button("Back to the show", () => showPage(id, back)), button("Home", home)], again, () => showPage(id, back));
    say(msg, true);
  };
  ask();
}
function log() {
  const rows = Object.entries(D.quizzes).map(([id, q]) => el("li", { textContent: SHOW[id].name + ": " + q.score + " of " + q.total + ", " + q.points + " points" }));
  page("My quiz points", [el("p", { textContent: "You have " + points() + " points from " + rows.length + " quizzes." }), rows.length ? el("ul", {}, ...rows) : el("p", { textContent: "No quizzes yet." }), button("Back", home)], null, home);
}
function settings() {
  page("Settings", [
    el("h2", { textContent: "Speech" }),
    check("Speak messages with the device's voice", "speech", () => { if (!S.speech && native && native.stop) native.stop(); }),
    select("Speech speed", [[0.8, "Slow"], [1, "Normal"], [1.3, "Fast"], [1.7, "Very fast"]], S.rate, v => { S.rate = Number(v); save(); say("Speech speed changed.", true); }),
    el("h2", { textContent: "Sound" }),
    check("Sound effects", "sounds"), slider("Effects volume", "effectsVolume", () => play("click")),
    check("Theme music on the home page", "music", () => music(true)), slider("Music volume", "musicVolume", () => { if (musicGain) musicGain.gain.value = S.musicVolume / 100; }),
    el("h2", { textContent: "Look" }),
    check("High contrast", "contrast", applyLooks), check("Large text", "big", applyLooks),
    button("Reset every setting to normal", () => { Object.assign(S, DEFAULTS); save(); applyLooks(); settings(); say("Every setting is back to normal.", true); }),
    button("Back", home)], null, home);
}
const HELP_TEXT = `Sona Kids TV is a guide to kids' TV shows, from 1990s favorites to today's learning shows: Nickelodeon and Nick Jr., Cartoon Network, PBS Kids, Disney, Saturday morning shows, preschool shows from around the world, faith and values shows, and learning shows such as Daniel Tiger's Neighborhood, Clifford, Barney and Dragon Tales.

Choose a channel to see its shows, or use Find a show. Each show has a short summary, a longer About the show that tells what happens, who is in it, what children learn and what it looks and sounds like, the year it started, and Where to watch buttons. These open your web browser and search for places that show it legally, such as streaming services and the show's official channel. Find audio description searches the American Council of the Blind's Audio Description Project, which lists shows that have a spoken description of what is on screen, and where to find it. The shows themselves belong to the companies that made them, so they are not inside this app.

Many shows have a quiz. Each question has four answers and one try. Every right answer is worth 10 points, and your best score is kept.

Add shows to My favorites to find them quickly. Settings can change the speech, sound effects, theme music, their volumes, high contrast and large text.

On Android, the Back button goes back a page. With a keyboard, use Tab and Enter, or the arrow keys in lists, and Escape to go back.

Sona Kids TV is free software under the GNU Affero General Public License, version 3 or later.`;
function help() { page("How to use Sona Kids TV", [el("pre", { textContent: HELP_TEXT }), button("Back", home)], null, home); }

addEventListener("keydown", e => {
  if (e.key === "Escape" && backFn) { e.preventDefault(); backFn(); return; }
  if (e.key === "r" && document.activeElement.tagName !== "INPUT" && lastText) say(lastText, true);
  if (/^[1-4]$/.test(e.key) && document.activeElement.tagName !== "INPUT") {
    const b = [...document.querySelectorAll("#main button")].find(x => x.textContent.startsWith(e.key + ". ") && !x.disabled);
    if (b) { e.preventDefault(); b.click(); }
  }
});
window.appBack = () => { if (backFn) { backFn(); return true; } return false; };
window.appPause = () => music(false);

applyLooks();
home();
say("Welcome to Sona Kids TV. Choose a channel.", false);
