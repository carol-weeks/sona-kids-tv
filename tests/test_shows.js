// SPDX-License-Identifier: AGPL-3.0-or-later
// Checks the show list and quizzes. Run: node tests/test_shows.js
"use strict";
const T = require("../www/shows.js"), S = require("../www/sounds.js");
let bad = 0;
const fail = m => { console.log("FAIL", m); bad++; };
const ids = new Set();
for (const s of T.SHOWS) {
  if (ids.has(s.id)) fail("same id twice: " + s.id); ids.add(s.id);
  if (!T.CHANNELS.some(c => c.id === s.channel)) fail("no channel " + s.id);
  if (!(s.year >= 1950 && s.year <= 2025)) fail("year " + s.id);
  if (!(s.about.length >= 150 && s.about.length <= 800) || s.about === s.desc) fail("about the show " + s.id + " " + s.about.length);
  if (s.desc.length < 30 || s.desc.length > 220) fail("description length " + s.id);
  for (const q of s.quiz) {
    if (q.length !== 5 || q.some(x => !x)) fail("quiz line " + s.id + ": " + q[0]);
    if (new Set(q.slice(1)).size !== 4) fail("answers repeat " + s.id + ": " + q[0]);
  }
  for (const [label, url] of T.watchLinks(s)) if (!/^https:\/\/(www\.justwatch\.com|www\.youtube\.com|adp\.acb\.org)\//.test(url)) fail("link " + s.id);
  const z = T.makeQuiz(s); for (const [q, c, r] of z) if (c[r] !== s.quiz.find(x => x[0] === q)[1]) fail("quiz answer " + s.id);
}
for (const c of T.CHANNELS) if (T.SHOWS.filter(s => T.onChannel(s, c.id)).length < 5) fail("few shows in " + c.id);
if (!T.searchShows("veggie").some(s => s.id === "veggietales")) fail("search");
for (const q of ["bananas in pajamas", "Bananas in Pyjamas", "PAJAMAS"]) if (!T.searchShows(q).some(s => s.id === "bananas")) fail("search " + q);
if (T.watchLinks(T.SHOW.danieltiger)[2][1] !== "https://adp.acb.org/adp-search?title=Daniel%20Tiger's%20Neighborhood") fail("audio description link");
for (const id of ["danieltiger", "clifford", "barney", "dragontales"]) if (!T.onChannel(T.SHOW[id], "learn")) fail("not on Learning Shows: " + id);
if (T.SHOWS.filter(s => T.onChannel(s, "scooby")).length !== 13 || T.searchShows("scooby").length !== 13) fail("Scooby-Doo series");
for (const n of S.SOUND_NAMES) { const x = S.makeSound(n); if (!x || !x.length || x.some(v => !isFinite(v))) fail("sound " + n); }
console.log(T.SHOWS.length + " shows in " + T.CHANNELS.length + " channels, " + T.SHOWS.filter(s => s.quiz.length).length + " quizzes, " +
  T.SHOWS.reduce((a, s) => a + s.quiz.length, 0) + " questions, " + S.SOUND_NAMES.length + " sounds.");
console.log(bad ? "SOME TESTS FAILED" : "ALL TESTS PASSED");
process.exitCode = bad ? 1 : 0;
