# RAM map / Speicherkarte — software ID 0x08C3 (2243)

Addresses/masks are hexadecimal; numeric decoded values are decimal unless prefixed `0x`. Multi-byte values are little-endian. **Observed** means consistent with owner observations on this unit; **correlated** means empirical signal, not independently calibrated; **candidate** means uncertain. These are not manufacturer specifications and must not be copied blindly to other software IDs. Firmware baseline: V20.6. Research notes updated 2026-12-12, including experimental fields not yet implemented in firmware. See [evidence](evidence/README.md) for the published measurement excerpts. Later observations below are reported from owner-side log analysis; their underlying full logs are not included in this repository.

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
| 32E0–32E1 | u16 raw | Second water-level reading; usually matches 32DC | correlated; independent target value not established |
| 334E | bit 3 / 08 | Drum movement or motor command | correlated; anti-crease marked test and lint rinse |
| 334E | bit 2 / 04 | Possible transition/start flag | candidate |
| 334D, 336A, 336E, 30E2 | u8 each | Phase classifier inputs | correlated, see programs |
| 32F2, 311D, 311E | u8 each | Cotton wash/rinse signature | correlated, single cycle |
| 3370–3371 | u16 seconds | Phase duration candidate | candidate |
| 3368 | u8 | Load class | candidate |
| 03C6–03C7 | u16 raw | Pressure/water-level candidate | correlated in owner-side analysis | 
| 03C8–03C9 | u16 raw | Slow-changing temperature-related candidate | candidate |
| 075A–075B | u16 raw | Possible copy of 03C8–03C9 | correlated in owner-side analysis |
| 03CC–03CD | u16 raw | NTC-like value, decreases on heating and increases on cooling | strong temperature correlation; exact sensor and conversion unverified |
| 03CE–03CF | u16 raw | Further hardware measurement | unresolved |
| 125D | u8 | Possible calculated wash temperature | candidate; only three observations from 95 °C cycle |
| 25B5 | u8 | Second possible temperature-related value | candidate; only three observations from 95 °C cycle |
| 30E5 | u8 | Possible calculated drying temperature | candidate; °C and sensor location unverified |
| 30E0 | u8 state code | Bit 2 tracks active drying in recorded cycle | correlated as phase indicator, not proven heater relay |
| 30E4, 311C | u8 | Dry-related flags; persist after drying | candidate, not live fan/heater |
| 077A, 077C, 077E, 0780, 0782 | i16 | Motor-related search candidates | unresolved; no reliable RPM/direction |
| 32D5 | bit 0 / 01 | Door-related flag / Türsignal | correlated with door state; exact meaning (status, release or actuator) open |
| 32D7 | u8, observed 0–50 | Inlet-related numeric value | candidate |
| 32D8 | bit 0 / 01 | Main water inlet request/activity | correlated; actual valve feedback vs command open |
| 32DA–32DB | u16 raw | Possible inlet monitoring timer | candidate; reported countdown near 50 ticks/s |
| 32F0 | u8 code, observed 0–5 | Possible water-diverter position | strong candidate; actual vs requested position and routes unverified |
| 32F1 | bit 0 / 01 | Possible water-inlet request/enable | candidate; not identical to 32D8 |
| 32F4 | u8 | Possible inlet-related counter | unresolved |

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


## Bit map / Bitübersicht (2026-12-12)

All eight bit positions are shown, MSB to LSB. A dash means **unassigned**, not necessarily unused. **O** = observed mapping; **C** = correlated; **?** = candidate. Option/stain mappings remain subject to program/mode restrictions and the validation caveats above.

