# Installation (English)

Experimental release for one software ID. Read [hardware and safety](hardware.md) first. Requires ESPHome >=2026.11.0 (as declared in source), Home Assistant and compatible ESP32-C3 optical interface. UI and entity labels are German in this version. No HACS package or custom backend integration is required.

1. Copy both files `firmware/miele-wt2790-v20.6-hauptdatei.yaml` and `firmware/miele-v20.6-interval.inc` into the same ESPHome configuration directory. Keep both names. Copy `secrets.example.yaml` entries into your local `secrets.yaml` (never upload it). Generate the API key with `openssl rand -base64 32` or the ESPHome UI. Use unique strong OTA/fallback passwords and local Wi-Fi credentials. Adjust the node name/pins only if your verified hardware requires it.
2. Validate and compile in ESPHome, then flash the ESP. The publication wrapper adds API encryption and OTA/fallback secrets compared with the development build; it has not yet been compiled/flashed. Pair the node in HA with its encryption key. Under ESPHome device configuration enable “Allow the device to perform Home Assistant actions” if using CSV events. See [HA ESPHome integration](https://www.home-assistant.io/integrations/esphome/).
3. Keep the default scan profile `Live Multibereich`, block size 128 and interval 3 s. Turn `Miele RAM Recorder` on. Verify ID `2243 / 0x08C3` and communication status. Recorder defaults off after reboot. It must remain on for live readings; API loss/errors can stop it. Do not use exploratory or EEPROM modes for ordinary operation.
4. Copy `home-assistant/miele-digital-twin-card-v1.14.js` to HA `/config/www/`. In dashboard resources (advanced mode if necessary) add `/local/miele-digital-twin-card-v1.14.js?v=1.14` as JavaScript module. Remove older resources defining the same element. Add a manual card using `home-assistant/card-example.yaml`; refresh client cache. If automatic lookup is ambiguous, configure `entities` overrides. Available keys are listed below.

## Optional CSV research logging

Raw CSV switch defaults **off** in the publication build. With recorder on and raw CSV off, live data continues, but small BEGIN/END/ID/etc. events are still produced. To avoid writing any file, leave the logging automation disabled. For recording, add the HA [File integration](https://www.home-assistant.io/integrations/file/) as a notification destination, allow the containing path in `allowlist_external_dirs` if required (merge into existing `homeassistant:` configuration), choose `/config/miele_ram_log.csv`, and check actual notify entity ID. Create automation in YAML mode using `home-assistant/miele-ram-ha-automation.yaml` and replace `notify.miele_ram_log` if needed. Enable ESPHome action permission and test with `Miele CSV Test`. Turn `Miele CSV Rohdaten` on only for research. The event is `esphome.miele_ram_batch` with `rows` string. Raw logs may contain private appliance data: never upload entire memory dumps without review. Disable automation after capture, and turn raw CSV off. File logging is separate from Home Assistant's normal history/Recorder integration.

Example `configuration.yaml` fragment (only if needed):
```yaml
homeassistant:
  allowlist_external_dirs:
    - /config
```

CSV row fields: HA timestamp; boot ID; sequence; scan number; ESP milliseconds; kind; address; hex data; detail. HA batching timestamp is not exact packet time. File headers may be present. No full logs included in repo.

## Card overrides

`program`, `mode`, `remaining`, `codes`, `phase`, `motor`, `motor_raw`, `door`, `temperature`, `spin`, `pump`, `water`, `dry_time`, `dry_stage`, `stains`, `soak`, `short`, `water_plus`, `gentle`, `quiet`, `rinse`, `prewash`, `hold`. Use exact entity IDs from HA. The card is read-only and no additional services are required. No independent hardware test of V20.6/V1.14 publication build yet.
