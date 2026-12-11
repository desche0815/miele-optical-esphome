# Selected observations / Ausgewählte Messwerte

Only decoded fields from completed scans are provided, not entire RAM/EEPROM images. Source logs were recorded on one WT 2790 WPM Edition 111; device software ID 0x08C3. Wall-clock time, boot identifiers, raw unrelated memory, and user information are omitted. `elapsed_s` uses ESP uptime relative to the beginning of each exported series; packet reads are sequential, not simultaneous.

- `wash-dry-selected.csv`: 2685 complete scans from a cotton wash/dry recording (later phases); 2401 have a 59-second difference between the two time registers. This is not proof of second-accurate display time.
- `rinse-lint-selected.csv`: 95 complete scans with selected program 0x30; includes selection and finish, not only active rinsing. Highest captured water raw value: 1930. The owner confirmed the finished display when 334D=8 and 334A=0 while 30E6 remained at 60.
- `anti-crease-motor.csv`: 88 scans from the marked custom-range test; `anti-crease-marks.csv` contains 15 markers in that window. Per operator observation, longer intervals between markers were motion; classify >=9 s as motion, shorter as rest, excluding 1.2 s on either side of markers. Leave all other observations blank. 45/45 comparable samples match bit 3. This is a timing correlation, not an independent tachometer measurement; motor command versus real shaft movement is unresolved.

For analysis, run `python tools/summarize_evidence.py` from repository root. Values are decimal unless a column name indicates a hexadecimal address. No physical water-level or temperature calibration is claimed. Evidence for the option/stain mappings is not included as raw logs in this release; the table documents the implemented mappings and their reported experimental status.
