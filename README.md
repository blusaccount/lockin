# Lockin

Persönliche Planner-App: Kalender mit endloser Mal- und Schreibseite, Ernährung (Essen eintragen, Barcode, Einkaufsliste, Vorrat, Rezepte), Fitness (Bodyweight zu Hause) und Einstellungen. Installierbar als Web-App (PWA). Alle Daten bleiben lokal auf dem Gerät (IndexedDB).

## Aufs iPhone

1. Die Seite (GitHub-Pages-Adresse) in **Safari** öffnen.
2. Teilen-Symbol → **Zum Home-Bildschirm**.
3. App öffnen → **Einstellungen**: Profil eintragen, optional Claude API-Schlüssel (platform.claude.com → API Keys).

Ab und zu unter Einstellungen → **Backup als Datei sichern**.

## Rezepte aus Reels, TikToks und Websites

Unter **Ernährung → Rezepte** gibt es **Gemerkt** und das **Rezeptbuch**.

- **Android:** In Instagram, TikTok, YouTube oder im Browser auf Teilen → **Lockin**. Links, Texte und Screenshots landen unter Gemerkt.
- **iPhone:** iOS lässt Web-Apps nicht im Teilen-Menü erscheinen. Dort auf Teilen → **Link kopieren**, dann in Lockin auf **Link einfügen**. Screenshots über **+ Neu**.
- Mit API-Schlüssel macht die KI daraus ein Rezept (Zutaten, Mengen, Nährwerte, Schritte) und legt es ins Rezeptbuch. Bei Reels und TikToks liest sie die Beschreibung. Steht das Rezept nur im Video, Screenshots anhängen.
- Im Rezeptbuch zeigt **Zutaten** alles, was du brauchst, was im Vorrat ist und was fehlt. Fehlendes auswählen und direkt auf die Einkaufsliste.

## Rezept-Katalog

**Ernährung → Rezepte → Katalog**: 354 Rezepte mit Suche und Filtern, dazu knapp 1.200 Artikel im Zutatenkatalog der Einkaufsliste. **+ Rezeptbuch** übernimmt ein Rezept, **Zutaten** schickt Fehlendes auf die Einkaufsliste.

- RecipeTin Eats, Andy Cooks und Chinese Cooking Demystified: Zutaten und Mengen nach der jeweiligen Rezeptseite (teils gerundet oder auf hiesige Zutaten angepasst), Schritte in eigenen Worten zusammengefasst.
- J. Kenji López-Alt, Fallow, Brad Leone und Bon Appétit: Idee und Link vom Video, dazu ein eigenes Grundrezept. Es ist in der App als solches gekennzeichnet und kann vom Original abweichen.
- „ca.“ vor den kcal heißt: Nährwerte sind geschätzt.

Neue Rezepte: eine Zeile in `src/katalog/<quelle>.txt` (Format steht oben in `src/katalog.js`). Neue Zutaten: `src/zutaten.js`.

## Training ohne Planung

**Fitness → Jetzt loslegen**: 5, 10 oder 20 Minuten antippen, die App wählt die Übungen und führt mit Timer und Ton durch (40 s Übung, 20 s Pause). Der Standard kommt ohne Geräte und ohne Springen aus. **Leichter** zeigt eine einfachere Variante und merkt sie sich. Wer früher aufhört, bekommt die geschafften Minuten trotzdem eingetragen.

Neue Übungen: eine Zeile in `src/schnell.js`.

## KI

Mit eigenem API-Schlüssel ruft die App Claude direkt vom Gerät aus auf (Modell `claude-opus-5-5`, strukturierte JSON-Antworten). Genutzt für: kcal-Schätzung von Fitness-Zielen, Tagesbedarf, Nährwerte aus einer Beschreibung, Kassenbon lesen, Barcode-Ziffern aus Fotos, Rezept-Import per Link (Web-Fetch) oder Text.

## Grenzen

- Supermarkt-Angebote: keine freie Datenquelle, daher nicht enthalten.
- Bring!: keine offizielle API, die App kopiert die Liste zum Einfügen.
- Live-Barcode-Scan braucht die BarcodeDetector-API (Android/Chrome). Auf dem iPhone: Foto oder Nummer eintippen.
- Erinnerungen erscheinen im Kalender, ohne Push-Benachrichtigung.

## Entwicklung

```
npm install
npm run dev      # lokal
npm run build    # nach dist/
```

Deploy: Push auf `main` → GitHub Actions baut und veröffentlicht auf GitHub Pages (Settings → Pages → Source: GitHub Actions).
