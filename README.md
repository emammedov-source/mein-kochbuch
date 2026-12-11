# Mein Kochbuch auf dem iPhone (iOS 27)

Auf dem iPhone gibt es keine APK. Das Kochbuch läuft dort als **Web-App vom Home-Bildschirm**: eigenes Icon, Vollbild ohne Safari-Leisten, funktioniert auch offline. Alles, was die Android-App kann, ist dabei: Rezepte, Ampel, Kühlschrank-Suche, Einkaufsliste, Wochenplan, Bearbeiten, eigene Rezepte, eigene Fotos, Kochmodus mit Timer und Sicherung.

## Installieren (einmalig, ca. 1 Minute)

1. Den Kochbuch-Link auf dem iPhone in **Safari** öffnen (nicht in Chrome oder in der WhatsApp-Vorschau).
2. Unten auf das **Teilen-Symbol** tippen (Quadrat mit Pfeil nach oben). Bei manchen Ansichten liegt es hinter den **drei Punkten „…“** unten rechts.
3. Nach unten scrollen und **„Zum Home-Bildschirm“** wählen.
4. Der Schalter **„Als Web-App öffnen“** muss an sein. Name „Kochbuch“ lassen und oben rechts auf **„Hinzufügen“** tippen.
5. Ab jetzt das Kochbuch immer über das neue **Icon auf dem Home-Bildschirm** öffnen. Beim ersten Start einmal kurz im WLAN öffnen, dann lädt es alle Bilder für den Offline-Betrieb.

## Gut zu wissen

- **Fotos:** Im Rezept auf „📷 Eigenes Foto“ tippen. Beim ersten Mal fragt das iPhone nach Zugriff auf Kamera bzw. Fotos, bitte erlauben.
- **Timer im Kochmodus:** Der Ton kommt auch bei Lautlos-Schalter. Der Bildschirm bleibt im Kochmodus an. Wichtig: Der Timer klingelt nur, solange das Kochbuch offen ist. Wenn du die App verlässt, klingelt er beim Zurückkommen.
- **Sicherung:** Im Tab „Vorlieben“ ganz unten auf „Sicherung speichern“, dann „Sichern“ und „In Dateien sichern“ (iCloud Drive) wählen. Einspielen geht über „Sicherung einspielen“. Eine Sicherung aus der Android-App funktioniert auch auf dem iPhone und umgekehrt.
- **Deine Daten** (Favoriten, Kühlschrank, eigene Rezepte, Fotos) bleiben nur auf deinem iPhone. Wenn du das Icon löschst, sind sie weg. Mach vorher eine Sicherung.
- **Updates:** Neue Versionen kommen automatisch, wenn du das Kochbuch mit Internet öffnest.

## Für später: echte App aus dem App Store

Eine „richtige“ iPhone-App (ohne Safari) bräuchte einen Mac mit Xcode und ein Apple-Entwicklerkonto (99 € pro Jahr). Wenn du das einmal möchtest, kann die Web-App in eine solche App verpackt werden.

## Technik (für Bastler)

- `web/` ist die fertige App (statisch, auf jedem Webserver mit HTTPS lauffähig). `MeinKochbuch-iPhone.zip` ist derselbe Ordner gepackt.
- Neu bauen: `python3 ios/projekt/build_ios.py` (nimmt das Kochbuch aus `src/`, die Android-Erweiterung aus `android/projekt/addon/` und die iPhone-Brücke `ios/projekt/ios.js`).
