# SPDX-License-Identifier: AGPL-3.0-or-later
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps }:

stdenv.mkDerivation {
  pname = "sona-kids-tv";
  version = "1.2.0";
  src = lib.cleanSource ./.;
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  installPhase = ''
    runHook preInstall
    d=$out/share/sona-kids-tv
    mkdir -p $d/www $d/linux $out/bin
    cp www/shows.js www/sounds.js $d/www/
    cp linux/main.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/sona-kids-tv <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/sona-kids-tv
    install -Dm644 data/org.sona.KidsTV.desktop $out/share/applications/org.sona.KidsTV.desktop
    install -Dm644 data/org.sona.KidsTV.svg $out/share/icons/hicolor/scalable/apps/org.sona.KidsTV.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps ]})
  '';
  meta = {
    description = "A guide to kids' TV shows from the 1990s, for blind and sighted children";
    license = lib.licenses.agpl3Plus;
    mainProgram = "sona-kids-tv";
    platforms = lib.platforms.linux;
  };
}
