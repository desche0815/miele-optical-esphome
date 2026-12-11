# RAM map / Speicherkarte — software ID 0x08C3 (2243)

Addresses/masks are hexadecimal; numeric decoded values are decimal unless prefixed `0x`. Multi-byte values are little-endian. **Observed** means consistent with owner observations on this unit; **correlated** means empirical signal, not independently calibrated; **candidate** means uncertain. These are not manufacturer specifications and must not be copied blindly to other software IDs. Table follows V20.6; see [evidence](evidence/README.md).

| Address | Encoding | Meaning / Bedeutung | Confidence |
|---|---|---|---|
| 0789 | u8: 0 open, 1 closed | Door / Tür (HA ON=open) | observed |
| 334A–334B | u16 seconds | Remaining time / Restlaufzeit (primary V20.6) | observed, exact countdown semantics open |
| 30E6–30E7 | u16 seconds | Older remaining time register | observed, can stay at 60 at lint-rinse end |
| 3350 | u8 | Program selection | observed, see programs |
| 3351 | u8 °C | Selected wash temperature, 0=cold | observed |
| 3352 | u8 ×10 rpm | Selected spin speed, **not actual RPM** | observed |
| 3353 | bit field | Wash options | observed, program-dependent |
| 3354 | bit field | Quiet/gentle options | observed, mode-dependent |
| 3357 | u8 ×5 min | Soak duration when enabled | observed |
| 335A | u8 | 1=stage, 3=timed drying | observed |
| 335B | u8 | Drying stage, see programs | mixed |
| 335C | u8 minutes | Timed drying duration | observed |
| 335D | u8 | 1 wash+dry, 2 dry, 3 wash | observed |
| 3362–3364 | bits | 22 stain options | observed mappings, last entries less independently validated |
| 32D5 | bit 1 / 02 | Drain pump activity / Abwasserpumpe | correlated |
| 32DC–32DD | u16 raw | Water level / Wasserstand | correlated, no unit |
| 32E0–32E1 | u16 raw | Second water-level candidate | candidate, not published by V20.6 |
| 334E | bit 3 / 08 | Drum movement or motor command | correlated; anti-crease marked test and lint rinse |
| 334E | bit 2 / 04 | Possible transition/start flag | candidate |
| 334D, 336A, 336E, 30E2 | u8 each | Phase classifier inputs | correlated, see programs |
| 32F2, 311D, 311E | u8 each | Cotton wash/rinse signature | correlated, single cycle |
| 3370–3371 | u16 seconds | Phase duration candidate | candidate |
| 3368 | u8 | Load class | candidate |
| 03C8, 03CC | u16 raw | Temperature-related candidates; 03CC inversely tracks drying temperature | candidate, no °C mapping |
| 30E4, 311C | u8 | Dry-related flags; persist after drying | candidate, not live fan/heater |
| 077A, 077C, 077E, 0780, 0782 | i16 | Motor-related search candidates | unresolved; no reliable RPM/direction |
| 32D7, 32D8 | u8 | Water inlet/valve-related candidates | candidate |

## Option bits / Zusatzoptionen

Only in wash-containing modes for wash options. Bit numbering starts at zero.

| Address | Mask | Meaning |
|---|---|---|
| 3353 | 40 (inverted) | Kurz / short |
| 3353 | 08 | Wasser plus / water plus |
| 3353 | 80 | Zusätzlicher Spülgang / extra rinse |
| 3353 | 02 | Vorwäsche / prewash |
| 3353 | 01 | Einweichen / soak |
| 3353 | 20 | Spülstop / rinse hold |
| 3354 | 40 | Extra leise / extra quiet (wash modes) |
| 3354 | 80 | Schonen beim Trocknen / gentle drying (dry modes only) |

## Stain selection / Fleckenarten

| Mask | 3362 | 3363 | 3364 |
|---|---|---|---|
| 01 | Blut / blood | Kakao / cocoa | Rotwein / red wine |
| 02 | Cola | Ketchup | Sand/Erde / sand/soil |
| 04 | Ei / egg | Kragenschmutz / collar dirt | Schokolade / chocolate |
| 08 | Fett / fat | Lippenstift / lipstick | Schweiß / sweat |
| 10 | Frucht-/Gemüsesaft / juice | Make-up | Tee / tea |
| 20 | Gemüse / vegetables | Mayonnaise | Urin / urine |
| 40 | Gras / grass | Obst / fruit | unknown |
| 80 | Kaffee / coffee | Öl/Schmiere / oil/grease | unknown |

Some selections also set prewash; do not assume bits are independent. Verify these against the UI when extending support.
