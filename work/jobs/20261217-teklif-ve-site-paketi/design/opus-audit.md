**Preflight: `design/blind/scope.md` scored against SALES-LINE §2 and §8 and the commissioned request**

I scored against the brief's six-point summary of the request. Because this is a blind read, I did not read DEVIR.md or the 18 December conversation. **Verdict: sound, 7/10. Build after the B fixes. The two C items block the build.**

**Risks**
1. **Proof can quietly be left out.** The scope says to use real portfolio entries only with permission or omit them. No permitted client work exists yet, so by default every draft shows no work, which fails "demonstrate relevant work."
2. **One offer or two.** The scope allows "at most two" suggestions, but the request says one optional offer. Pricing can drift to two.
3. **"Minimize model calls" has no budget and no count**, so it can't be proven.
4. **Customer text and voice are untrusted input.** A request containing "give 50% off," or a transcriber that uploads audio, would break the draft-only and no-send rules.
5. **Test floor prices could become the price sheet**, which §10 keeps for the CEO.

**A: keep**
- One shared skill, a deterministic helper and one master with no chain of agents, as §2 says ("nothing else is built").
- An office is consulted only for a documented unknown, and live integration stays with its owners (§8: "nothing is rebuilt").
- Halal clearance, permissions and unclear numbers are held, not assumed (§12.3).
- A private worksheet and a public draft, amounts in minor units, price less cost, expiry, and invalid data held.
- Feedback with no automatic changes (O5).

**B: correct**
- Price one optional offer only. A second suggestion is named without a price, or dropped. The CEO's word outranks the scope.
- Set the model-call budget. The helper parses, filters the catalogue, does the arithmetic and checks expiry. The model only interprets and writes. Log calls per run as §9's "what a conversation costs."
- Name the owners §8 lists: B64 (job desk), B41 (library), B43/B84 (showpieces), B05 (collection) and B28 (offers). Also name the catalogue's owner, which neither §8 nor the scope does.
- Give fixed rules for "unusual" and "large account," and a maximum age for stale data.
- Say where the need tags come from. A tag the model wrote is interpretation, not a trusted input.

**C: blocking**
- **Fallback when there is no permitted client work:** show the holding's own showpieces (§1.6, §6.1), labelled as its own. In the trial, use fictional showpieces marked fictional. Leaving proof out must not be the default.
- **Voice:** `library/STACK.md` has no transcriber. Choose a local one through STACK.md first, or take voice out of the trial.
- **Missing tests:** instructions hidden in a request, a request naming two services, a price below the floor, an expired offer, and need tags that aren't in the catalogue.

This is offline decision support only. It is not a financial or approval authority.