| Address | B7 (80) | B6 (40) | B5 (20) | B4 (10) | B3 (08) | B2 (04) | B1 (02) | B0 (01) |
|---|---|---|---|---|---|---|---|---|
| 32D5 | — | — | — | — | — | — | Pump / Pumpe (C) | Door-related / Türsignal (C) |
| 32D8 | — | — | — | — | — | — | — | Main inlet / Hauptzulauf (C) |
| 32F1 | — | — | — | — | — | — | — | Inlet enable? / Zulauffreigabe? (?) |
| 334E | — | — | — | — | Motor activity / Trommelbewegung (C) | Start/transition? (?) | — | — |
| 3353 | Extra rinse (O) | Short, inverted (O) | Rinse hold (O) | — | Water plus (O) | — | Prewash (O) | Soak (O) |
| 3354 | Gentle drying (O) | Extra quiet (O) | — | — | — | — | — | — |
| 3362 | Coffee | Grass | Vegetables | Juice | Fat | Egg | Cola | Blood |
| 3363 | Oil/grease | Fruit | Mayonnaise | Make-up | Lipstick | Collar dirt | Ketchup | Cocoa |
| 3364 | — | — | Urine | Tea | Sweat | Chocolate | Sand/soil | Red wine |

The stain rows use the mappings above (some less independently validated). For 334E, the published marked anti-crease test matches bit 3 in 45/45 comparable samples; it does not establish actual RPM or direction. Bit 2 was observed briefly during transitions. For 32D5, owner-side analysis reports that bits 2–7 were clear in the analyzed logs; this is not proof that they are permanently unused.

### Numeric fields are not independent actuator bits / Zahlenfelder

| Address | Observed encoding | Interpretation |
|---|---|---|
| 32F0 | 00–05 | Possible diverter code, not six independently switched valves |
| 30E0 | 00, 01, 05, 06 | Drying-related state code; mask 04 correlates with active drying in one cycle; do not interpret B0/B1 as independently established flags |
| 32D7 | 0–50 decimal | Inlet-related numeric parameter, not a decoded valve bitmap |
| 30E5 | 0 during washing, approximately 31–73 during drying | Potential temperature in °C, uncalibrated |

### Water diverter / Wasserweiche (32F0)

| Code | WT2790 research status |
|---|---|
| 00 | Unknown; rest/transition possible |
| 01 | Route not established |
| 02 | Direct fill candidate; observed during filling in lint rinse |
| 03 | Route not established; observed during main wash and rinse |
| 04 | Softener compartment candidate; observed during final rinse |
| 05 | Possible cleaning route; observed with drain pump active in lint rinse |
| 06–07 | Not yet reported |

The [FreeMDU ID 2088 implementation](https://github.com/medusalix/FreeMDU/blob/master/protocol/src/device/id2088.rs) defines a different device's diverter code at 024B (00 unknown, 01 door glass, 02 prewash, 03 main wash, 04 softener). This is a useful comparison, **not** a confirmed mapping for software ID 0x08C3. In particular, our direct-fill hypothesis for code 02 conflicts with that other device's definition and needs a visual test.

### Next experiments / Nächste Versuche

- Record a normal 40 °C wash (preferably cotton), including heating and rinsing, and compare 125D, 25B5, 03CC–03CD, 03C8–03C9 and 03CE–03CF. The reported three large-dump observations of 125D (71, 34, 34) and 25B5 (45, 13, 13) are insufficient to establish °C; neither address was captured in the 60 °C run.
- Observe water routes and mark transitions during normal wash, final rinse, and a later prewash-enabled cycle. Compare 32F0, 32F1, 32D7, 32D8 and 32DA–32DB. Do not assign routes solely from timing.
- Mark stopped, left and right drum motion; search for actual RPM and direction beyond 334E bit 3.
- Identify heater, drying fan, cooling-water valve and diverter motor using independent observations where possible. 30E0 bit 2 is not a verified heater output.

Proposed read-only research scan (eight ranges, 300 bytes; V20.6 custom range profile, 5 s nominal interval, increase if logging cannot keep up):

```text
03C0-03CF,0750-078F,1250-127F,25A0-25CF,30DC-30EB,311C-311F,32D0-32FF,3348-337F
```

All research is specific to the tested WT 2790 WPM Edition 111. No firmware changes, control writes, raw private logs or temperature calibration are included in this documentation update.
