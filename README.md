# Sona Kids TV

A guide to kids' TV shows, from 1990s favorites to today's learning shows, for blind and sighted children.
For Linux (NixOS, GTK 3), Android and Windows.

* **156 shows in 9 channels:** Nickelodeon and Nick Jr., Cartoon Network, PBS Kids,
  Disney, Saturday Morning and More, Preschool Around the World (such as Bananas in
  Pyjamas and Thomas the Tank Engine), Faith and Values (such as VeggieTales), and
  Learning Shows (such as Daniel Tiger's Neighborhood, Clifford, Barney, Dragon Tales,
  Curious George, Super Why!, Dinosaur Train, Wild Kratts, Dora the Explorer, Bluey, and the
  Sesame Street family: Elmo's World, The Furchester Hotel, Mecha Builders and more), and
  Scooby-Doo, All the Series: all 13 Scooby-Doo series for children, from Scooby-Doo,
  Where Are You! (1969) to Scooby-Doo and Guess Who? (2019), each with its seasons.
* **Each show** has its channel, the year it started, a one-line summary, and a longer
  About the show written for this app: what happens, who is in it, what children
  learn, and what it looks and sounds like, so blind children can picture it.
* **Where to watch:** buttons open your web browser and search for places that show it
  legally (a streaming search, and a search for the show's official YouTube channel).
* **Find audio description:** a button on every show searches the American Council of the
  Blind's Audio Description Project (adp.acb.org), which lists shows that have audio
  description and which service has it.
* **Quizzes** for 78 shows, with points, and your best score kept.
* **Favorites**, **Find a show**, and **Settings** for speech and its speed, sound
  effects, theme music, their volumes, high contrast and large text.
* **Find a show** accepts American and British spellings, so "Bananas in Pajamas" finds
  Bananas in Pyjamas.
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
