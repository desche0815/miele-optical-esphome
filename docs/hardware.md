# Hardware / Hardwareaufbau

Target: Miele WT 2790 WPM Edition 111, software ID 0x08C3 / 2243. One unit tested. Earlier project notes describe a XIAO ESP32-C3 and an internal connection at the existing diagnostic diode; board-level circuit and supply have **not** been verified for publication. The firmware expects an ESP32-C3 (4 MB flash, ESP-IDF) and the following UART assignments:

| Signal | ESP32-C3 pin |
|---|---|
| UART TX | GPIO2 |
| UART RX | GPIO3 |
| Serial format | 2400 8E1 |

These are MCU-side signal definitions, not Miele board connector pinouts or direct wiring instructions. Do not assume appliance logic levels, supply or polarity. A suitable isolated optical adapter is the preferred replication path; FreeMDU has related optical hardware designs, but compatibility with this ESPHome firmware has not been tested. There is deliberately no invented schematic or bill of materials.

**Safety:** mains appliance; do not open or modify powered equipment. Use an externally powered, electrically isolated optical arrangement where possible. Any internal wiring requires verified isolation, levels, circuit and qualified assessment. Do not bypass interlocks. Stop if unexpected appliance behavior or communication errors occur.

**DE:** Der konkrete interne Anschluss, die Versorgung und eine nachbausichere Schaltung fehlen noch. GPIO2/GPIO3 sind ausschließlich die UART-Pins des ESP32, keine Anschlussanleitung an die Miele-Platine. Ein galvanisch getrennter optischer Adapter ist für Nachbauten vorzuziehen.
