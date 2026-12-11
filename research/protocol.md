# Optical protocol notes / Protokollnotizen

Implementation: [firmware interval](../firmware/miele-v20.6-interval.inc). Related research: [FreeMDU](https://github.com/medusalix/FreeMDU). These notes describe the local implementation, not an official protocol specification.

- UART 2400 baud, 8 data bits, even parity, 1 stop bit; GPIO2 TX, GPIO3 RX on ESP32-C3 side. Optical coupling/electrical levels depend on hardware.
- Request is 5 bytes: command, address low, address high, length, additive checksum (low 8 bits of preceding four bytes).
- Identify: `11 00 00 02 13`; expected `00 C3 08 CB` (status, LE software ID, checksum). Echo is handled; unsupported IDs rejected. ACK `00`.
- Read-session initiation: `20 67 2B 00 B2`, followed by zero status and ACK. Session value is protocol-specific, not a network credential. No appliance configuration write is implemented.
- Memory read: command `30`, byte address, length (multiples of four; up to 128). Four-byte data chunks with additive checksum; acknowledge each chunk with `00`. `31` is experimental EEPROM read only (4-byte request size). No arbitrary write commands, remote start/stop, service actuator tests or EEPROM writes.
- Default live ranges inclusive: `03C0-03CF,0750-078F,30DC-30EB,311C-311F,32D0-32FF,3348-337F` (204 bytes / 51 four-byte packets, 6 requests at 128-byte setting). Default interval 3 s. Reading is sequential; timing varies. Motor quick profile `0778-078F` is for exploratory raw motor candidates, **not** the validated 334E flag. For the latter use live profile or a carefully selected custom range.
- Recorder stops on communication failure, API loss, invalid range or buffer backpressure. Do not raise scan limits blindly. EEPROM/custom range features are research-only and can have unknown side effects on other hardware. Start with default live profile only.

Read-only refers to appliance memory and settings, not the absence of transmitted frames. Physical safety and appliance behavior have not been independently certified.
