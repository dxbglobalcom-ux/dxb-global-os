"""Local agency rehearsal bench. Rules and record shapes: Contract.md."""

import hashlib
import json
import re
from collections import defaultdict
from copy import deepcopy
from datetime import date
from typing import NamedTuple


# Input shapes: each checker takes (value, path) and raises on malformed input.

def require(condition, problem):
    if not condition:
        raise ValueError(f"malformed: {problem}")


def text(value, path):
    require(isinstance(value, str) and value.strip(), f"{path} must be non-blank text")
    require(not re.search("[\ud800-\udfff]", value), f"{path} must be valid Unicode")


def iso_date(value, path):
    text(value, path)
    try:
        canonical = date.fromisoformat(value).isoformat()
    except ValueError:
        canonical = None
    require(value == canonical, f"{path} must be a YYYY-MM-DD date")


def integer(value, path):
    require(type(value) is int, f"{path} must be an integer")


def positive_integer(value, path):
    require(type(value) is int and value > 0, f"{path} must be a positive integer")


def boolean(value, path):
    require(isinstance(value, bool), f"{path} must be true or false")


def one_of(*options):
    def check(value, path):
        require(value in options, f"{path} must be one of {', '.join(options)}")
    return check


def optional(check_present):
    def check(value, path):
        if value is not None:
            check_present(value, path)
    return check


def list_of(check_item, allow_empty=True):
    def check(value, path):
        require(isinstance(value, list), f"{path} must be a list")
        require(value or allow_empty, f"{path} must not be empty")
        for index, item in enumerate(value):
            check_item(item, f"{path}[{index}]")
    return check


def pair_of(check_item):
    def check(value, path):
        list_of(check_item)(value, path)
        require(len(value) == 2, f"{path} must have exactly two items")
    return check


def record(extras=(), /, **fields):
    """An object with every named field, any of the extra ones and nothing else."""
    extras = dict(extras)
    checks = fields | extras

    def check(value, path):
        require(isinstance(value, dict), f"{path} must be an object")
        require(fields.keys() <= value.keys() <= checks.keys(),
                f"{path} requires {', '.join(fields)}; optional: {', '.join(extras) or 'none'}")
        for key, item in value.items():
            checks[key](item, f"{path}.{key}")
    return check


def scope_markers(value, path):
    require(isinstance(value, dict), f"{path} must be an object")
    for scope, marker in value.items():
        text(scope, f"{path} key")
        optional(text)(marker, f"{path}.{scope}")


def text_or_texts(value, path):
    check = list_of(text, allow_empty=False) if isinstance(value, list) else text
    check(value, path)


def require_unique(keys, path):
    require(len(keys) == len(set(keys)), f"{path} must not repeat")


EVIDENCE = record(
    job=record(
        dict(on_screen=list_of(
            record(field=text, scope=text, source_id=text, quote=text), allow_empty=False)),
        client_id=text, job_id=text, as_of=iso_date, scopes=scope_markers,
        required=list_of(record(field=text, scope=text), allow_empty=False)),
    sources=list_of(record(
        source_id=text, client_id=text, kind=one_of("page", "note", "review"),
        captured_on=iso_date, text=text)),
    facts=list_of(record(
        fact_id=text, kind=one_of("fact", "promise", "promotion", "review"),
        field=text, scope=text, value=text_or_texts, source_id=text, quote=text,
        limits=list_of(text), valid_from=optional(iso_date), valid_to=optional(iso_date),
        support=optional(record(source_id=text, quote=text)))),
    corrections=list_of(record(
        source_id=text, supersedes=text, field=text, scope=text, quote=text)),
    excluded_claims=list_of(record(claim=text, reason=text)),
)

READING = record(
    client_id=text, job_id=text, evidence_id=text,
    confirmed=list_of(record(field=text, scope=text, value=text_or_texts)),
)

CUE = record(text=text, fact_id=text)
CHOICE = record(
    client_id=text, job_id=text, evidence_id=text, on=iso_date, buyer=text, purpose=text,
    claims=list_of(text, allow_empty=False), proof_moment=CUE, next_action=CUE,
    delivery=record(
        dict(format=text, seconds=positive_integer, language=text, captions=boolean),
        due=iso_date),
)

EDITORIAL_CHECK = record(
    client_id=text, job_id=text, handoff_id=text, discrepancies=list_of(text))

COMMENT_FIELDS = dict(
    client_id=text, job_id=text, comment_id=text, cut_id=text, cut_sha256=text,
    author=text, text=text, start_frame=optional(integer), end_frame=optional(integer),
)
COMMENT = record(**COMMENT_FIELDS)
COUNTED_COMMENT = record(**COMMENT_FIELDS, batch_id=text, handoff_id=text)


