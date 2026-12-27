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

Kopfbild, Tageszeiten, Schnee und Planetarium kommen aus `runde5.py` und `kuppel5.py`. In `kette6.sh` steht, wie eine ganze Reihe gerendert wird:

    ./kette6.sh h5:runde5 h5p:runde5 l5:runde5 l5p:runde5 tag:runde5 tagp:runde5 schnee:runde5 schneep:runde5 p1:leben laden:mehr rundum:kuppel5 …
    python ex5.py abend,tag,schnee quer                                 # danach dasselbe mit hoch
    python teile5.py l5 l5p                                             # Winken und Katze im Kopfbild
    python ex_kuppel.py rundum projektor publikum

Die sechs Räume im Abschnitt „So arbeiten wir“ kommen aus `runde9.py`:

    ./kette9.sh runde9:beratung runde9:gestaltung …                     # Standbilder an und aus, mit FILM=1 je 36 Einzelbilder
    python raeume.py && python filme.py w-beratung w-gestaltung …       # nach site/img/welt/

Das Leben auf der Seite (`site/leben.js`: Gesten der Figuren, Passanten, Haustüren, Briefkasten, Brief) kommt aus `runde10.py`:

    ./kette10.sh 1 fig-quer-abend fig-quer-tag0 fig-quer-tag1 vorne-quer geher-hund-abend geher-hund-tag tuer-web tuer-chat tuer-ki
    ./kette10.sh 2 fig-hoch-abend fig-hoch-tag0 fig-hoch-tag1 vorne-hoch geher-tasche-abend geher-tasche-tag post brief
    python post10.py tueren post brief geher vorne figuren              # Bildbögen nach site/img/welt/
    python gesten_ein.py                                                # Orte der Gesten in site/leben.js eintragen

Das Kopfbild lädt zuerst ein fertiges Bild zur Uhrzeit des Besuchers (`held-<zeit>[-aus][-schnee]-<größe>.avif`). `backen.mjs` nimmt es aus der laufenden Szene auf (Vorschau auf Port 8787, `PW` zeigt auf den Ordner mit `playwright-core`), `ausgeben.py` schreibt die Dateien. Nach jeder Änderung an `welt.js`, `start.js` oder den Bildern des Kopfbilds neu ausführen:

    node backen.mjs quer && python ausgeben.py quer ../site/img/welt     # danach dasselbe mit hoch

Die Schattenmasken (`sonne`, `sonnep`, Ausgabe mit `ex5.py schatten`) ändern sich nur, wenn sich Häuser verschieben.

Das Schild am Laden (`schild6` in `lib.py`) sagt „Willkommen“ und nennt keinen Betrieb. Die Schriftdatei `out/schild.ttf` entsteht aus der Schrift der Website:

    fonttools varLib.instancer <Bricolage>.woff2 wght=520 opsz=48 -o out/schild.ttf

Gerechnet wird auf einer Grafikkarte, `KARTE=2` nimmt die zweite, `ALLE=1` alle. Mehrere Läufe nacheinander starten, die Kamerafahrt braucht rund 6 GB Arbeitsspeicher.

Die Lage der Ausschnitte aus `out/l5_teile.json` und `out/l5p_teile.json` gehört an die Zeichenfläche in `site/index.html` (`data-quer`, `data-hoch`).

`klein` statt `''` rendert eine schnelle Vorschau.

Die Bilder der Branchenseiten (Metall und Fertigung, Läden/Cafés/Salons) stehen in `branchen.py`. `kette_branchen.sh` rechnet Szenen und Filme, `export_branchen.py` schreibt sie nach `site/img/welt/` (`b-*`, `film-zeichnung`, `film-salon`):

    ./kette_branchen.sh 1 halle zeichnung film:zeichnung
    ./kette_branchen.sh 2 zeile zeile-laden zeile-cafe zeile-salon salon film:salon

| Datei | Inhalt |
|---|---|
| `lib.py` | Grundformen, Farben (`edel` beruhigt sie), Materialien, Figuren, Bäume, Laternen |
| `stadt.py` | Firmenhaus mit Zimmern, Bäckerei, Planetarium, JenTower, Stadtkirche, Johannistor |
| `szene.py`, `mehr.py`, `runde5.py`, `kuppel5.py` | Szenen und Kameras |
| `leben.py`, `filme.py` | Zimmerfilme, Winken, Katze, Preisbilder, Demo-Bildschirm, Fuß |
| `rend.py` | Render-Einstellungen |
| `post*.py`, `export.py` | Nachbearbeitung und Ausgabe |

Gebäude sind frei nachgebaut, ohne Logos und Schriftzüge. Alle Betriebe in den Bildern sind erfunden.
Nach einem neuen Render der Kamerafahrt gehören die Zimmerpositionen aus `out/lage.json` und `out/lagep.json` an die Zimmer-Knöpfe in `site/index.html` (`--l`, `--o`, `--b`, `--h`, hochkant mit `p`).

## Tonhäuser (`tonhaus/`)

Alle Angebote stehen in Häusern aus einem Bausatz: Dach mit Schild und Fenster, Wandstück, Tür mit Straße, dazu Figuren, Tafeln und das Tal dahinter. Texte, Preise und Knöpfe sind immer echter Text der Seite. Ein Achtel der Hausbreite heißt im CSS `--u`.

    tonhaus.py c_web c_chat …            # Bausatz rendern; SCHNEE=0/1, AUS=1 = Lichter aus, FILM=<name> = Bewegung
    # damenviertel.py: Obergeschosse, Giebel, Türme und Dächer (Vorbild Jenaer Damenviertel), je Haus in oben(n,b,h). Baut im Ordner BAU (Vorgabe ~/.cache/jenaisystems-damenviertel)
    # viertel.py: dieselbe Bauart in Klein für alle Häuser im Hintergrund (elf Typen, Häuserzeilen). Wird von tal.py, tonstrasse.py und ../stadt.py benutzt
    tal.py                               # Tal mit Wegen und Laternen (jena, huegel, saale, daecher, wiese)
    ./stapel.sh <karte> liste.txt        # Warteschlange, eine Zeile je Auftrag
    ./kacheln.sh "" _s _aus _s_aus       # Standbilder zuschneiden, nach site/img/haus/
    ./streifen.sh && ./filmbogen.sh      # Katze, Hund, Vogel, Spaziergänger; Filme als Unterschiede zum Standbild
    python daten.py                      # filme.json, dunkle Ausschnitte, Wege in site/haeuser.js
    python stil.py                       # haeuser_kern.css → site/haeuser.css mit Winter- und Sommerbildern
    node bild.mjs | film.mjs | schuss.mjs  # Ansehen: Abschnitt, Ablauf, Bildschirm (Vorschau auf Port 8792)

`seiten.py` hat die Seiten einmal vom alten Aufbau in die Häuser umgebaut (Grundlage 598f35c). Danach werden die Seiten von Hand gepflegt.

## Innenräume der drei Tonhäuser und Leitstand

    ./kette_innen.sh 1 laden:1 buero:1 betrieb:1 leitstand:1           # Karte, dann Szene:Schnee (0 = Sommer), Film und Standbild
    python innen_export.py laden laden-s buero buero-s betrieb betrieb-s leitstand   # AVIF/WebP nach site/img/welt/
