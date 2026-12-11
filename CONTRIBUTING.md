# Contributing / Mitwirken

Report device model, software ID, firmware version, program/mode, observed display and activity, scan interval and affected addresses. Separate observation from hypothesis. A short sequence of selected fields with relative timestamps is more useful than a full dump. Do not submit credentials, serial numbers, private identifiers, EEPROM contents, or full memory captures. Do not test arbitrary write commands or bypass safety interlocks. No support guarantee for other models.

Changes: keep existing entity IDs/names stable; note how a mapping was verified, and label candidates as such. Re-run `python tools/summarize_evidence.py` and `node --check home-assistant/miele-digital-twin-card-v1.14.js`. Validate/compile firmware locally with your ESPHome configuration. Before submitting external code, confirm that you have the right to contribute it and comply with the repository's eventual license.
