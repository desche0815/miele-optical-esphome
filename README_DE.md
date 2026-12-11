# Miele Optical ESPHome

Lokale, lesende Überwachung eines älteren Miele-Waschtrockners über seine Diagnoseschnittstelle mit ESP32-C3 und ESPHome. Dazu gehören eine animierte Home-Assistant-Karte (Digital Twin mit Teddy) und die experimentell ermittelte RAM-Belegung.

[English](README.md) · [Installation](docs/install_DE.md) · [Speicherkarte](research/ram-map.md) · [Programmzustände](research/programs.md) · [Messdaten](research/evidence/README.md)

**Experimenteller Veröffentlichungskandidat:** Firmware V20.6 und Karte V1.14. Bisher ein Gerät: WT 2790 WPM Edition 111, Software-ID 2243 / 0x08C3. Keine allgemeine Kompatibilitätszusage, keine Fernsteuerung, keine Schreibbefehle für Gerätespeicher. Die Sicherheitsanpassungen der Veröffentlichung sind noch nicht am Gerät getestet.

<img src="assets/miele-digital-twin-preview.gif" alt="Animierte Digital-Twin-Vorschau mit simulierter Wäsche und Teddy" width="310">

*Bildschirmaufnahme der früheren Karte V1.13; aktueller Entwicklungsstand ist V1.14.*

[MP4-Vorschau ansehen (20 Sekunden)](assets/miele-digital-twin-preview.mp4) · [Statisches Vorschaubild (V1.12)](assets/digital-twin-v1.12-preview.png)

## Funktionen

- Programmauswahl, Betriebsart, Solltemperatur, Soll-Schleuderdrehzahl, Zusatz- und Fleckenoptionen, Türstatus und Restlaufzeit.
- Plausible Pumpen- und Motoraktivität, Wasserstandsrohwert, ermittelte Programmphasen und Knitterschutz-Heuristik.
- Animierte Wäsche, Schaum, Wasser, Wärme und Teddy. Drehzahl, Richtung und Schaummenge sind simuliert, keine gemessenen Größen.
- Optionaler RAM-Logger für Forschung. Im markierten Knitterschutz-Versuch stimmen 45 von 45 vergleichbaren Messungen mit dem Motorbit überein (siehe Methode und Grenzen in den Messdaten).

## Einstieg

Zuerst [Hardware und Sicherheit](docs/hardware.md) lesen, dann [Installation](docs/install_DE.md). Nur geeignete Schnittstellenhardware verwenden. Der Quellcode prüft die Software-ID vor dem Speicherlesen. Im Alltag ausschließlich das bekannte Live-Profil verwenden. Details im [Changelog](CHANGELOG.md).

## Mithilfe

[FreeMDU](https://github.com/medusalix/FreeMDU) ist ein verwandtes Projekt zur optischen Diagnoseschnittstelle und diente als Protokoll- und Vergleichsreferenz. Wir möchten die gerätespezifischen Erkenntnisse zur Verfügung stellen und freuen uns über reproduzierbare Beobachtungen. [Mitwirkungsregeln](CONTRIBUTING.md) und [Lizenz-/Quellenstatus](docs/credits-and-license.md) beachten. Keine kompletten Speicherabbilder oder Zugangsdaten veröffentlichen.

Unabhängiges Projekt; Miele ist nicht beteiligt.