def comments_by_id(value, path):
    require(isinstance(value, dict), f"{path} must be an object")
    for key, comment in value.items():
        COUNTED_COMMENT(comment, f"{path}[{key!r}]")
        require(comment["comment_id"] == key, f"{path}[{key!r}] holds another comment_id")


REVIEW = record(
    client_id=text, job_id=text, handoff_id=text, current_cut_id=text,
    cuts=list_of(record(
        cut_id=text, sha256=text, frame_count=positive_integer, fps=pair_of(positive_integer))),
    seen=comments_by_id,
    revisions=list_of(pair_of(text)),
)

BATCH = record(
    client_id=text, job_id=text, handoff_id=text, batch_id=text, comments=list_of(COMMENT))

CORRECTION = record(
    client_id=text, job_id=text, handoff_id=text, from_cut_id=text, to_cut_id=text,
    items=list_of(
        record(comment_id=text, before=pair_of(integer), after=pair_of(integer)),
        allow_empty=False),
)


def validate_evidence(evidence):
    EVIDENCE(evidence, "evidence")
    job = evidence["job"]
    require_unique([topic(pair) for pair in job["required"]], "required field and scope")
    require_unique([source["source_id"] for source in evidence["sources"]], "source_id")
    require_unique([fact["fact_id"] for fact in evidence["facts"]], "fact_id")
    for pair in job["required"]:
        require(pair["scope"] in job["scopes"], f"required scope {pair['scope']} is not in scopes")
    for fact in evidence["facts"]:
        start, end = fact["valid_from"], fact["valid_to"]
        require(start is None or end is None or start <= end,
                f"fact {fact['fact_id']} ends before it starts")
    validate_on_screen(job, evidence["sources"])


def validate_on_screen(job, sources):
    """Each instruction must quote the client's own note about a different required pair."""
    instructions = job.get("on_screen", [])
    require_unique([topic(item) for item in instructions], "job.on_screen field and scope")
    required = {topic(pair) for pair in job["required"]}
    notes = {source["source_id"]: source["text"] for source in sources
             if source["kind"] == "note" and source["client_id"] == job["client_id"]
             and source["captured_on"] <= job["as_of"]}
    for index, item in enumerate(instructions):
        path = f"job.on_screen[{index}]"
        require(topic(item) in required, f"{path} is not about a required field and scope")
        require(item["source_id"] in notes, f"{path} does not cite a current note of this client")
        require(contains(notes[item["source_id"]], item["quote"]), f"{path} quote is not in its note")


def validate_choice(choice):
    CHOICE(choice, "choice")
    require_unique(choice["claims"], "choice.claims")
    require(choice["delivery"]["due"] >= choice["on"], "choice.delivery.due is before choice.on")


def validate_review(review):
    REVIEW(review, "review")
    require_unique([cut["cut_id"] for cut in review["cuts"]], "cut_id")
    cuts = cuts_by_id(review)
    require(review["current_cut_id"] in cuts, "review.current_cut_id is not in cuts")
    for comment in review["seen"].values():
        cut = cuts.get(comment["cut_id"])
        require(cut is not None and not names_other_handoff(comment, review)
                and comment["cut_sha256"] == cut["sha256"] and fits_cut(comment, cut),
                f"review.seen comment {comment['comment_id']} does not fit this handoff and its cut")
    revisions = [tuple(revision) for revision in review["revisions"]]
    require_unique(revisions, "review.revisions")
    counted = {(comment["cut_id"], comment["batch_id"]) for comment in review["seen"].values()}
    require(set(revisions) == counted, "review.revisions must match the rounds in review.seen")


def validate_correction(correction):
    CORRECTION(correction, "correction")
    require_unique([item["comment_id"] for item in correction["items"]], "correction.items")


# Shared readings of a record.

def fingerprint(value):
    canonical = json.dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
    return "sha256:" + hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def topic(item):
    return item["field"], item["scope"]


def values_of(fact):
    value = fact["value"]
    return frozenset(value if isinstance(value, list) else [value])


# Positions inside a word, or on either side of the separator inside a decimal number.
SPLIT = r"(?<=[^\W_])(?=[^\W_])|(?<=\d)(?=[.,]\d)|(?<=\d[.,])(?=\d)"
EDGE = f"(?!{SPLIT})"


def contains(passage, phrase):
    """Find phrase verbatim, with neither end splitting a word or decimal number."""
    return re.search(EDGE + re.escape(phrase) + EDGE, passage) is not None


