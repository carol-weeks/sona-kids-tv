// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Kids TV for Linux: GTK 3, run with GJS. Copyright (C) 2026 carol.
// A guide to kids' TV shows from the 1990s, for blind and sighted children.
// The show list and sounds are shared with the phone and Windows app (../www).
imports.gi.versions.Gtk = "3.0";
imports.gi.versions.Gdk = "3.0";
imports.gi.versions.Atk = "1.0";
const { Gtk, Gdk, GLib, Gio, Atk } = imports.gi;
const System = imports.system;
let Gst = null;
try { imports.gi.versions.Gst = "1.0"; Gst = imports.gi.Gst; Gst.init(null); } catch (e) { Gst = null; }

const VERSION = "1.3.0";
const APP_ID = "org.sona.KidsTV";
const NAME = "Sona Kids TV";
const HERE = GLib.path_get_dirname(System.programPath || System.programInvocationName);
const WWW = GLib.getenv("SONA_KIDS_TV_WWW") || GLib.build_filenamev([HERE, "..", "www"]);
function readText(path) { const [, bytes] = GLib.file_get_contents(path); return new TextDecoder().decode(bytes); }
const NS = (0, eval)(["shows.js", "sounds.js"].map(f => readText(GLib.build_filenamev([WWW, f]))).join("\n;\n") +
  "\n;({ onChannel, CHANNELS, SHOWS, SHOW, watchLinks, makeQuiz, quizPoints, searchShows, SOUND_NAMES, makeSound, makeMusic, wavBytes })");

// ---- Saved settings, favorites and quiz scores
const DIR = GLib.build_filenamev([GLib.get_user_config_dir(), "sona-kids-tv"]);
const FILE = GLib.build_filenamev([DIR, "data.json"]);
const DEFAULTS = { speech: true, speakMenus: null, rate: 175, sounds: true, effectsVolume: 90, music: true, musicVolume: 30, contrast: false, large: false };
function screenReaderRunning() {
  try { const [, out] = GLib.spawn_command_line_sync("pgrep -f -i -c /linda-|orca"); return parseInt(new TextDecoder().decode(out), 10) > 0; } catch (e) { return false; }
}
function load() {
  let d = {};
  try { d = JSON.parse(readText(FILE)); } catch (e) { /* first time */ }
  const s = Object.assign({}, DEFAULTS, d.settings || {});
  if (s.speakMenus === null) s.speakMenus = !screenReaderRunning();
  return { settings: s, favorites: d.favorites || [], quizzes: d.quizzes || {} };
}

// ---- Speech, with the voice chosen for all your apps
class Speaker {
  constructor() {
    this.pipe = null;
    try { this.proc = Gio.Subprocess.new(["python3", GLib.build_filenamev([HERE, "speak_helper.py"])], Gio.SubprocessFlags.STDIN_PIPE); this.pipe = this.proc.get_stdin_pipe(); } catch (e) { this.proc = null; }
  }
  send(line) { if (!this.pipe) return; try { this.pipe.write_all(new TextEncoder().encode(line + "\n"), null); } catch (e) { this.pipe = null; } }
  say(text, urgent, rate) { this.send("SAY " + Math.round(rate || 175) + " " + (urgent ? 1 : 0) + " 0 " + String(text).replace(/\s+/g, " ")); }
  stop() { this.send("STOP"); }
  close() { this.stop(); if (this.proc) this.proc.force_exit(); }
}

