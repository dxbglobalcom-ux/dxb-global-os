"""The measurements. Each returns plain numbers for a result file; none of them judges."""
import random
import statistics
import subprocess
import time

from stream_client import speak

RUNAWAY_MS = 500  # an engine still working this long after the caller hung up ran on
FOLLOW_EVERY = 3  # one followed drop after every three watched ones


def spread(values):
    values = sorted(v for v in values if v is not None)
    if not values:
        return {"n": 0, "median": None, "p90": None, "worst": None}
    p90 = values[min(len(values) - 1, int(0.9 * len(values)))]
    return {"n": len(values), "median": round(statistics.median(values), 1), "p90": round(p90, 1),
            "worst": round(values[-1], 1), "best": round(values[0], 1)}


def timed_runs(endpoint, texts, runs, pause_s):
    """`runs` whole utterances, `pause_s` of quiet before each."""
    said = []
    for i in range(runs):
        time.sleep(pause_s)
        said.append(speak(endpoint, texts[i % len(texts)]))
    slack = [u.slack_ms() for u in said if u.slack_ms() is not None]
    return {
        "pause_s": pause_s,
        "first_sound_ms": spread([u.first_sound_ms() for u in said]),
        "first_byte_ms": spread([u.arrivals[0][0] * 1000 for u in said]),
        "heard_ms": spread([u.heard_ms() for u in said]),
        "speed_x_real_time": round(statistics.median(u.speed() for u in said), 2),
        "speed_x_real_time_slowest": round(min(u.speed() for u in said), 2),
        "chunks_median": statistics.median(len(u.arrivals) for u in said),
        "smallest_lead_over_player_ms": round(min(slack), 1) if slack else None,
        "starved_runs": sum(s < 0 for s in slack),
        "audio_s": spread([u.audio_s for u in said]),
        "every_first_sound_ms": [round(u.first_sound_ms() or -1, 1) for u in said],
    }


def babbled(utterance, text):
    """Longer than any reading of the text: the bound of the engine's own issue 91."""
    return utterance.audio_s > 2 + 0.15 * len(text)


def card_mib(pids):
    out = subprocess.run(["nvidia-smi", "--query-compute-apps=pid,used_memory", "--format=csv,noheader,nounits"],
                         capture_output=True, text=True).stdout
    rows = [line.split(",") for line in out.splitlines() if line.strip()]
    return sum(int(mib) for pid, mib in rows if int(pid) in pids)


def ram_mib(pids):
    total = 0
    for pid in pids:
        with open(f"/proc/{pid}/smaps_rollup") as rollup:
            total += next(int(line.split()[1]) for line in rollup if line.startswith("Pss:"))
    return round(total / 1024)


def memory(activity):
    pids = activity.pids()
    return {"card_mib": card_mib(pids), "ram_mib": ram_mib(pids)}


def card_load():
    out = subprocess.run(["nvidia-smi", "--query-gpu=utilization.gpu", "--format=csv,noheader,nounits"],
                         capture_output=True, text=True).stdout
    return int(out)


def interruptions(endpoint, activity, long_texts, short_texts, watched, followed, seed):
    """Hang up `watched` + `followed` long answers 100 to 1500 ms in.

    After a watched drop nothing is asked until the engine is quiet: did it stop, and when?
    After a followed drop the next sentence is asked at once and heard to its end: how late is it, does it babble?
    """
    rng = random.Random(seed)
    freed, runaways, ended_before_drop = [], [], 0
    next_first_sound, babbles, card_after = [], [], []
    before = memory(activity)
    track = [before]
    plan = [i % (FOLLOW_EVERY + 1) == FOLLOW_EVERY for i in range((FOLLOW_EVERY + 1) * max(watched, followed))]
    left = {False: watched, True: followed}
    n = 0
    for follow in plan:
        if not left[follow]:
            continue
        left[follow] -= 1
        long_text, drop_after = long_texts[n % len(long_texts)], rng.uniform(0.1, 1.5)
        while True:
            cut = speak(endpoint, long_text, drop_after)
            if not cut.finished:
                break
            ended_before_drop += 1
            drop_after = rng.uniform(0.1, 1.5)
        n += 1
        if follow:
            short = short_texts[n % len(short_texts)]
            answer = speak(endpoint, short)
            next_first_sound.append(answer.first_sound_ms())
            if babbled(answer, short):
                babbles.append({"drop": n, "text": short, "audio_s": round(answer.audio_s, 2)})
            activity.freed_ms(time.perf_counter(), give_up_s=20)
            continue
        quiet_after = activity.freed_ms(cut.dropped_at, give_up_s=RUNAWAY_MS / 1000 + 0.2)
        freed.append(quiet_after)
        if quiet_after is None or quiet_after > RUNAWAY_MS:
            ran_on = quiet_after or activity.freed_ms(cut.dropped_at, give_up_s=60)
            runaways.append({"drop": n, "hung_up_after_ms": round(drop_after * 1000),
                             "ran_on_ms": ran_on and round(ran_on)})
        elif len(freed) % 10 == 0:
            time.sleep(max(0, 1.2 - (time.perf_counter() - cut.dropped_at)))
            card_after.append(card_load())
        if n % 50 == 0:
            track.append(memory(activity))
    time.sleep(1)
    return {
        "watched_drops": len(freed),
        "runaways": len(runaways),
        "runaway_list": runaways[:20],
        "freed_ms": spread(freed),
        "answers_that_ended_before_the_drop": ended_before_drop,
        "card_load_percent_1200ms_after_drop": spread(card_after),
        "followed_drops": len(next_first_sound),
        "next_first_sound_ms": spread(next_first_sound),
        "babbled_answers": len(babbles),
        "babble_list": babbles[:20],
        "memory_before": before,
        "memory_after": memory(activity),
        "memory_track": track,
    }