def shows_scope(quote, marker):
    return marker is None or contains(quote, marker)


# Stage 1: source check.

class Case(NamedTuple):
    job: dict
    sources: dict     # source_id -> source
    superseded: set   # (source_id, field, scope)


def is_grounded(correction, job, sources):
    newer = sources.get(correction["source_id"])
    older = sources.get(correction["supersedes"])
    scope, quote = correction["scope"], correction["quote"]
    return (
        newer is not None and older is not None
        and newer["client_id"] == older["client_id"] == job["client_id"]
        and older["captured_on"] <= newer["captured_on"] <= job["as_of"]
        and scope in job["scopes"]
        and contains(newer["text"], quote)
        and shows_scope(quote, job["scopes"][scope])
    )


def is_cyclic(correction, corrections):
    """Whether the superseded source leads back to the correcting one, or is the same."""
    related = [other for other in corrections if topic(other) == topic(correction)]
    pending, visited = [correction["supersedes"]], set()
    while pending:
        source_id = pending.pop()
        if source_id == correction["source_id"]:
            return True
        if source_id not in visited:
            visited.add(source_id)
            pending += [other["supersedes"] for other in related
                        if other["source_id"] == source_id]
    return False


def resolve_corrections(corrections, job, sources):
    """Return the superseded (source_id, field, scope) keys and the ignored indexes."""
    grounded = [item for item in corrections if is_grounded(item, job, sources)]
    superseded, ignored = set(), []
    for index, correction in enumerate(corrections):
        if correction in grounded and not is_cyclic(correction, grounded):
            superseded.add((correction["supersedes"], *topic(correction)))
        else:
            ignored.append(index)
    return superseded, ignored


def citation_rejection(citation, fact, case):
    """Why a source_id and quote fail to evidence the fact's scope and values, or None."""
    job, quote = case.job, citation["quote"]
    source = case.sources.get(citation["source_id"])
    if source is None:
        return "unknown_source"
    if source["client_id"] != job["client_id"]:
        return "foreign_client"
    if fact["scope"] not in job["scopes"]:
        return "foreign_scope"
    if source["captured_on"] > job["as_of"]:
        return "future_source"
    if (source["source_id"], *topic(fact)) in case.superseded:
        return "superseded"
    if not contains(source["text"], quote):
        return "quote_not_found"
    if not shows_scope(quote, job["scopes"][fact["scope"]]):
        return "scope_unproven"
    if not all(contains(quote, value) for value in values_of(fact)):
        return "value_not_in_quote"
    return None


def has_independent_support(fact, case):
    support = fact["support"]
    return (support is not None
            and support["source_id"] != fact["source_id"]
            and citation_rejection(support, fact, case) is None)


def fact_rejection(fact, case):
    """The first reason to reject a fact on its own, before comparing it with others."""
    reason = citation_rejection(fact, fact, case)
    if reason is not None:
        return reason
    source, kind, today = case.sources[fact["source_id"]], fact["kind"], case.job["as_of"]
    if not all(contains(source["text"], limit) for limit in fact["limits"]):
        return "limit_not_found"
    supported = has_independent_support(fact, case)
    if kind == "promise" and not supported:
        return "unsupported_promise"
    if fact["support"] is not None and not supported:
        return "invalid_support"
    if kind == "promotion" and fact["valid_to"] is None:
        return "undated_promotion"
    if kind == "review" and source["kind"] != "review":
        return "unsupported_review"
    if fact["valid_from"] is not None and fact["valid_from"] > today:
        return "not_yet_valid"
    if fact["valid_to"] is not None and fact["valid_to"] < today:
        return "expired"
    return None


def conflicting_topics(facts):
    values_by_topic = defaultdict(set)
    for fact in facts:
        values_by_topic[topic(fact)].add(values_of(fact))
    return {key for key, values in values_by_topic.items() if len(values) > 1}


