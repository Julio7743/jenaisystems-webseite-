# Werkstatt: die Miniaturwelt der Website

Alle Bilder in `site/img/welt/` entstehen aus diesen Skripten. Es gibt keine Modelldatei, Häuser und Figuren werden beim Rendern gebaut.

Nötig: Blender 5.2 mit GPU, Python mit `numpy` und `Pillow`, `avifenc`. Die Zwischenbilder landen in `werkstatt/out/` (nicht im Repo).

    cd werkstatt && mkdir -p out
    ./los.sh hero '' szene.py      # Kopfbild quer, herop = hochkant fürs Handy
    ./los.sh laden '' mehr.py      # weitere: stern, morgen, tisch, s1–s4, holz, werk, og, Zimmer (check, schulung, auto, …)
    ./los.sh fahrt '' mehr.py      # alle Standorte der Kamerafahrt, fahrtp = Handy
    python post_hero.py hero lit dark && python post_hero.py herop lit dark
    python export.py               # Himmel, Dunst und Glühen ergänzen, als AVIF und WebP nach site/img/welt/

`klein` statt `''` rendert eine schnelle Vorschau.

| Datei | Inhalt |
|---|---|
| `lib.py` | Grundformen, Materialien, Figuren, Bäume, Laternen |
| `stadt.py` | Firmenhaus mit Zimmern, Bäckerei, Planetarium, JenTower, Stadtkirche, Johannistor |
| `szene.py`, `mehr.py` | Szenen und Kameras |
| `rend.py` | Render-Einstellungen |
| `post*.py`, `export.py` | Nachbearbeitung und Ausgabe |

Gebäude sind frei nachgebaut, ohne Logos und Schriftzüge. Alle Betriebe in den Bildern sind erfunden.
Nach einem neuen Render der Kamerafahrt gehören die Zimmerpositionen aus `out/lage.json` und `out/lagep.json` an die Zimmer-Knöpfe in `site/index.html` (`--l`, `--o`, `--b`, `--h`, hochkant mit `p`).