// ---- Sound with GStreamer
class Audio {
  constructor(settings) {
    this.settings = settings; this.playing = new Set();
    this.dir = GLib.build_filenamev([GLib.get_user_cache_dir(), "sona-kids-tv", "sounds-" + VERSION]);
    this.ok = Gst !== null && Gst.ElementFactory.find("playbin") !== null;
    this.musicBin = null;
    if (this.ok) {
      GLib.mkdir_with_parents(this.dir, 0o755);
      for (const n of NS.SOUND_NAMES) if (!GLib.file_test(this.path(n), GLib.FileTest.EXISTS)) GLib.file_set_contents(this.path(n), NS.wavBytes(NS.makeSound(n)));
      if (!GLib.file_test(this.path("music_theme"), GLib.FileTest.EXISTS)) GLib.file_set_contents(this.path("music_theme"), NS.wavBytes(NS.makeMusic("theme")));
    }
  }
  path(n) { return GLib.build_filenamev([this.dir, n + ".wav"]); }
  bin(n, vol) {
    const pb = Gst.ElementFactory.make("playbin", null);
    if (!pb) return null;
    pb.set_property("uri", GLib.filename_to_uri(this.path(n), null));
    pb.set_property("volume", Math.max(0, Math.min(1, vol)));
    return pb;
  }
  play(n) {
    if (!this.ok || !this.settings.sounds || this.playing.size > 12) return;
    const pb = this.bin(n, this.settings.effectsVolume / 100); if (!pb) return;
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, m) => { if (m.type === Gst.MessageType.EOS || m.type === Gst.MessageType.ERROR) { pb.set_state(Gst.State.NULL); bus.remove_signal_watch(); this.playing.delete(pb); } });
    this.playing.add(pb); pb.set_state(Gst.State.PLAYING);
  }
  music(on) {
    if (!this.ok) return;
    if (on && this.musicBin) { this.musicBin.set_property("volume", this.settings.musicVolume / 100); return; }
    if (this.musicBin) { this.musicBin.set_state(Gst.State.NULL); this.musicBus.remove_signal_watch(); this.musicBin = null; }
    if (!on || !this.settings.music) return;
    const pb = this.bin("music_theme", this.settings.musicVolume / 100); if (!pb) return;
    const bus = pb.get_bus(); bus.add_signal_watch();
    bus.connect("message", (_b, m) => { if (m.type === Gst.MessageType.EOS) pb.seek_simple(Gst.Format.TIME, Gst.SeekFlags.FLUSH, 0); });
    this.musicBin = pb; this.musicBus = bus; pb.set_state(Gst.State.PLAYING);
  }
  stopAll() { for (const pb of this.playing) pb.set_state(Gst.State.NULL); this.playing.clear(); this.music(false); }
}

const HELP = `HOW TO USE SONA KIDS TV

Sona Kids TV is a guide to kids' TV shows, from 1990s favorites to today's
learning shows: Nickelodeon and Nick Jr., Cartoon Network, PBS Kids, Disney,
Saturday morning shows, preschool shows from around the world, faith and
values shows, and learning shows such as Daniel Tiger's Neighborhood,
Clifford, Barney and Dragon Tales.

Choose a channel to see its shows, or use Find a show. Each show has a short
summary, a longer About the show (what happens, who is in it, what children
learn, and what it looks and sounds like), the year it started, and Where to
watch buttons. These open your
web browser and search for places that show it legally, such as streaming
services and the show's official channel. Find audio description searches
the American Council of the Blind's Audio Description Project, which lists
shows that have a spoken description of what is on screen, and where to find
it. The shows belong to the companies that made them, so they are not inside
this app.

Many shows have a quiz: four answers, one try per question. Press 1, 2, 3 or
4 to answer. Each right answer is worth 10 points, and your best score is
kept. Add shows to My favorites to find them again quickly.

KEYS
Tab and Shift Tab, or the arrow keys: move.   Enter or Space: choose.
Escape: go back.   R: repeat the last message.   Control Q: quit.
F2: speech on or off.   F3: sound effects on or off.   F4: theme music on or off.

Settings can change the speech and its speed, sound effects, theme music,
their volumes, high contrast and large text.

Sona Kids TV is free software under the GNU Affero General Public License,
version 3 or later.`;

