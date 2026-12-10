# The intermittent connect timeout — its cause, measured 2026-12-08 (PLAN §8 item 2, §12's row)

**The cause.** This machine's kernel wall (`/usr/local/share/dxb-company-wall.nft`, `table inet dxb_wall`, chain
`company_front_door`, hook prerouting, priority −150) drops every TCP packet whose **destination port** is 54321,
54322, 54421 or 54422 and that does not arrive on `lo`. It was written to shut four published doors against the
network. But the rule names the port alone — not the direction, not the connection's state. The bench's database is
reached through Docker's port proxy: the test dials `127.0.0.1:54522`, and the proxy dials the container
(`172.18.0.1:<a port the kernel picks> → 172.18.0.2:5432`). The container's answer comes back **in through the
bridge, addressed to that picked port**. When the kernel picks one of the four numbers — they lie inside its range,
32768–60999 — the answer is a packet "to port 54322 not from lo": the wall drops it, the proxy's dial never
completes, the test's connect ends at the driver's 10 s bound. Four ports of 28,232.

**The strike caught** (the bench command's whole run of 2026-12-08 04:27, step 26, `passes` — "the reference pass … a
view of that name", 10,123 ms; the sidecar's `sockets.log`, UTC): from 03:37:34.1 the test's leg
`127.0.0.1:56974 → 127.0.0.1:54522` is ESTABLISHED, 170 bytes sent and acknowledged, **none received**; in the same
samples the proxy's leg `172.18.0.1:54322 → 172.18.0.2:5432` is **SYN-SENT**, and stays so until 03:38:02.9 — 133
samples, 28 seconds. The server never saw the connection. (`the-strike-of-2026-12-08-0437.sockets.txt`.)

**Reproduced at will** (`the-four-ports.py`, a throwaway instance, 04:58): a socket bound to source port P on
`172.18.0.1`, dialled to `172.18.0.2:5432`, three times each, 2 s bound —

    54320 ok        54321 TIMEOUT TIMEOUT TIMEOUT    54322 TIMEOUT TIMEOUT TIMEOUT    54323 ok
    54420 ok        54421 TIMEOUT TIMEOUT TIMEOUT    54422 TIMEOUT TIMEOUT TIMEOUT    54423 ok

(a second and third `ok` read `EADDRNOTAVAIL` where the same pair was still closing — the first try is the answer).
Every port of the range once (`scan-every-port.py`, 0.35 s bound): 28,102 answered; 126 slow ones, evenly spaced, each
answered when asked again; the four above never.

**What it is not** — each excluded by the measurement: the database, its authentication, its load; the test's own
process; the driver; the bench's or the chain's code; the machine's load. Nothing of the foundation is at fault and
nothing of it can avoid it: the port is the kernel's pick inside Docker's proxy.

**The remedy — a root edit of the wall, his to allow (it is the machine's security rule):** the four drops gain
`ct state new`, so that the wall refuses what it was written to refuse — a stranger's new connection **to** those
ports — and no longer an answer that merely returns to a port of that number. (Priority −150 runs after connection
tracking, −200: the state is known there.) Measured after the edit by `the-four-ports.py`: all eight `ok`; and the
wall's own purpose measured again the August way (a throwaway container on another network dialling the LAN address
on a published port — still refused). The other root remedy, weighed and second: `net.ipv4.ip_local_reserved_ports`
for the four numbers — it hides the ports from the kernel's pick and leaves the rule wrong for every other program
on the machine.

**Until then** the working rule of SPEC §9.5 item 4 has its exact signature: a strike is this cause when the sidecar
shows the proxy's leg in SYN-SENT from one of the four source ports. Chance per connection 4 / 28,232.
