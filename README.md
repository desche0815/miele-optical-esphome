# Miele Optical ESPHome

Local, read-only monitoring of a legacy Miele washer-dryer via its diagnostic interface, using an ESP32-C3 and ESPHome. Includes a custom animated Home Assistant Digital Twin (with a small teddy bear) and empirical RAM mapping.

[Deutsch](README_DE.md) · [Installation](docs/install.md) · [RAM map](research/ram-map.md) · [Program phases](research/programs.md) · [Protocol](research/protocol.md) · [Selected evidence](research/evidence/README.md)

**Experimental release candidate:** firmware V20.6 / card V1.14. One tested unit: WT 2790 WPM Edition 111, ID 2243 / 0x08C3. Not an official Miele project, not a general compatibility claim, no appliance control or memory writes. The final distribution security settings are not yet hardware-tested. UI labels are German.

<img src="assets/miele-digital-twin-preview.gif" alt="Animated Digital Twin demonstration with simulated laundry and teddy bear" width="310">

*Screen recording of the earlier V1.13 card; the current release is V1.14.*

[Watch the MP4 preview (20 seconds)](assets/miele-digital-twin-preview.mp4) · [Earlier static preview (V1.12)](assets/digital-twin-v1.12-preview.png)

## Features

- Local native ESPHome sensors: selected program, mode, temperature, spin setting, wash/dry options, 22 stain bits, door, remaining time.
- Empirical pump and motor activity signals, raw water level, program phase and anti-crease heuristics.
- Browser-side animated clothes, foam, water, heat and teddy; speed/direction/foam are not measurements. No cloud dependency for normal monitoring.
- Optional research logger and anonymized selected measurements. The anti-crease marked sample comparison yields 45/45 agreements under the documented timing filter; this is correlation, not measured shaft speed.

## Getting started

Read [hardware safety and limitations](docs/hardware.md), then [installation](docs/install.md). Only use a suitable interface and the known software ID. Begin with the default live scan, not experimental memory exploration. The source checks the ID before memory reads. See [release notes](CHANGELOG.md).

## Contributing and provenance

[FreeMDU](https://github.com/medusalix/FreeMDU) is related upstream research on optical diagnostics. Its protocol work and existing device mappings were references; this repository contains our ESPHome implementation and model-specific observations, not an official FreeMDU port. See [credits and licensing status](docs/credits-and-license.md) and [contributing](CONTRIBUTING.md). Please report software ID, program, observed state and minimal sanitized evidence. Do not submit full RAM/EEPROM dumps or personal credentials.

Miele and product names identify compatibility only; no affiliation or endorsement.
