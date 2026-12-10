# Sona Kids TV

A guide to kids' TV shows from the 1990s and around then, for blind and sighted children.
For Linux (NixOS, GTK 3), Android and Windows.

* **96 shows in 7 channels:** Nickelodeon and Nick Jr., Cartoon Network, PBS Kids,
  Disney, Saturday Morning and More, Preschool Around the World (such as Bananas in
  Pyjamas and Thomas the Tank Engine), and Faith and Values (such as VeggieTales).
* **Each show** has its channel, the year it started, and a short description written
  for this app.
* **Where to watch:** buttons open your web browser and search for places that show it
  legally (a streaming search, and a search for the show's official YouTube channel).
* **Quizzes** for 45 shows, with points, and your best score kept.
* **Favorites**, **Find a show**, and **Settings** for speech and its speed, sound
  effects, theme music, their volumes, high contrast and large text.
* Everything is spoken, the menus work with screen readers, and there is an original
  theme tune and sound effects made by the app itself.

The shows, their names and their characters belong to the companies that made them.
This app does not contain any episodes, theme songs or pictures of their characters:
only names, short descriptions and quiz questions written for it, and links that
search for legal places to watch.

## Run it

* Linux (NixOS): `nix-build` then `result/bin/sona-kids-tv`.
* Android: install `SonaKidsTV.apk` from the releases page.
* Windows: run `SonaKidsTV-Setup.exe` from the releases page.

## Keys

Tab or the arrow keys move, Enter or Space chooses, Escape goes back, R repeats the last
message, and 1 to 4 answer a quiz question. On Linux, F2, F3 and F4 turn speech, sound
effects and music on or off.

## Build and test

* `node tests/test_shows.js` checks every show, quiz and link.
* `electron tests/web_smoke.js` (on a hidden display) tests the phone and Windows app.
* Android: `cd mobile/android && nix-shell sdk.nix --run ./build.sh`.
* Windows: `nix-shell -p curl unzip zip nsis librsvg imagemagick python3 --run windows/build.sh`.

## License

Sona Kids TV is free software: you can redistribute it and/or modify it under the terms
of the GNU Affero General Public License, version 3 or (at your option) any later
version. See [LICENSE](LICENSE).
