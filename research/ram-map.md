# RAM map / Speicherkarte — software ID 0x08C3 (2243)

Addresses/masks are hexadecimal; numeric decoded values are decimal unless prefixed `0x`. Multi-byte values are little-endian. **Observed** means consistent with owner observations on this unit; **correlated** means empirical signal, not independently calibrated; **candidate** means uncertain. These are not manufacturer specifications and must not be copied blindly to other software IDs. Firmware baseline: V20.6. Research notes updated 2026-12-12, including experimental fields not yet implemented in firmware. See [evidence](evidence/README.md) for the published measurement excerpts. Later observations below are reported from owner-side log analysis; their underlying full logs are not included in this repository.

## Quick reference / Kompakte Gesamtübersicht

This overview includes both independent bit flags and numeric fields. **O** = observed, **C** = correlated, **?** = candidate, **—** = unresolved. Numeric codes are not independent switches. For multi-byte fields the starting address is shown first.

| Address (hex) | Field / Funktion | Type | Decoding / known values | Status |
|---|---|---|---|---|
| 03C6–C7 | Pressure / Druck | u16 LE | Raw measurement | C |
| 03C8–C9 | Temperature-related measurement | u16 LE | Raw | ? |
| 03CC–CD | NTC-like temperature | u16 LE | Decreases with heating | C |
| 03CE–CF | Additional measurement | u16 LE | Unknown unit | — |
| 075A–5B | Possible copy of 03C8 | u16 LE | Raw | C |
| 077A–0783 | Motor search area | raw | Actual speed/direction unresolved | — |
| 0789 | Door / Tür | u8 | 00 open, 01 closed (hex) | O |
| 125D | Wash temperature? | u8 | 71, 34, 34 decimal in three dumps | ? |
| 25B5 | Additional temperature? | u8 | 45, 13, 13 decimal in three dumps | ? |
| 30E0 | Drying status | u8 code | 00, 01, 05, 06 hex; mask 04 correlates with drying | C |
| 30E2 | Drying subphase | u8 code | 30 cooling, 33/36 drying (decimal) | C |
| 30E4 / 311C | Dry-related state | u8 each | Not confirmed actuator feedback | ? |
| 30E5 | Drying temperature? | u8 | Approx. 31–73 decimal during drying | ? |
| 30E6–E7 | Alternative remaining time | u16 LE | Seconds; can remain 60 at lint-rinse end | O |
| 311D–311E | Wash/rinse context | u8 each | 00/00 vs 90/33 hex in cotton cycle | C |
| 32D5 | Pump and door flags | bitmap | B1 pump; B0 door-related | C |
| 32D7 | Inlet parameter | u8 | 0–50 decimal | ? |
| 32D8 | Inlet flag | bitmap | B0 inlet request/activity | C |
| 32DA–DB | Inlet timer? | u16 LE | 6250/12500 decimal base values | ? |
| 32DC–DD | Water level | u16 LE | Raw, no physical unit | C |
| 32E0–E1 | Second water reading | u16 LE | Usually matches 32DC | C |
| 32F0 | Water diverter / Wasserweiche | u8 code | 00–05 hex, see code table below | ? |
| 32F1 | Inlet enable? | bitmap | B0 candidate | ? |
| 32F2 | Wash/rinse context | u8 | 1F vs 28 hex in cotton cycle | C |
| 32F4 | Counter? | u8 | Inlet-related candidate | ? |
| 334A–4B | Remaining time | u16 LE | Seconds, primary register | O |
| 334D | Program state | u8 code | See phase table below | C |
| 334E | Motor flags | bitmap | B3 activity; B2 transition? | C / ? |
| 3350 | Program selection / Programmvorwahl | u8 code | See complete rotary selector table below | O |
| 3351 | Selected wash temperature | u8 | °C; 0 cold | O |
| 3352 | Selected spin speed | u8 | Value ×10 rpm; not actual speed | O |
| 3353 | Wash options | bitmap | See bit matrix | O |
| 3354 | Additional options | bitmap | See bit matrix | O |
| 3357 | Soak duration | u8 | Value ×5 min | O |
| 335A | Drying selection mode | u8 code | 01 stage, 03 timed (hex) | O |
| 335B | Drying stage | u8 code | See drying stage table below | O / ? |
| 335C | Timed drying duration | u8 | Minutes | O |
| 335D | Operating mode | u8 code | 01 wash+dry, 02 dry, 03 wash (hex) | O |
| 3362–3364 | Stains | bitmap | 22 mappings; see bit matrix | O / mixed |
| 3368 | Load class | u8 | 1–4 candidate | ? |
| 336A / 336E | Program subphases | u8 each | See phase table below | C |
| 3370–3371 | Phase duration? | u16 LE | Seconds candidate | ? |
| Unknown | Start delay / Startzeitvorwahl | — | Not yet identified; distinct from rotary program selection | — |

