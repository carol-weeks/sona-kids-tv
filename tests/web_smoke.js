// SPDX-License-Identifier: AGPL-3.0-or-later
// Tests the phone and Windows app on a hidden display: electron tests/web_smoke.js
const { app, BrowserWindow } = require("electron");
const fs = require("fs"), os = require("os"), path = require("path");
app.setPath("userData", fs.mkdtempSync(path.join(os.tmpdir(), "kidstv-")));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 420, height: 860, show: false });
  const errors = [], opened = [];
  win.webContents.setWindowOpenHandler(({ url }) => { opened.push(url); return { action: "deny" }; });
  win.webContents.on("console-message", e => { if (e.level === "error" || e.level === "warning") errors.push(e.message); });
  let out;
  try {
    await win.loadFile(path.join(__dirname, "..", "www", "index.html"));
    out = await win.webContents.executeJavaScript(`(async () => {
      const tick = ms => new Promise(r => setTimeout(r, ms));
      const btns = () => [...document.querySelectorAll("#main button")];
      const go = t => { const b = btns().find(b => b.textContent.startsWith(t)) || btns().find(b => b.textContent.includes(t)); if (!b) throw new Error("no button " + t + " on " + document.title); b.click(); };
      const ok = (c, m) => { if (!c) throw new Error(m); };
      window.speechSynthesis.speak = () => {};
      for (const c of CHANNELS) { go(c.name); ok(btns().length >= 6, "shows in " + c.name); go("Back"); }
      go("Learning Shows"); ok(btns().some(b => b.textContent.startsWith("Clifford")), "Clifford on Learning Shows"); go("Daniel Tiger");
      ok([...document.querySelectorAll("h2")].some(h => h.textContent === "About the show") && document.body.textContent.includes("trolley"), "about the show"); go("Back"); go("Back");
      go("PBS Kids"); go("Arthur"); ok(document.querySelector(".tv .screen").textContent === "Arthur", "tv picture");
      go("Find where to stream it"); go("Take the quiz");
      for (let i = 0; i < 3; i++) { btns()[0].click(); go(i < 2 ? "Next question" : "See my score"); }
      ok(document.body.textContent.includes("quiz points"), "score page");
      go("Back to the show"); go("Add to my favorites"); go("Back"); go("Back");
      go("Find a show"); const box = document.querySelector("input[type=search]"); box.value = "veggie"; box.dispatchEvent(new Event("input"));
      ok(btns().some(b => b.textContent.startsWith("VeggieTales")), "search"); go("Back");
      go("My favorites"); ok(btns().some(b => b.textContent.startsWith("Arthur")), "favorite kept"); go("Back");
      go("Settings"); document.querySelector("input[type=range]").value = 40; document.querySelector("input[type=range]").dispatchEvent(new Event("input")); go("Back");
      const d = JSON.parse(localStorage.getItem("sonakidstv"));
      ok(d.quizzes.arthur && d.favorites.includes("arthur") && d.settings.effectsVolume === 40, "saved");
      go("How to use"); go("Back");
      return "OK: " + SHOWS.length + " shows, 8 channels visited";
    })()`);
  } catch (e) { out = "FAIL " + e.message; }
  if (out.startsWith("OK") && !opened.some(u => u.startsWith("https://www.justwatch.com/"))) out = "FAIL the watch link did not open";
  console.log(out, errors);
  app.exit(out.startsWith("OK") && !errors.length ? 0 : 1);
});
