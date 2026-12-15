#!/usr/bin/env python3
"""Saves a reading hand's final message, whole, from its transcript: save-report.py <transcript> <out.md>"""
import json, sys
last = ""
for line in open(sys.argv[1]):
    try: d = json.loads(line)
    except ValueError: continue
    m = d.get("message") or {}
    if m.get("role") != "assistant": continue
    t = "\n".join(b.get("text", "") for b in m.get("content", []) if isinstance(b, dict) and b.get("type") == "text")
    if len(t) > 2000: last = t
open(sys.argv[2], "w").write(last.rstrip() + "\n"); print(len(last), last[:80])
