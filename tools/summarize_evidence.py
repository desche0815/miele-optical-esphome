"""Recalculate small public evidence summary; no third-party dependencies."""
import csv
from pathlib import Path
from collections import Counter
p = Path(__file__).resolve().parents[1] / 'research' / 'evidence'
def rows(name):
    with (p / name).open(newline='', encoding='utf-8') as f:
        return list(csv.DictReader(f))
a=rows('wash-dry-selected.csv'); b=rows('rinse-lint-selected.csv'); c=rows('anti-crease-motor.csv')
print('Wash/dry samples:',len(a))
print('Time difference = 59 s:',sum(int(r['rest_334A_s'])-int(r['rest_30E6_s'])==59 for r in a))
print('Lint rinse samples:',len(b),'max raw water:',max(int(r['water_32DC_raw']) for r in b if r['water_32DC_raw']))
print('Motor status distribution:',Counter(r['status_334E_dec'] for r in c))
d=[r for r in c if r['observed_motion_excluding_1_2s_near_marks']!='']
print('Motor bit/observation agreement:',sum(r['motor_bit']==r['observed_motion_excluding_1_2s_near_marks'] for r in d),'/',len(d))
