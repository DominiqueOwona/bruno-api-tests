# API-Tests mit Bruno

Eigenes Lernprojekt: erste praktische Erfahrung mit [Bruno](https://www.usebruno.com/), einem Open-Source-Werkzeug für API-Tests.
Getestet wird [Restful-Booker](https://restful-booker.herokuapp.com/), eine öffentliche Demo-API für Buchungen, die absichtlich Fehler enthält.

## Was geprüft wird

| Risiko | Was könnte schiefgehen? | Tests |
|---|---|---|
| **R1** Unbefugter Zugriff | Jemand ändert oder löscht Buchungen ohne Berechtigung | `01-anmeldung`; `02-lebenszyklus` 04 bis 06: Ablehnung mit 403 **und** Kontrolle, dass die Daten unverändert sind |
| **R2** Falsche oder verlorene Daten | Eine Buchung wird falsch gespeichert, geändert oder nicht gelöscht | `02-lebenszyklus` 01 bis 03 und 07 bis 10: anlegen, lesen, suchen, ersetzen, teilweise ändern, löschen, erneut lesen |
| **R3** Gebrochener Vertrag | Ein Feld fehlt oder hat einen anderen Typ, angebundene Systeme fallen aus | `02-lebenszyklus` 01 und 02: JSON-Schema mit Pflichtfeldern, Typen und Datumsformat |
| **R4** Fehlerhafte Aufrufe | Ungültige Anfragen führen zu unklaren Antworten | `03-negativ`: unbekannte Nummer, unvollständiges JSON |
| **R5** Fehler an den Grenzen | Randwerte werden falsch verarbeitet | `04-grenzwerte`: Preis 0 und 1, eine Nacht über den Jahreswechsel |

Umfang: 17 Anfragen mit 32 Prüfungen, dazu 5 Tests für bekannte Abweichungen.

## Gefundene Abweichungen

Die Testfälle in `05-bekannte-abweichungen` beschreiben das Verhalten, das ich fachlich erwarte. Eine Spezifikation der API dazu gibt es nicht.

| Nr. | Eingabe | Ist | Erwartet |
|---|---|---|---|
| A-01 | Pflichtfelder fehlen | 500, Serverfehler | 400 |
| A-02 | Preis -1 | 200, wird gespeichert | 400 |
| A-03 | Abreise vor Anreise | 200, wird gespeichert | 400 |
| A-04 | Anreise `kein-datum` | 200, gespeichert wird `0NaN-aN-aN` | 400 |
| A-05 | Login mit falschem Passwort | 200 mit Fehlertext | 401 |

Diese Tests sind mit `abweichung` markiert und laufen getrennt. Ein Skript kontrolliert, dass sie weiterhin genau so fehlschlagen. Ändert sich das Verhalten der API, meldet es das.

## Ausführen

Voraussetzung: Node.js 24.

```bash
npm ci
npm test                    # alle regulären Tests
npm run test:abweichungen   # bekannte Abweichungen unverändert?
npm run test:gegenprobe     # schlagen die Tests bei einem Fehler wirklich fehl?
```

Der HTML-Bericht liegt danach in `berichte/bericht.html`. In der Bruno-App lässt sich der Ordner `collection` direkt öffnen.

## Entscheidungen

- **Format:** Bruno speichert Anfragen als Textdateien, Änderungen sind also in Git lesbar. Verwendet wird das YAML-Format, weil das ältere `.bru`-Format abgekündigt ist.
- **Testdaten:** Jeder Lauf legt eine eigene Buchung mit eindeutigem Nachnamen an. Fremde Daten auf dem Server stören deshalb nicht.
- **Zugangsdaten:** `environments/demo.yml` enthält nur die öffentlich dokumentierten Demo-Daten. Echte Zugangsdaten gehören in die Secrets der CI.
- **Gegenprobe:** Mit falschem Passwort müssen genau die fünf Tests fehlschlagen, die vom Token abhängen.

## Grenzen

- Der Demo-Server setzt seine Daten alle 10 Minuten zurück. Trifft das einen Lauf, schlagen Tests fehl. Die CI wiederholt deshalb höchstens einmal und zeigt das als Warnung an.
- Die Schritte im Ordner `02-lebenszyklus` bauen aufeinander auf und laufen nur zusammen.
- Last, Sicherheit im engeren Sinn und gleichzeitige Zugriffe werden nicht geprüft.
