# Program codes and phase logic / Programme und Zustände

## Rotary selector (0x3350, hexadecimal)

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

Drying stage register 335B when 335A=1: 0 Extratrocken, 1 Schranktrocken+, 2 Schranktrocken, 3 Bügelfeucht (one drop), 4 Bügelfeucht (two drops) are **candidates**; 5 Mangelfeucht and 6 Glätten+ were reported confirmed. When 335A=3 read minutes from 335C.

## Observed classifier rules (decimal values)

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

The card simulates drum direction and speed, cloth, foam, water and heat. Motor bit gates motion where available; no measured RPM, foam density or absolute water level.