## Program selection / Programmvorwahl (3350)

The entire byte is a program code, not eight separate flags. Codes are hexadecimal.

| Code | German display | English description |
|---|---|---|
| 01, 02 | Baumwolle | Cottons |
| 03 | Pflegeleicht | Minimum iron |
| 18 | Jeans | Denim |
| 08 | Wolle | Woollens |
| 31 | Express 20 | Express 20 |
| 17 | Oberhemden | Shirts |
| 1F | Automatic plus | Automatic plus |
| 30 | Flusen ausspülen | Rinse out fluff/lint |
| 15 | Pumpen/Schleudern | Drain/spin |
| 4C | Auffrischen | Freshen up |
| 2F | Glätten bügelleicht | Smoothing |
| 2E | Lüften warm | Warm airing |

## Drying selection / Trocknungswahl

| Address | Code (hex) | Meaning / Bedeutung | Status |
|---|---|---|---|
| 335A | 01 | Stage selection / Stufenwahl | O |
| 335A | 03 | Timed drying / Zeitwahl | O |
| 335B | 00 | Extratrocken / Extra dry | ? |
| 335B | 01 | Schranktrocken+ / Cupboard dry+ | ? |
| 335B | 02 | Schranktrocken / Cupboard dry | ? |
| 335B | 03 | Bügelfeucht, one drop / Iron dry | ? |
| 335B | 04 | Bügelfeucht, two drops / Iron dry | ? |
| 335B | 05 | Mangelfeucht / Machine iron dry | O |
| 335B | 06 | Glätten+ / Smoothing+ | O |

Stage meanings only apply when 335A=01. For timed drying (335A=03) read 335C in minutes.

## Operating mode / Betriebsart (335D)

| Code (hex) | Meaning |
|---|---|
| 01 | Waschen & Trocknen / Wash & dry |
| 02 | Trocknen / Dry |
| 03 | Waschen / Wash |

## Program phases / Programmphasen

V20.6 applies these only after a completed scan with required inputs. These are empirical combinations, not a complete device state machine.

| 334D | 336A | 336E | 30E2 | Interpretation |
|---:|---:|---:|---|---|
| 2 or 3 | 0 | any | 0 | Ready/program selection |
| 5 | 4 | 50 | any | Start |
| 5 | 12 | 110 | any | Fill (wash/rinse context) |
| 5 | 16 | 120 | any | Wash or rinse |
| 5 | 19 | 130 | any | Main wash continuation if context matches |
| 5 | 32 | 210 | any | Drain |
| 5 | 36 | 210 | any | Transition to spin |
| 5 | 36 | 230 | any | Spin |
| 17 | 38 | 230 | 0,1,3 with remaining >0 | Transition to dry |
| 17 | 38 | 230 | 32–36 | Drying (33/36 repeatedly observed) |
| 17 | 38 | 230 | 30 | Cooling |

Cotton context: `32F2=31, 311D=0, 311E=0` = main wash; `32F2=40, 311D=144, 311E=51` = rinse (all decimal). Otherwise generic wash/fill label. These signatures may not generalize.

Priority exceptions:

- program `0x30` + 334D=17 + remaining >0: lint rinse, not drying; 334D=8 + remaining=0: finished. Owner confirmed actual finished display. 334D=8 not yet generalized to other programs.
- 30E2=1 + remaining=0: finished or anti-crease. With closed door and recently active 334E bit 3, label anti-crease. After 30 s without the bit, or door open, clear heuristic. It is not a confirmed anti-crease register. Before the first detected movement it may say finished.
- Other combinations: unknown or generic wash. Do not treat 334D=17 alone as drying.

## Detailed register map / Detaillierte Registerkarte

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

## Water diverter / Wasserweichenposition (32F0)

Numeric code, not independent valve flags. Bits 0–2 are sufficient for the observed codes; the function of bits 3–7 is unassigned.

| Code (hex) | Binary B7…B0 | WT2790 research status |
|---|---|---|
| 00 | 00000000 | Unknown; rest/transition possible |
| 01 | 00000001 | Route not established |
| 02 | 00000010 | Direct fill candidate; observed during filling in lint rinse |
| 03 | 00000011 | Route not established; observed during main wash and rinse |
| 04 | 00000100 | Softener compartment candidate; observed during final rinse |
| 05 | 00000101 | Possible cleaning route; observed with drain pump active in lint rinse |
| 06 | 00000110 | Not yet reported |
| 07 | 00000111 | Not yet reported |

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
