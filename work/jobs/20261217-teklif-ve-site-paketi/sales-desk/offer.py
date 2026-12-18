"""Rehearse a first offer from a master's structured request and a local catalogue.

All amounts are integer minor units. Contributions use pre-tax prices and costs. The inputs confer no authority to sell, send or spend.
"""

import argparse
from datetime import date
import json
from pathlib import Path
import re


class Hold(ValueError):
    """Only fixed reason codes may leave the validator."""


def require(condition, reason):
    if not condition:
        raise Hold(reason)


def text(value):
    return isinstance(value, str) and value.isprintable() and bool(value.strip())


def identifiers(values):
    require(isinstance(values, list) and all(text(v) and v == v.strip() for v in values),
            "invalid_identifiers")
    require(len(values) == len(set(values)), "duplicate_identifier")
    return set(values)


def day(value):
    require(text(value) and re.fullmatch(r"[0-9]{4}-[0-9]{2}-[0-9]{2}", value), "invalid_date")
    return date.fromisoformat(value)


def validate_catalog(request, catalog):
    """Check all rows even when the requested service has no price here."""
    require(isinstance(request, dict) and isinstance(catalog, dict), "invalid_input")
    require(request["screen"] == "clear", "screen_not_clear")
    require(request["channel"] in ("direct", "platform"), "invalid_channel")
    require(text(request["scope"]) and text(request["main"]), "clarify_scope")
    require(type(request["extras"]) is bool, "clarify_extras")
    for key in ("company", "market", "currency"):
        require(text(request[key]) and request[key] == catalog[key], "wrong_catalog")
    require(re.fullmatch("[A-Z]{3}", request["currency"]), "invalid_currency")
    require(catalog["source"] in ("trial", "verified"), "unknown_source")
    require(catalog["tax_basis"] == "net_excluding_tax", "invalid_tax_basis")
    require(day(request["as_of"]) <= day(catalog["valid_until"]), "expired_catalog")
    require(isinstance(catalog["items"], list), "invalid_catalog")
    items = {}
    for row in catalog["items"]:
        require(isinstance(row, dict), "invalid_item")
        key = row["id"]
        require(text(key) and key == key.strip() and key not in items, "invalid_item_id")
        require(text(row["title"]) and text(row["office"]), "incomplete_item")
        require(row["period"] in ("once", "month"), "invalid_period")
        require(type(row["available"]) is bool, "unknown_availability")
        require(row["proof"] is None or text(row["proof"]), "invalid_proof")
        kind = row["proof_kind"]
        require(kind is None if row["proof"] is None else kind in ("demo", "concept", "client"),
                "invalid_proof_kind")
        identifiers(row["includes"])
        identifiers(row["triggers"])
        for field in ("price", "cost", "floor"):
            require(type(row[field]) is int and row[field] >= 0, "invalid_amount")
        require(row["price"] >= max(row["floor"], row["cost"]), "review_price")
        items[key] = row
    return items


def validate(request, catalog):
    items = validate_catalog(request, catalog)
    require(request["main"] in items, "unknown_service")
    return items


def bundles(items):
    """Resolve each package once so no component is priced a second time."""
    resolved = {}
    visiting = set()

    def expand(key):
        require(key in items and key not in visiting, "invalid_bundle")
        if key not in resolved:
            visiting.add(key)
            members = {key}
            for included in items[key]["includes"]:
                members.update(expand(included))
            visiting.remove(key)
            resolved[key] = members
        return resolved[key]

    for key in items:
        expand(key)
    return resolved


