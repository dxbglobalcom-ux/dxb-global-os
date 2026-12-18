# Engineering assessment received in the fictional exercise

This is the separate engineering reader’s response to the anonymous note in [Assessment.json](Assessment.json). The buyer, program, terms and amounts are invented. The reviewer saw only that note. Its proposed timing and access questions are suggestions without evidence or authority. H7 did not use them as a promise or ask to connect. See [the final sales decision](Results.md).

**To: H7 master. Technical pre-sale return, private trade marketplace in Ireland (32 yards)**

**Decision: conditionally feasible. Make no date commitment yet.** The marketplace itself is ordinary work. The reliability requirement depends on one unconfirmed fact: whether Yardloom 4.7, as installed, exposes a working, permitted reservation interface. A nightly export cannot stop the online site and a yard counter from selling the same last pack. Without a live reservation in the stock system, "reliable under simultaneous sales" cannot be promised.

**Known constraints (from the handoff)**
- Yardloom 4.7 stays in place on a privately hosted Linux VM. The nightly export holds yard, product code, available packs and pack size.
- The same product code can appear at different yards with different pack sizes. A stock item must be identified by yard + code + pack size.
- Required behaviour:
  - each yard sees and handles only its own portion of an order;
  - one search and one purchase order, with a status per portion;
  - a successful order reserves stock and a declined line releases it;
  - one line can be cancelled after another has shipped.
- Volume: 18,000 active lines and 2,400 orders a month. That is modest, but peak demand is unknown.
- Out of scope: storefront, card payment, mobile app and invoicing. The design is supplied.
- Target: all 32 yards live before 15 March 2027, about 12 weeks from today, with the holiday period inside that window.

**Unconfirmed (these decide the outcome)**
- Whether the reservation interface is installed, licensed, documented and usable by a third party. Also whether it can release stock and is safe to retry.
- Installed modules, permissions and the vendor's terms for outside connections.
- The network route from the buyer's hosting to the private VM, and who owns it.
- Whether a Yardloom test instance exists. Live stock must never be used for testing.
- Peak load, the definition of a critical incident, and which public holidays count.

**Possible approaches**
1. **Live reservation through Yardloom (preferred).** Reserve when the order is placed, release on decline or cancellation, and reconcile nightly against the export. Requests must be safe to repeat, with recovery for interrupted calls. This is the only approach that meets the stated outcome in full.
2. **Yard confirmation as the gate.** The yard's accept step is where stock is confirmed, and the yard reserves manually in Yardloom. This works with the existing system unchanged, but it is not automated reservation and must be sold as such.
3. **Online quota per yard from the nightly export.** Each yard sets aside a buffer for online sales. This lowers the risk of selling the last pack twice but does not remove it. Use it only as an interim measure.

**Tests that decide acceptance**
- A counter sale and an online order hit the last pack at the same moment: exactly one succeeds.
- The connection is cut mid-reservation, then recovers: no reservation is orphaned or duplicated.
- A declined line or a cancelled line releases exactly its own quantity, including after another line has shipped.
- Yard A cannot see or act on Yard B's portion.
- The same code with different pack sizes stays separate.
- Load holds at an agreed peak multiple.
- The system can be rebuilt on the buyer's hosting using only the handed-over source and documents.

**Questions for the buyer (in this order)**
1. Is the reservation interface installed, licensed and documented, and can we get vendor confirmation?
2. Is there a Yardloom test environment, and when can we connect to it?
3. What are the hosting specification, the network access to the VM and the security requirements?
4. What is the expected peak, for example the busiest hour?
5. For the 32 yards: who signs off each yard, what training is needed, and who checks the data?
6. What counts as a critical incident, which holidays are excluded, and is Yardloom itself outside support?

**What the owner needs to estimate, by phase**
1. **Connector spike** against the test instance. This is the go/no-go gate and should be done within the first two weeks of elapsed time.
2. **Core build**: catalogue, order splitting, per-yard access, line status.
3. **Connector and reconciliation.**
4. **Deployment** to the buyer's hosting.
5. **Acceptance testing.**
6. **Rollout to the 32 yards in waves.**
7. **Post-launch support period.**

For each phase, give effort (person-days) and elapsed time separately. Elapsed time is driven by the buyer's access, the vendor's answers, holidays and yard availability, not by build effort. The yard rollout and acceptance testing are mostly elapsed time.

**Handover and independent operation:** feasible with:
- full source and infrastructure scripts;
- runbooks and a connector specification;
- a list of third-party licences.

One risk: the vendor's terms may limit who can maintain the connector.

**Support (12 months, weekdays 09:00–17:00 Dublin time, first response to critical incidents within 4 covered hours):** feasible as a staffing commitment only with:
- a named primary and backup engineer;
- an agreed holiday calendar;
- application and connector fixes only (not Yardloom or hosting faults).

Note that the clock runs in covered hours only. A critical incident at 16:30 on a Friday gets its first response by Monday 12:30. The buyer must accept this explicitly. A first response is not a fix. Ongoing support capacity is a separate line item from build effort.

**Do not promise:** the 15 March date, automated reservation, or any figures until question 1 is answered and the connector spike passes.

**Coverage:** I read the single technical brief in full. I did not open any other file (including the holding's state and board records), did not access any system, did no external research, ran nothing and did not price anything. All figures above come from the brief, apart from the date arithmetic.