class Win {
  constructor(app) {
    this.data = load(); this.settings = this.data.settings;
    this.speaker = new Speaker(); this.audio = new Audio(this.settings);
    this.win = new Gtk.ApplicationWindow({ application: app, title: NAME, default_width: 900, default_height: 720 });
    this.css = new Gtk.CssProvider();
    Gtk.StyleContext.add_provider_for_screen(Gdk.Screen.get_default(), this.css, Gtk.STYLE_PROVIDER_PRIORITY_APPLICATION);
    this.stack = new Gtk.Stack(); this.win.add(this.stack);
    this.win.connect("key-press-event", (_w, ev) => this.onKey(ev));
    this.win.connect("set-focus", (_w, w) => this.onFocus(w));
    this.win.connect("delete-event", () => { this.quit(); return false; });
    this.applyStyle();
    this.home();
    this.win.show_all();
    this.say("Welcome to Sona Kids TV. Choose a channel.", false);
  }
  save() { try { GLib.mkdir_with_parents(DIR, 0o700); GLib.file_set_contents(FILE, JSON.stringify(this.data, null, 1)); } catch (e) { /* not saved */ } }
  say(text, urgent) { if (!text) return; this.lastText = text; if (this.settings.speech) this.speaker.say(text, urgent, this.settings.rate); }
  name(w, name, desc) {
    const acc = w.get_accessible();
    if (acc) { if (name) Atk.Object.prototype.set_name.call(acc, name); if (desc) Atk.Object.prototype.set_description.call(acc, desc); }
    if (desc) w.set_tooltip_text(desc);
    return w;
  }
  button(label, fn, desc, sound) {
    const b = new Gtk.Button({ label }); b.set_use_underline(false);
    b.connect("clicked", () => { this.audio.play(sound || "click"); fn(); });
    this.name(b, label, desc); return b;
  }
  label(text, cls) { const l = new Gtk.Label({ label: text, wrap: true, xalign: 0 }); if (cls) l.get_style_context().add_class(cls); return l; }
  page(id, title, widgets, focus, back) {
    this.back = back || null;
    const old = this.stack.get_child_by_name(id); if (old) this.stack.remove(old);
    const box = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 10, margin: 24 });
    box.pack_start(this.label(title, "title"), false, false, 0);
    for (const w of widgets) box.pack_start(w, false, false, 0);
    const scroll = new Gtk.ScrolledWindow(); scroll.add(box);
    this.stack.add_named(scroll, id); scroll.show_all(); this.stack.set_visible_child_name(id);
    this.win.set_title(title + " - " + NAME);
    if (focus) focus.grab_focus();
  }
  onFocus(w) {
    if (!w || !this.settings.speakMenus) return;
    const acc = w.get_accessible(); let t = acc ? Atk.Object.prototype.get_name.call(acc) || "" : "";
    if (w instanceof Gtk.CheckButton) t += w.get_active() ? ", on" : ", off";
    const d = acc ? Atk.Object.prototype.get_description.call(acc) : ""; if (d) t += ". " + d;
    if (t) this.speaker.say(t, true, this.settings.rate);
  }
  applyStyle() {
    const size = this.settings.large ? 22 : 16;
    const colors = this.settings.contrast ? "window, scrolledwindow, viewport, box { background: #000; color: #fff; } button { background: #000; color: #ff0; border: 3px solid #ff0; } button:focus { background: #ff0; color: #000; } .tvscreen { background: #000; border: 3px solid #fff; }"
      : "button:focus { outline: 3px solid #1c71d8; } .tvset { background: #8a5a2b; border-radius: 22px; padding: 18px; } .tvscreen { background: #1f6f8b; color: #fff; border-radius: 26px; padding: 30px; }";
    this.css.load_from_data(`* { font-size: ${size}px; } .title { font-size: ${size + 10}px; font-weight: bold; } .tvscreen { font-size: ${size + 8}px; font-weight: bold; } button { padding: 10px; } ${colors}`);
  }
  set(k, v) { this.settings[k] = v; this.save(); }
  points() { return Object.values(this.data.quizzes).reduce((a, q) => a + (q.points || 0), 0); }
  channelName(id) { return NS.CHANNELS.find(c => c.id === id).name; }
  showLabel(s) {
    const q = this.data.quizzes[s.id];
    return s.name + ", " + s.year + (s.quiz.length ? (q ? ", quiz " + q.score + " of " + q.total : ", has a quiz") : "") + (this.data.favorites.includes(s.id) ? ", favorite" : "");
  }
  // -- pages
  home() {
    this.audio.music(true);
    const chans = NS.CHANNELS.map(c => this.button(c.name, () => this.channel(c.id), NS.SHOWS.filter(s => NS.onChannel(s, c.id)).length + " shows", "channel"));
    this.page("home", NAME, [
      this.label("A guide to kids' TV shows, from 1990s favorites to today's learning shows: " + NS.SHOWS.length + " shows, with quizzes and places to watch. You have " + this.points() + " quiz points."),
      this.label("Channels", "title"), ...chans,
      this.button("Find a show", () => this.find()),
      this.button("My favorites (" + this.data.favorites.length + ")", () => this.list("My favorites", this.data.favorites.map(id => NS.SHOW[id]).filter(Boolean), () => this.home(), "No favorites yet. On a show's page, choose Add to my favorites.")),
      this.button("My quiz points", () => this.log()),
      this.button("Settings", () => this.settingsPage()),
      this.button("How to use Sona Kids TV", () => this.helpPage()),
      this.button("Quit", () => this.quit())
    ], chans[0]);
  }
  channel(id) { this.list(this.channelName(id), NS.SHOWS.filter(s => NS.onChannel(s, id)).sort((a, b) => a.year - b.year || a.name.localeCompare(b.name)), () => this.home(), ""); }
  list(title, shows, back, empty) {
    const again = () => this.list(title, shows, back, empty);
    const items = shows.map(s => this.button(this.showLabel(s), () => this.showPage(s.id, again)));
    this.page("list", title, [this.label(shows.length ? shows.length + " shows." : empty), ...items, this.button("Back", back)], items[0], back);
  }
  find() {
    const box = new Gtk.Box({ spacing: 8 }), entry = new Gtk.SearchEntry();
    const l = Gtk.Label.new_with_mnemonic("_Type part of a show's name:"); l.set_mnemonic_widget(entry);
    this.name(entry, "Type part of a show's name");
    box.pack_start(l, false, false, 0); box.pack_start(entry, true, true, 0);
    const found = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL, spacing: 6 });
    entry.connect("search-changed", () => {
      for (const c of found.get_children()) found.remove(c);
      const t = entry.get_text().trim(), res = t ? NS.searchShows(t) : [];
      for (const s of res) found.pack_start(this.button(this.showLabel(s), () => this.showPage(s.id, () => this.find())), false, false, 0);
      found.show_all();
      if (t) this.say(res.length ? res.length + " found." : "Nothing found.", true);
    });
    this.page("find", "Find a show", [box, found, this.button("Back", () => this.home())], entry, () => this.home());
  }
  showPage(id, back) {
    const s = NS.SHOW[id], q = this.data.quizzes[id], fav = this.data.favorites.includes(id);
    // An old-style TV set with the show's name on the screen.
    const set = new Gtk.Box({ orientation: Gtk.Orientation.VERTICAL }); set.get_style_context().add_class("tvset");
    const screen = this.label(s.name, "tvscreen"); screen.set_xalign(0.5); set.pack_start(screen, false, false, 0);
    // The longer text is in a read-only text box, so a screen reader can read it line by line.
    const about = new Gtk.TextView({ editable: false, cursor_visible: true, wrap_mode: Gtk.WrapMode.WORD });
    about.get_buffer().set_text(s.about, -1); this.name(about, "About the show");
    const w = [set, this.label(this.channelName(s.channel) + (s.also.length ? ", and Learning Shows" : "") + ". First shown in " + s.year + ". " + s.kind + "."), this.label(s.desc),
      this.label("About the show", "title"), about];
    let first = null;
    if (s.quiz.length) {
      w.push(this.label(q ? "Your best quiz score: " + q.score + " of " + q.total + "." : "You have not taken the quiz yet. It is worth up to " + NS.quizPoints(s) + " points."));
      first = this.button("Take the quiz: " + s.quiz.length + " questions", () => this.quiz(id, back)); w.push(first);
    }
    w.push(this.label("Where to watch", "title"), this.label("These open your web browser and search for places that show it legally. Find audio description lists where the show has a spoken description of what is on screen."));
    for (const [label, url] of NS.watchLinks(s)) w.push(this.button(label, () => this.openUrl(url), "Opens your web browser", "link"));
    w.push(this.button(fav ? "Remove from my favorites" : "Add to my favorites", () => {
      if (fav) this.data.favorites = this.data.favorites.filter(x => x !== id); else this.data.favorites.push(id);
      this.save(); this.audio.play(fav ? "unfavorite" : "favorite"); this.showPage(id, back); this.say(fav ? "Removed from favorites." : "Added to favorites.", true);
    }), this.button("Back", back));
    this.page("show", s.name, w, first || w[w.length - 2], back);
    this.say(s.name + ". " + s.desc + " Press Tab to reach About the show.", false);
    this.audio.play("tv_on");
  }
  openUrl(url) {
    if (GLib.getenv("SONA_KIDS_TV_SELFTEST")) { this.opened = url; return; }
    try { Gio.AppInfo.launch_default_for_uri(url, null); this.say("Opening your web browser.", true); }
    catch (e) { this.say("Could not open the web browser.", true); }
  }
  quiz(id, back) {
    const s = NS.SHOW[id], qs = NS.makeQuiz(s);
    let i = 0, score = 0;
    const ask = () => {
      const [q, choices, right] = qs[i];
      const result = this.label("");
      let answered = false;
      const next = this.button(i + 1 < qs.length ? "Next question" : "See my score", () => { i++; if (i < qs.length) ask(); else done(); });
      const bs = choices.map((c, k) => this.button((k + 1) + ". " + c, () => {
        if (answered) return; answered = true;
        const ok = k === right; if (ok) score++;
        this.audio.play(ok ? "right" : "wrong");
        result.set_text(ok ? "Right!" : "Not quite. The answer is: " + choices[right] + ".");
        for (const b of bs) b.set_sensitive(false);
        next.show(); next.grab_focus(); this.say(result.get_text(), true);
      }));
      this.page("quiz", s.name + " quiz", [this.label("Question " + (i + 1) + " of " + qs.length + "."), this.label(q, "title"), ...bs, result, next], bs[0], () => this.showPage(id, back));
      next.hide();
      this.quizButtons = bs;
      this.say("Question " + (i + 1) + ". " + q + " " + choices.map((c, k) => (k + 1) + ": " + c).join(". "), true);
    };
    const done = () => {
      this.quizButtons = null;
      const total = qs.length, old = this.data.quizzes[id];
      if (!old || score >= old.score) this.data.quizzes[id] = { score, total, points: score * 10 };
      this.save(); this.audio.play("quiz_done");
      const msg = "You got " + score + " of " + total + ". " + (score === total ? "Perfect! " : "") + "You have " + this.points() + " quiz points in all.";
      const again = this.button("Take the quiz again", () => this.quiz(id, back));
      this.page("score", "Quiz score", [this.label(msg), again, this.button("Back to the show", () => this.showPage(id, back)), this.button("Home", () => this.home())], again, () => this.showPage(id, back));
      this.say(msg, true);
    };
    ask();
  }
  log() {
    const rows = Object.entries(this.data.quizzes).map(([id, q]) => NS.SHOW[id].name + ": " + q.score + " of " + q.total + ", " + q.points + " points");
    const view = new Gtk.TextView({ editable: false, cursor_visible: true, wrap_mode: Gtk.WrapMode.WORD });
    view.get_buffer().set_text("You have " + this.points() + " points from " + rows.length + " quizzes.\n\n" + (rows.join("\n") || "No quizzes yet."), -1);
    this.name(view, "My quiz points");
    this.page("log", "My quiz points", [view, this.button("Back", () => this.home())], view, () => this.home());
  }
  check(label, key, after) {
    const c = Gtk.CheckButton.new_with_mnemonic(label); c.set_active(!!this.settings[key]); this.name(c, label.replace(/_/g, ""));
    c.connect("toggled", () => { this.set(key, c.get_active()); if (after) after(); this.speaker.say(label.replace(/_/g, "") + (c.get_active() ? ", on" : ", off"), true, this.settings.rate); });
    return c;
  }
  scale(label, key, after) {
    const sc = Gtk.Scale.new_with_range(Gtk.Orientation.HORIZONTAL, 0, 100, 5); sc.set_value(this.settings[key]); this.name(sc, label.replace(/_/g, "").replace(/:$/, ""));
    sc.connect("value-changed", () => { this.set(key, Math.round(sc.get_value())); if (after) after(); });
    const box = new Gtk.Box({ spacing: 8 }), l = Gtk.Label.new_with_mnemonic(label); l.set_mnemonic_widget(sc);
    box.pack_start(l, false, false, 0); box.pack_start(sc, true, true, 0); return box;
  }
  settingsPage() {
    const s = this.settings;
    const speed = new Gtk.ComboBoxText();
    for (const [v, t] of [[140, "Slow"], [175, "Normal"], [215, "Fast"], [260, "Very fast"]]) speed.append(String(v), t);
    speed.set_active_id(String(s.rate)); this.name(speed, "Speech speed");
    speed.connect("changed", () => { this.set("rate", Number(speed.get_active_id())); this.say("Speech speed changed.", true); });
    const sb = new Gtk.Box({ spacing: 8 }), sl = Gtk.Label.new_with_mnemonic("Speech s_peed:"); sl.set_mnemonic_widget(speed); sb.pack_start(sl, false, false, 0); sb.pack_start(speed, false, false, 0);
    const back = this.button("Back", () => this.home());
    this.page("settings", "Settings", [
      this.label("Speech", "title"),
      this.check("_Speak messages", "speech", () => { if (!s.speech) this.speaker.stop(); }), sb,
      this.check("Speak _menu buttons as you move (turn off if your screen reader reads them)", "speakMenus"),
      this.label("Sound", "title"),
      this.check("Sound _effects", "sounds"), this.scale("_Effects volume:", "effectsVolume", () => this.audio.play("click")),
      this.check("Theme m_usic on the home page", "music", () => { this.audio.music(false); this.audio.music(true); }),
      this.scale("Music _volume:", "musicVolume", () => this.audio.music(true)),
      this.label("Look", "title"),
      this.check("_High contrast", "contrast", () => this.applyStyle()), this.check("_Large text", "large", () => this.applyStyle()),
      this.button("Reset every setting to normal", () => { for (const k in DEFAULTS) s[k] = DEFAULTS[k]; s.speakMenus = !screenReaderRunning(); this.save(); this.applyStyle(); this.settingsPage(); this.say("Every setting is back to normal.", true); }),
      back
    ], back, () => this.home());
  }
  helpPage() {
    const view = new Gtk.TextView({ editable: false, cursor_visible: true, wrap_mode: Gtk.WrapMode.WORD });
    view.get_buffer().set_text(HELP, -1); this.name(view, "How to use Sona Kids TV");
    this.page("help", "How to use Sona Kids TV", [view, this.button("Back", () => this.home())], view, () => this.home());
  }
  onKey(ev) {
    const [, kv] = ev.get_keyval(), [, state] = ev.get_state(), name = Gdk.keyval_name(kv);
    if ((state & Gdk.ModifierType.CONTROL_MASK) && (name === "q" || name === "Q")) { this.quit(); return true; }
    if (name === "Escape" && this.back) { this.back(); return true; }
    if (name === "F2") { this.set("speech", !this.settings.speech); this.speaker.stop(); this.speaker.say("Speech " + (this.settings.speech ? "on" : "off"), true, this.settings.rate); return true; }
    if (name === "F3") { this.set("sounds", !this.settings.sounds); this.say("Sound effects " + (this.settings.sounds ? "on" : "off"), true); return true; }
    if (name === "F4") { this.set("music", !this.settings.music); this.audio.music(false); if (this.stack.get_visible_child_name() === "home") this.audio.music(true); this.say("Music " + (this.settings.music ? "on" : "off"), true); return true; }
    const typing = this.win.get_focus() instanceof Gtk.Entry;
    if (!typing && (name === "r" || name === "R")) { this.say(this.lastText || "", true); return true; }
    if (!typing && this.quizButtons && /^(KP_)?[1-4]$/.test(name)) { const b = this.quizButtons[Number(name.slice(-1)) - 1]; if (b && b.get_sensitive()) b.clicked(); return true; }
    return false;
  }
  quit() { this.save(); this.audio.stopAll(); this.speaker.close(); this.win.get_application().quit(); }
}

