# What memory's doors cost (measured 2026-12-16 on the corrected files, PostgreSQL 17.6; middle and worst of 20 calls, milliseconds)

Run 2; the store held a second client's scope of the same size beside the one read.
# piece 23 memory cost, 2026-12-16T13:30:26.597Z; 20 timed calls after 3 warm-ups; each door call in begin/rollback on os_engine

### fn_looks_secret (as os_owner, autocommit)

| Input | chars | answer | median ms | worst ms |
|---|---|---|---|---|
| secret: repeated | 4000 | false | 2.45 | 2.89 |
| -----BEGIN  repeated | 4000 | false | 0.20 | 0.23 |
| '4 ' repeated | 4000 | true | 0.67 | 0.70 |
| '1a' repeated | 4000 | false | 1.09 | 1.18 |
| 4,000 x '1' | 4000 | false | 0.45 | 0.58 |
| 4,000 pseudo-random digits | 4000 | false | 0.45 | 0.56 |
| '4-' repeated | 4000 | true | 0.67 | 0.71 |
| '1 ' repeated | 4000 | false | 17.46 | 18.54 |
| '1-' repeated | 4000 | false | 17.39 | 17.72 |
| '5 ' repeated | 4000 | false | 17.58 | 17.85 |
| '7 ' repeated | 4000 | false | 17.54 | 17.83 |
| '8 ' repeated | 4000 | false | 17.44 | 17.68 |
| '12 ' repeated | 4000 | false | 10.69 | 11.04 |
| '4 1 ' repeated | 4000 | true | 0.64 | 0.75 |
| password + 3,900 blanks | 3909 | false | 0.19 | 0.21 |
| password + 3,900 blanks + ':' | 3909 | false | 0.19 | 0.20 |
| 'password' repeated | 4000 | false | 0.19 | 0.21 |
| 'api key:' repeated | 4000 | false | 0.26 | 0.32 |
| 'secret key ' repeated | 4000 | false | 0.25 | 0.30 |
| 'a://a:' repeated | 4000 | false | 0.21 | 0.28 |
| 'a://' + 'a:' x1998 | 4000 | false | 0.21 | 0.22 |
| 'eyJaaaaaaaa.' repeated | 4000 | true | 0.15 | 0.16 |
| 'secret=' + 'x'x3993 (no digit) | 4000 | false | 0.22 | 0.23 |
| 'sk-' repeated | 4000 | true | 0.15 | 0.16 |
| Turkish prose | 4000 | false | 0.23 | 0.25 |
| English prose | 4000 | false | 0.22 | 0.23 |
| 40: secret: repeated | 40 | false | 0.14 | 0.15 |
| 40: Turkish prose | 40 | false | 0.14 | 0.16 |
| 40: '4 ' repeated | 40 | true | 0.23 | 0.24 |
seeded scope 100: 0.2 s

### Scope 100 names

| Call | rows | median ms | worst ms | note |
|---|---|---|---|---|
| recall one name (v20) | 1 | 0.52 | 0.95 |  |
| recall one name (v1) | 1 | 0.49 | 0.64 |  |
| list, first page | 50 | 1.11 | 1.30 |  |
| list, page from the middle (fact) | 50 | 1.11 | 1.39 |  |
| list, page from the middle (material) | 25 | 0.85 | 1.13 |  |
| list, page after the last | 0 | 0.63 | 0.68 |  |
| list of one kind (material), first page | 50 | 1.06 | 1.31 |  |
| list of one kind (fact), first page | 50 | 1.03 | 1.10 |  |
| propose new name, body 4000 | 1 | 1.21 | 1.75 |  |
| propose replacing v20 name, body 4000 | 1 | 1.20 | 1.27 |  |
| propose new name, body '1 ' x2000 (slow net) | 1 | 19.04 | 22.60 |  |
| OTHER JOB of same client: recall one name | 1 | 0.44 | 0.47 |  |
| OTHER JOB: list, first page | 50 | 1.06 | 1.27 |  |
| OTHER JOB: propose new name, body 4000 | 1 | 1.10 | 1.49 |  |
| OTHER JOB: propose replacing v20 name | 1 | 1.11 | 1.45 |  |
| OTHER JOB: propose, body '1 ' x2000 | 1 | 18.74 | 19.06 |  |

temporary bytes written during all scope 100 measurements: 0
temporary bytes per single first-page list call (3 calls / 3): 0
temporary bytes per single propose call (3 calls / 3): 0
seeded scope 2000: 0.4 s

### Scope 2000 names

