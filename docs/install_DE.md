# Installation (Deutsch)

Experimenteller Stand für eine Geräte-Software-ID. Zuerst [Hardware und Sicherheit](hardware.md) lesen. Benötigt ESPHome ab 2026.11.0 laut Firmware, Home Assistant und kompatible ESP32-C3-Diagnosehardware. Kein HACS erforderlich.

1. Die Dateien `firmware/miele-wt2790-v20.6-hauptdatei.yaml` und `firmware/miele-v20.6-interval.inc` zusammen ins ESPHome-Verzeichnis kopieren, Dateinamen beibehalten. Einträge aus `secrets.example.yaml` in die lokale `secrets.yaml` übernehmen und eigene Werte setzen. API-Schlüssel z. B. mit `openssl rand -base64 32` erzeugen. Eigene sichere OTA- und Fallback-Passwörter verwenden. `secrets.yaml` niemals veröffentlichen.
2. Konfiguration validieren, kompilieren, ESP flashen und in HA mit API-Schlüssel hinzufügen. Die Veröffentlichungsversion enthält zusätzlich API-Verschlüsselung und individuelle OTA-/Fallback-Passwörter; sie wurde noch nicht vollständig kompiliert oder geflasht. Für CSV-Ereignisse ggf. in den ESPHome-Geräteeinstellungen „Gerät darf Home-Assistant-Aktionen ausführen“ aktivieren. [HA-Dokumentation](https://www.home-assistant.io/integrations/esphome/).
3. `Live Multibereich`, Blockgröße 128 und Intervall 3 s beibehalten. `Miele RAM Recorder` einschalten. Software-ID `2243 / 0x08C3` und Kommunikation prüfen. Recorder nach Neustart standardmäßig aus; bei Kommunikationsfehler/API-Verlust kann er sich abschalten. Für Live-Daten muss er eingeschaltet bleiben. EEPROM- und Erkundungsscans sind nicht für den Normalbetrieb vorgesehen.
4. `home-assistant/miele-digital-twin-card-v1.14.js` nach `/config/www/` kopieren. In HA unter Dashboard-Ressourcen (ggf. erweiterter Modus) `/local/miele-digital-twin-card-v1.14.js?v=1.14` als JavaScript-Modul hinzufügen. Alte Ressourcen mit gleicher Kartenklasse entfernen. Manuelle Karte mit Inhalt aus `home-assistant/card-example.yaml` anlegen. Browser/App-Cache ggf. aktualisieren. Bei uneindeutiger Entitätszuordnung `entities` in der Karten-YAML mit den tatsächlichen IDs ergänzen (Schlüssel in [englischer Anleitung](install.md)).

## Optionale Forschungsaufzeichnung

Im öffentlichen Paket startet `Miele CSV Rohdaten` ausgeschaltet. Live-Daten laufen trotzdem bei eingeschaltetem RAM Recorder, es werden aber weiterhin wenige Statusereignisse erzeugt. Wenn gar keine CSV gespeichert werden soll, die HA-Speicherautomation deaktiviert lassen. Der normale HA-Verlauf ist davon unabhängig.

Für CSV: [File-Integration](https://www.home-assistant.io/integrations/file/) als Benachrichtigungsziel anlegen, ggf. Verzeichnis in `allowlist_external_dirs` freigeben, `/config/miele_ram_log.csv` auswählen. Automation aus `home-assistant/miele-ram-ha-automation.yaml` im YAML-Modus anlegen, `notify.miele_ram_log` ggf. anpassen. ESPHome-Aktionsberechtigung aktivieren und mit `Miele CSV Test` prüfen. Rohdaten nur bei gezielter Forschung einschalten. Keine unbereinigten Speicherabbilder veröffentlichen.

CSV-Felder: HA-Zeit; Boot-ID; Sequenz; Scan; ESP-Millisekunden; Typ; Adresse; Hexdaten; Details. HA-Zeitstempel können durch Batch-Übertragung verzögert sein. Die Karte selbst stellt nur dar, sie steuert die Miele nicht.