// Self-test for hidden screens: SONA_KIDS_TV_SELFTEST=1 visits every page and quits.
function selfTest(w) {
  GLib.timeout_add(GLib.PRIORITY_DEFAULT, 300, () => {
    for (const c of NS.CHANNELS) w.channel(c.id);
    w.find(); w.showPage("arthur", () => w.home());
    w.openUrl(NS.watchLinks(NS.SHOW.arthur)[0][1]);
    if (!w.opened || !w.opened.startsWith("https://")) print("SELFTEST FAIL link");
    w.quiz("arthur", () => w.home());
    for (let i = 0; i < 3; i++) { w.quizButtons[0].clicked(); const next = w.stack.get_visible_child().get_child().get_child().get_children().slice(-1)[0]; next.clicked(); }
    if (!w.data.quizzes.arthur) print("SELFTEST FAIL quiz not kept");
    w.showPage("veggietales", () => w.home());
    w.channel("learn"); w.showPage("danieltiger", () => w.home());
    if (!NS.SHOW.danieltiger.about.includes("Neighborhood of Make-Believe")) print("SELFTEST FAIL about text");
    w.data.favorites.push("veggietales"); w.save();
    w.log(); w.settingsPage(); w.helpPage(); w.home();
    const saved = load();
    if (!saved.favorites.includes("veggietales") || !saved.quizzes.arthur) print("SELFTEST FAIL not saved");
    print("SELFTEST OK " + NS.SHOWS.length + " shows");
    w.quit();
    return false;
  });
}

const app = new Gtk.Application({ application_id: APP_ID, flags: Gio.ApplicationFlags.FLAGS_NONE });
let mainWin = null;
app.connect("activate", () => {
  if (mainWin) { mainWin.win.present(); return; }
  mainWin = new Win(app);
  if (GLib.getenv("SONA_KIDS_TV_SELFTEST")) selfTest(mainWin);
});
app.run([System.programInvocationName].concat(ARGV));
