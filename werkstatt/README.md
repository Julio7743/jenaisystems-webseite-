# Werkstatt: die Miniaturwelt der Website

Alle Bilder in `site/img/welt/` entstehen aus diesen Skripten. Es gibt keine Modelldatei, Häuser und Figuren werden beim Rendern gebaut.

Nötig: Blender 5.2 mit GPU, Python mit `numpy` und `Pillow`, `avifenc`. Die Zwischenbilder landen in `werkstatt/out/` (nicht im Repo).

    cd werkstatt && mkdir -p out
    ./los.sh hero '' szene.py      # Kopfbild quer, herop = hochkant fürs Handy
    ./los.sh laden '' mehr.py      # weitere: stern, morgen, tisch, s1–s4, holz, werk, og, Zimmer (check, schulung, auto, …)
    ./los.sh fahrt '' mehr.py      # alle Standorte der Kamerafahrt, fahrtp = Handy
    python post_hero.py hero lit dark && python post_hero.py herop lit dark
    python export.py               # Himmel, Dunst und Glühen ergänzen, als AVIF und WebP nach site/img/welt/

Die kleinen Bewegungen kommen aus `leben.py` und `filme.py`:

    ./los.sh z-auto '' leben.py    # 36 Einzelbilder eines Zimmers nach out/film/, ebenso wissen, projekt, check, schulung, chat, eingang
    python filme.py auto wissen projekt check schulung chat eingang     # als AVIF-Folge film-<zimmer>.avif
    ./los.sh heldl '' leben.py && python filme.py heldl                 # Winken und Katze im Kopfbild, heldlp = Handy
    ./runde4.sh                                                         # alles aus Runde 4 nacheinander

Die Lage der Ausschnitte aus `out/heldl_teile.json` und `out/heldlp_teile.json` gehört an die Zeichenfläche in `site/index.html` (`data-teile-quer`, `data-teile-hoch`).

`klein` statt `''` rendert eine schnelle Vorschau.

| Datei | Inhalt |
|---|---|
| `lib.py` | Grundformen, Materialien, Figuren, Bäume, Laternen |
| `stadt.py` | Firmenhaus mit Zimmern, Bäckerei, Planetarium, JenTower, Stadtkirche, Johannistor |
| `szene.py`, `mehr.py` | Szenen und Kameras |
| `leben.py`, `filme.py` | Zimmerfilme, Winken, Katze, Bahn, Preisbilder, Demo-Bildschirm, Fuß |
| `rend.py` | Render-Einstellungen |
| `post*.py`, `export.py` | Nachbearbeitung und Ausgabe |

Gebäude sind frei nachgebaut, ohne Logos und Schriftzüge. Alle Betriebe in den Bildern sind erfunden.
Nach einem neuen Render der Kamerafahrt gehören die Zimmerpositionen aus `out/lage.json` und `out/lagep.json` an die Zimmer-Knöpfe in `site/index.html` (`--l`, `--o`, `--b`, `--h`, hochkant mit `p`).
