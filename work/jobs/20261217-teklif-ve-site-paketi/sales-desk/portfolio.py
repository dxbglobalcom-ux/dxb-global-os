"""Review public capabilities across sellers, then calculate for one seller only."""
from pathlib import Path
import json
import sys

# The isolated interpreter excludes even the script directory.
sys.path.insert(0, str(Path(__file__).resolve().parent))
from offer import day, identifiers, prepare, require, text, unique_object


FIELDS = {"id", "seller", "office", "kind", "markets", "tags", "ready"}


def discover(request, rows):
    try:
        require(isinstance(rows, list) and request["screen"] == "clear", "input")
        require(text(request["market"]) and type(request["extras"]) is bool, "input")
        needs = identifiers(request["needs"])
        excluded = identifiers(request["exclude"])
        required = identifiers([request["main"], *request.get("required", [])])
        require(isinstance(request.get("required", []), list), "input")
        result = dict(status="review", candidates=[], skipped=[], held=[])
        seen = set()
        for row in rows:
            require(isinstance(row, dict) and set(row) == FIELDS, "row")
            require(all(text(row[k]) and row[k] == row[k].strip()
                        for k in ("id", "seller", "office", "kind")), "row")
            key = row["id"]
            require(key not in seen and type(row["ready"]) is bool, "row")
            seen.add(key)
            markets = identifiers(row["markets"])
            matches = needs & identifiers(row["tags"])
            if key in excluded or (key not in required and not (request["extras"] and matches)):
                group = "skipped"
            elif not row["ready"] or request["market"] not in markets:
                group = "held"
            else:
                group = "candidates"
            result[group].append(key)
        require(required <= seen and not required & excluded and excluded <= seen, "scope")
        return result
    except (TypeError, ValueError, KeyError):
        return {"status": "hold", "reason": "check_scope_or_directory"}


def worksheet(request, rows, catalog):
    review = discover(request, rows)
    stop = dict(status="hold", internal={"reason":"review_seller_and_terms"}, rehearsal=True, sendable=False, customer=None)
    if review["status"] != "review":
        return stop
    try:
        require(catalog["source"] == "trial", "trial")
        local = {r["id"] for r in rows if r["seller"] == request["company"]}
        eligible = local.intersection(review["candidates"])
        required = {request["main"], *request.get("required", [])}
        require(required <= eligible, "seller")
        # A match elsewhere is a private lead only. Never fetch that seller's prices.
        require(isinstance(catalog["items"], list), "catalog")
        require(all(item["id"] in local for item in catalog["items"]), "seller")
        ready = {r["id"] for r in rows if r["ready"] and request["market"] in r["markets"]}
        selection = {**request, "exclude": []}
        tags = {r["id"]: set(r["tags"]) for r in rows}
        conflicts = []
        items = []
        for item in catalog["items"]:
            key = item["id"]
            if key in request["exclude"]:
                selection["exclude"].append(key)
            triggers = identifiers(item["triggers"])
            if key in eligible - required and triggers != tags[key]:
                conflicts.append(key)
            if key not in eligible or (key not in required and triggers != tags[key]):
                item = {**item, "triggers": []}
            if key not in ready:
                require(type(item["available"]) is bool, "availability")
                item = {**item, "available": False}
            items.append(item)
        result = prepare(selection, {**catalog, "items": items})
        result["internal"]["discovery"] = {
            k: [key for key in review[k] if key in local] for k in ("candidates", "held", "skipped")
        }
        result["internal"]["conflicting_tags"] = conflicts
        priced = {item["id"] for item in items}
        result["internal"]["missing_prices"] = sorted(eligible - priced)
        result["internal"]["other_seller_matches"] = len(set(review["candidates"]) - local)
        return result
    except (TypeError, KeyError, ValueError):
        return stop


def run(args):
    public = args[-1:] == ["--customer"]
    if public:
        args = args[:-1]
    require(len(args) == 3 or (len(args) == 2 and not public), "arguments")
    request, directory, *catalogs = [
        json.loads(Path(path).read_text(encoding="utf-8"), object_pairs_hook=unique_object)
        for path in args]
    require(directory["source"] == "trial", "trial")
    require(day(directory["valid_from"]) <= day(request["as_of"]) <= day(directory["valid_until"]),
            "stale_directory")
    rows = directory["rows"]
    if not catalogs:
        return discover(request, rows)
    result = worksheet(request, rows, catalogs[0])
    if public:
        result.pop("internal", None)
    return result


if __name__ == "__main__":
    try:
        answer = run(sys.argv[1:])
    except (OSError, ValueError, RecursionError, KeyError, TypeError):
        answer = dict(status="hold", reason="check_trial_files_or_dates", sendable=False)
    print(json.dumps(answer, indent=2))
    raise SystemExit(2 if answer["status"] == "hold" else 0)