def check_sources(evidence: dict) -> dict:
    validate_evidence(evidence)
    job, facts = evidence["job"], evidence["facts"]
    sources = {source["source_id"]: source for source in evidence["sources"]}
    superseded, ignored = resolve_corrections(evidence["corrections"], job, sources)
    case = Case(job, sources, superseded)

    reasons = {fact["fact_id"]: fact_rejection(fact, case) for fact in facts}
    usable = [fact for fact in facts if reasons[fact["fact_id"]] is None]
    conflicts = conflicting_topics(usable)
    accepted = [fact for fact in usable if topic(fact) not in conflicts]
    reasons.update({fact["fact_id"]: "conflict" for fact in usable if topic(fact) in conflicts})

    proven = {topic(fact) for fact in accepted}
    missing = [pair for pair in job["required"] if topic(pair) not in proven]
    return deepcopy({
        "status": "blocked" if missing else "ready",
        "client_id": job["client_id"],
        "job_id": job["job_id"],
        "as_of": job["as_of"],
        "evidence_id": fingerprint(evidence),
        "accepted": accepted,
        "rejected": [{"fact_id": fact_id, "reason": reason}
                     for fact_id, reason in reasons.items() if reason is not None],
        "missing": missing,
        "bad_corrections": ignored,
        "excluded_claims": evidence["excluded_claims"],
    })


def statements(items):
    return {(*topic(item), values_of(item)) for item in items}


def codes(**failures):
    return {code for code, failed in failures.items() if failed}


def names_other_job(reference, target):
    return any(reference[key] != target[key] for key in ("client_id", "job_id"))


def reference_errors(reference, checked):
    """Whether a reading or choice was made for this client, job and exact evidence."""
    return codes(
        identity_mismatch=names_other_job(reference, checked),
        stale_evidence=reference["evidence_id"] != checked["evidence_id"],
    )


def reading_errors(reading, checked):
    return reference_errors(reading, checked) | codes(
        not_ready=checked["status"] != "ready",
        meaning_mismatch=statements(reading["confirmed"]) != statements(checked["accepted"]),
    )


def compare_reading(evidence: dict, reading: dict) -> dict:
    """Check that an independent reader confirmed exactly the accepted facts."""
    checked = check_sources(evidence)
    READING(reading, "reading")
    errors = sorted(reading_errors(reading, checked))
    return {"status": "blocked" if errors else "ready", "errors": errors}


# Stage 2: handoff to the studio.

def rejection(errors):
    return {"status": "rejected", "errors": sorted(errors)}


def choice_errors(choice, checked, carried):
    accepted_ids = {fact["fact_id"] for fact in checked["accepted"]}
    chosen_ids = set(choice["claims"])
    cited_ids = {choice["proof_moment"]["fact_id"], choice["next_action"]["fact_id"]}
    due = choice["delivery"]["due"]
    return reference_errors(choice, checked) | codes(
        stale_evidence=choice["on"] != checked["as_of"],
        unsupported_claim=not cited_ids <= chosen_ids <= accepted_ids,
        expires_before_delivery=any(
            fact["valid_to"] is not None and fact["valid_to"] < due for fact in carried),
    )


def build_handoff(evidence: dict, choice: dict, reading: dict) -> dict:
    checked = check_sources(evidence)
    READING(reading, "reading")
    validate_choice(choice)

    accepted = {fact["fact_id"]: fact for fact in checked["accepted"]}
    required = {topic(pair) for pair in evidence["job"]["required"]}
    claims = [accepted[fact_id] for fact_id in choice["claims"] if fact_id in accepted]
    must_respect = [fact for fact in checked["accepted"]
                    if topic(fact) in required and fact not in claims]

    errors = reading_errors(reading, checked) | choice_errors(choice, checked, claims + must_respect)
    if errors:
        return rejection(errors)

    job = evidence["job"]
    on_screen = {"on_screen": job["on_screen"]} if "on_screen" in job else {}
    handoff = {
        "status": "ready",
        **{key: checked[key] for key in ("client_id", "job_id", "as_of", "evidence_id")},
        "claims": claims,
        "must_respect": must_respect,
        "direction": {key: choice[key]
                      for key in ("buyer", "purpose", "proof_moment", "next_action")},
        "delivery": choice["delivery"] | on_screen,
    }
    return deepcopy(handoff | {"handoff_id": fingerprint(handoff)})


def studio_packet(evidence: dict, choice: dict, reading: dict, check: dict) -> dict:
    """Release the candidate handoff only if an editorial check of that exact one is clean."""
    candidate = build_handoff(evidence, choice, reading)
    EDITORIAL_CHECK(check, "check")
    if candidate["status"] == "rejected":
        return candidate
    errors = codes(
        identity_mismatch=names_other_job(check, candidate),
        stale_handoff=check["handoff_id"] != candidate["handoff_id"],
        editorial_conflict=bool(check["discrepancies"]),
    )
    return rejection(errors) if errors else candidate | {"stage": "editorially_checked"}


# Stage 3: review of cuts. Frame spans are [first, last], both included.

def cuts_by_id(review):
    return {cut["cut_id"]: cut for cut in review["cuts"]}


