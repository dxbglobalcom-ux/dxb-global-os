# Independent review

The three readers examined d46ff47f independently. The lead used `fable-audit.sh` with Fable 5.2 high and Opus 5.5 xhigh, and `refuter.sh --effort high --ephemeral` with GPT-6.2 Sol. All exited 0. No reviewer identified a blocking A finding. This is a review of a workstation tool, not acceptance by the CEO.

The two boxed readers could read the source but could not read the additional test directory under /tmp or run commands. Sol could read the supplied logs but could not create a temporary fixture. Their findings therefore need a separate execution check by the lead. The three reports and logs are retained on the workstation. No blind questions were in their evidence folder.

| Reader | Findings for this pass |
|---|---|
| Sol | Include the build plan, suffixed specifications and nested sources. Carry original follow-up words. Warn when context is missing. Recognise the actual timeout message. Distinguish trial and repeat timings, show per-case decisions and client traces. |
| Opus | Cover non-Latin exclusions, test the supplemental search settings and cap, improve the context test, and make failure time explicit. Check a successful CLI call. |
| Fable | Signal skipped queries, handle rejected supplemental wording, bound the two sides together, explain the limits of coverage, compare both formulations on consequential non-English tasks and account for every diagnostic miss. |

The prior literal normalizer loses some accented characters. A literal match can miss a synonym. The new reader does not replace the original normalizer. A successful lookup is not evidence that the suggested item is deployed. Neither a check on an incoming prompt nor a warning ensures that a later recommendation was checked.