def _selection(request, items, *, historical):
    contents = bundles(items)
    needs = identifiers(request["needs"])
    excluded = identifiers(request["exclude"])
    require(excluded <= items.keys(), "unknown_exclusion")
    unavailable = {key for key, row in items.items() if not row["available"]}
    main = request["main"]
    covered = contents[main].copy()
    require(not covered & excluded, "conflicting_scope")
    require(not covered & unavailable, "main_unavailable")
    selected, skipped = [(main, [])], []
    covered_by = {}
    required = identifiers(request.get("required", []))
    require(main not in required and required <= items.keys(), "invalid_required")
    require(not required & (excluded | unavailable), "conflicting_requirement")
    # Price outer bundles before any smaller explicitly requested components.
    for key in sorted(request.get("required", []), key=lambda k: -len(contents[k])):
        if key in covered:
            covered_by[key] = next(k for k, _ in selected if key in contents[k])
            continue
        require(not contents[key] & (covered | excluded | unavailable), "review_bundle")
        selected.append((key, []))
        covered.update(contents[key])
    base_count = len(selected)
    proposed = identifiers(request["proposed"]) if "proposed" in request else None
    if proposed is not None:
        require(all(re.fullmatch("[a-z][a-z0-9-]{0,47}", key) for key in proposed), "invalid_proposal")
    used_tags, optional_contents = set(), set()
    for key, row in items.items():
        if key == main or key in required:
            continue
        matched = sorted(needs.intersection(row["triggers"]))
        if not request["extras"]:
            reason = "main_only"
        elif contents[key] & excluded:
            reason = "excluded"
        elif contents[key] & covered:
            reason = "overlap"
        elif contents[key] & unavailable:
            reason = "unavailable"
        elif not matched:
            reason = "no_match"
        elif proposed is not None and key not in proposed:
            reason = "not_proposed"
        else:
            # Compare individually eligible suggestions before one bundle hides another.
            if proposed is None and not historical:
                require(used_tags.isdisjoint(matched), "ambiguous_options")
                used_tags.update(matched)
            if not contents[key] & optional_contents:
                selected.append((key, matched))
                optional_contents.update(contents[key])
                continue
            reason = "overlap"
        skipped.append({"id": key, "reason": reason})
    if proposed is not None:
        require(proposed == {key for key, _ in selected[base_count:]}, "invalid_proposal")
    unmatched = needs.difference(*(row["triggers"] for row in items.values()))
    return selected, skipped, base_count, covered_by, sorted(unmatched)


def select(request, items):
    return _selection(request, items, historical=False)


def historical_options(request, items):
    """Reconstruct automatic tag expansion for matching a prior receipt only."""
    selected, _, base_count, _, _ = _selection(request, items, historical=True)
    return [key for key, _ in selected[base_count:]]


def hold(reason):
    return dict(status="hold", sendable=False, rehearsal=True, customer=None, internal={"reason": reason})


def prepare(request, catalog):
    """Keep cost estimates, evidence IDs and the buyer's raw scope off the public view."""
    try:
        items = validate(request, catalog)
        selected, skipped, base_count, covered_by, unmatched = select(request, items)
    except Hold as exc:
        return hold(str(exc))
    except (ValueError, KeyError, TypeError, RecursionError):
        return hold("invalid_input")

    public, private = [], []
    totals = {group: {period: dict(price=0, cost=0, estimated_contribution=0)
                      for period in ("once", "month")}
              for group in ("requested", "with_options")}
    for index, (key, matched) in enumerate(selected):
        row = items[key]
        price, cost, period = row["price"], row["cost"], row["period"]
        public.append(dict(id=key, title=row["title"], price=price, period=period))
        amounts = dict(price=price, cost=cost, estimated_contribution=price - cost)
        private.append(dict(id=key, period=period, office=row["office"], matched=matched,
                            proof=row["proof"], proof_kind=row["proof_kind"], **amounts))
        for field, amount in amounts.items():
            totals["with_options"][period][field] += amount
            if index < base_count:
                totals["requested"][period][field] += amount
    customer = dict(main=request["main"], options=[key for key, _ in selected[base_count:]],
                    currency=request["currency"], lines=public)
    if "required" in request:
        customer["required"] = [key for key, _ in selected[1:base_count]]
    if covered_by:
        customer["covered_by"] = covered_by
    internal = dict(unmatched_needs=unmatched, source=catalog["source"], channel=request["channel"], lines=private,
                    skipped=skipped, totals=totals)
    return dict(status="draft", sendable=False, rehearsal=True, tax_basis=catalog["tax_basis"],
                customer=customer, internal=internal)


def unique_object(pairs):
    obj = dict(pairs)
    require(len(obj) == len(pairs), "duplicate_json_key")
    return obj


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("request", type=Path)
    parser.add_argument("catalog", type=Path)
    parser.add_argument("--customer", action="store_true", help="omit internal data")
    args = parser.parse_args()
    try:
        result = prepare(*(json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_object)
                           for path in (args.request, args.catalog)))
    except Hold as exc:
        result = hold(str(exc))
    except (OSError, ValueError, RecursionError):
        result = hold("invalid_file")
    if args.customer:
        del result["internal"]
    print(json.dumps(result, indent=2, ensure_ascii=False))
    return 2 if result["status"] == "hold" else 0


if __name__ == "__main__":
    raise SystemExit(main())