def names_other_handoff(reference, review):
    return names_other_job(reference, review) or reference["handoff_id"] != review["handoff_id"]


def in_bounds(span, cut):
    first, last = span
    return 0 <= first <= last < cut["frame_count"]


def span_of(comment):
    """The frames a comment is about, or None for a general note."""
    start, end = comment["start_frame"], comment["end_frame"]
    if start is None:
        return None
    return [start, start if end is None else end]


def fits_cut(comment, cut):
    span = span_of(comment)
    return comment["end_frame"] is None if span is None else in_bounds(span, cut)


def kind_of(comment):
    if comment["start_frame"] is None:
        return "general"
    return "frame" if comment["end_frame"] is None else "range"


def comment_rejection(comment, review, cuts):
    """The first reason to set a comment aside, or None."""
    cut = cuts.get(comment["cut_id"])
    earlier = review["seen"].get(comment["comment_id"])
    if names_other_job(comment, review):
        return "identity_mismatch"
    if cut is None:
        return "unknown_cut"
    if earlier is not None:
        same_content = all(earlier[key] == value for key, value in comment.items())
        return "duplicate" if same_content else "changed_content"
    if cut["cut_id"] != review["current_cut_id"] or comment["cut_sha256"] != cut["sha256"]:
        return "stale_cut"
    if not fits_cut(comment, cut):
        return "out_of_bounds"
    return None


def route_comments(review: dict, batch: dict) -> dict:
    validate_review(review)
    BATCH(batch, "batch")
    foreign_batch = names_other_handoff(batch, review)
    review = deepcopy(review)
    cuts = cuts_by_id(review)
    current_cut = cuts[review["current_cut_id"]]
    revision = [current_cut["cut_id"], batch["batch_id"]]

    rows, set_aside = [], []
    for comment in batch["comments"]:
        reason = "identity_mismatch" if foreign_batch else comment_rejection(comment, review, cuts)
        if reason is not None:
            set_aside.append({"comment_id": comment["comment_id"], "reason": reason})
            continue
        counted = comment | {"batch_id": batch["batch_id"], "handoff_id": review["handoff_id"]}
        review["seen"][comment["comment_id"]] = counted
        rows.append(counted | {
            "fps": current_cut["fps"],
            "kind": kind_of(comment),
        })
    if rows and revision not in review["revisions"]:
        review["revisions"].append(revision)
    return deepcopy({
        "rows": rows,
        "set_aside": set_aside,
        "revision_count": len(review["revisions"]),
        "review": review,
    })


def item_errors(item, comment, source, target):
    """Check one corrected note, skipping what needs an unknown (None) comment or cut."""
    before_outside = source is not None and not in_bounds(item["before"], source)
    after_outside = target is not None and not in_bounds(item["after"], target)
    errors = codes(unknown_comment=comment is None, out_of_bounds=before_outside or after_outside)
    if comment is None:
        return errors
    first, last = item["before"]
    span = span_of(comment)
    covered = span is None or first <= span[0] and span[1] <= last
    return errors | codes(
        wrong_cut=source is not None and comment["cut_id"] != source["cut_id"],
        range_misses_comment=not covered and not before_outside,
    )


def correction_errors(correction, review, source, target):
    errors = codes(
        identity_mismatch=names_other_handoff(correction, review),
        unknown_cut=source is None or target is None,
        stale_cut=source is not None and source["cut_id"] != review["current_cut_id"],
    )
    if source is not None and target is not None:
        errors |= codes(
            not_newer=review["cuts"].index(target) <= review["cuts"].index(source),
            unchanged_cut=target["sha256"] == source["sha256"],
        )
    for item in correction["items"]:
        errors |= item_errors(item, review["seen"].get(item["comment_id"]), source, target)
    return errors


def frames_to_check(cut, span):
    return {"cut_id": cut["cut_id"], "sha256": cut["sha256"], "frames": list(span)}


def bind_correction(review: dict, correction: dict) -> dict:
    """Pair the frames of each corrected note in the current cut with those in a newer one."""
    validate_review(review)
    validate_correction(correction)
    cuts = cuts_by_id(review)
    source, target = cuts.get(correction["from_cut_id"]), cuts.get(correction["to_cut_id"])
    errors = correction_errors(correction, review, source, target)
    if errors:
        return rejection(errors)
    return {
        "status": "bound",
        **{key: review[key] for key in ("client_id", "job_id", "handoff_id")},
        "checks": [
            {"comment_id": item["comment_id"],
             "before": frames_to_check(source, item["before"]),
             "after": frames_to_check(target, item["after"])}
            for item in correction["items"]
        ],
    }
