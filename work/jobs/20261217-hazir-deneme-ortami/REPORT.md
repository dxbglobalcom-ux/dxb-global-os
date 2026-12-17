# A ready copy of the test instance — the trial (2026-12-17)

His word: "Tamam, bu senin önerini bir deneyin de bakalım." An Opus 5.5 hand at high designed and wrote it in a worktree apart (`/home/dxb/dxb-warm-bench`, from `4149281b`); the lead mended three faults of its first run and ran it. Nothing of it is in the tree: `trial.patch` beside this file holds it whole.

**Where the 29 seconds of a fresh instance go:** some 2.6 are the database's own work, some 17 two waits for Docker's first health question, which comes after ten seconds. The start's own `--ignore-health-check` changes nothing (28.6 against 29.0, three runs each).

**The road:** one instance is made by the real start and stopped cleanly; its data is kept in a volume. Each make after it copies that data, gives the copy a cluster identifier of its own, and starts the same five containers, asked for their health every quarter second. The bench's records, guards and removal stay its own, and the chain and the logins still run for real on every file.

**Measured** (`race.txt`): making the instance 29.0 seconds the old way, 2.8 to 4.0 the new; four suites, 143 cases, green both ways; the whole file 47, 38, 35 and 50 seconds against 21, 12, 10 and 25.
**Nothing reaches the next:** a table with a row, a role, a server setting, a database's setting, a role's setting and a row in a platform table were planted in one copy, seen there, and absent in the next. Five instances, five identifiers. The chain's rows and its snapshot: no line differs.
**What differs between a copy and a fresh one** beyond what differs between two fresh ones: the mode of the data folder (0700 in the place of 0750; it can be set), and the transaction number by which `os.books.signed_in` was filled when its file ran. Everything else that differs (salted passwords, the services' own timestamps) differs between two fresh instances too. The trial's last three checks stand red because they compare those values letter for letter; they are to be said by kind before it is taken in.

**What it would save, by today's runs (reckoned, not run):** the round after a piece 29 minutes, of which 13 make instances: to some 17. The nightly whole run 70 minutes, 61 instances, 29 minutes: to some 45, less what must stay.
**What must stay the old way:** `bench/`, `bench-command/`, `upgrade/`: they prove the making itself. And the nightly run as a whole, which then also proves by daylight's copies that nothing was hidden — so the saving would be taken in the rounds by day alone.

**If it is taken in:** the whole day's tests rest on it, so it is a piece of its own: its checks finished, one audit by another maker, its lock. The way his own account is bound (`supabase status` over copied containers) is not yet tried.