| Call | rows | median ms | worst ms | note |
|---|---|---|---|---|
| recall one name (v20) | 1 | 0.55 | 0.61 |  |
| recall one name (v1) | 1 | 0.54 | 0.61 |  |
| list, first page | 50 | 6.33 | 6.45 |  |
| list, page from the middle (fact) | 50 | 5.72 | 6.04 |  |
| list, page from the middle (material) | 50 | 5.53 | 9.11 |  |
| list, page after the last | 0 | 4.78 | 4.88 |  |
| list of one kind (material), first page | 50 | 5.51 | 5.93 |  |
| list of one kind (fact), first page | 50 | 5.50 | 6.43 |  |
| propose new name, body 4000 | 1 | 3.01 | 3.17 |  |
| propose replacing v20 name, body 4000 | 1 | 3.00 | 3.26 |  |
| propose new name, body '1 ' x2000 (slow net) | 1 | 20.71 | 22.24 |  |
| OTHER JOB of same client: recall one name | 1 | 0.45 | 0.78 |  |
| OTHER JOB: list, first page | 50 | 5.82 | 5.87 |  |
| OTHER JOB: propose new name, body 4000 | 1 | 1.09 | 1.11 |  |
| OTHER JOB: propose replacing v20 name | 1 | 1.11 | 1.40 |  |
| OTHER JOB: propose, body '1 ' x2000 | 1 | 18.78 | 18.89 |  |

temporary bytes written during all scope 2000 measurements: 0
temporary bytes per single first-page list call (3 calls / 3): 0
temporary bytes per single propose call (3 calls / 3): 0
seeded scope 5000: 0.6 s

### Scope 5000 names

| Call | rows | median ms | worst ms | note |
|---|---|---|---|---|
| recall one name (v20) | 1 | 0.52 | 0.55 |  |
| recall one name (v1) | 1 | 0.51 | 0.52 |  |
| list, first page | 50 | 13.47 | 21.29 |  |
| list, page from the middle (fact) | 50 | 13.24 | 15.03 |  |
| list, page from the middle (material) | 50 | 12.30 | 12.37 |  |
| list, page after the last | 0 | 11.59 | 13.97 |  |
| list of one kind (material), first page | 50 | 12.66 | 13.21 |  |
| list of one kind (fact), first page | 50 | 12.67 | 12.93 |  |
| propose new name, body 4000 | 1 | 8.04 | 8.33 |  |
| propose replacing v20 name, body 4000 | 1 | 7.43 | 8.24 |  |
| propose new name, body '1 ' x2000 (slow net) | 1 | 25.44 | 26.24 |  |
| OTHER JOB of same client: recall one name | 1 | 0.47 | 0.48 |  |
| OTHER JOB: list, first page | 50 | 13.57 | 13.80 |  |
| OTHER JOB: propose new name, body 4000 | 1 | 1.11 | 1.33 |  |
| OTHER JOB: propose replacing v20 name | 1 | 1.10 | 1.14 |  |
| OTHER JOB: propose, body '1 ' x2000 | 1 | 19.10 | 20.09 |  |

temporary bytes written during all scope 5000 measurements: 0
temporary bytes per single first-page list call (3 calls / 3): 0
temporary bytes per single propose call (3 calls / 3): 0
seeded scope 100000: 12.7 s

### Scope 100000 names

| Call | rows | median ms | worst ms | note |
|---|---|---|---|---|
| recall one name (v20) | 1 | 0.44 | 0.49 |  |
| recall one name (v1) | 1 | 0.43 | 0.48 |  |
| list, first page | 50 | 248.67 | 251.44 |  |
| list, page from the middle (fact) | 50 | 248.36 | 253.05 |  |
| list, page from the middle (material) | 50 | 237.05 | 253.07 |  |
| list, page after the last | 0 | 231.45 | 242.15 |  |
| list of one kind (material), first page | 50 | 243.90 | 248.27 |  |
| list of one kind (fact), first page | 50 | 245.58 | 255.69 |  |
| propose new name, body 4000 | 1 | 34.87 | 38.86 |  |
| propose replacing v20 name, body 4000 | 1 | 34.42 | 39.10 |  |
| propose new name, body '1 ' x2000 (slow net) | 1 | 53.89 | 56.30 |  |
| OTHER JOB of same client: recall one name | 1 | 0.47 | 0.55 |  |
| OTHER JOB: list, first page | 50 | 256.88 | 268.85 |  |
| OTHER JOB: propose new name, body 4000 | 1 | 1.12 | 1.37 |  |
| OTHER JOB: propose replacing v20 name | 1 | 1.13 | 1.41 |  |
| OTHER JOB: propose, body '1 ' x2000 | 1 | 18.88 | 19.13 |  |

temporary bytes written during all scope 100000 measurements: 4648834106
temporary bytes per single first-page list call (3 calls / 3): 9624915.333333334
temporary bytes per single propose call (3 calls / 3): 19249830.666666668

lock: list durations ms 290.7, 257.8, 253.8, 257.3, 255.5, 260.8, 257.9, 257.8; owner FOR UPDATE waits ms 287.2, 254.5, 250.6, 254.1, 252.1, 257.6, 254.7, 254.6
