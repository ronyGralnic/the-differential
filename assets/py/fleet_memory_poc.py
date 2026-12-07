"""
Fleet Memory - proof of concept (pure Python, standard library only).

Claim A (the fleet teaches itself): if every robot uploads the moments it slipped, and the policy is
retrained every night on all of them, surprise failures fall fast, and rare events that one robot
would meet once a year are learned in days.
Claim B (cheap to run): uploading only a short clip around each failure keeps the data small
and keeps the rest of the home off the servers.
Open question (written down, not solved here): what if the slip did not come from the policy at all?

Simulated from a fixed seed: 300 robots, 30 grasps a day each, 120 kinds of household situations
with different frequencies. The learning rule is a simple stand-in for retraining (competence per
situation rises with the number of failure examples); the shape of the result is the point.
"""
import json, random

N_ROBOTS, GRASPS, TYPES = 300, 30, 120

def situations(rng):
    # frequencies: a few common situations, a long tail of rare ones (Zipf-like)
    w = [1.0 / (k + 1) ** 1.3 for k in range(TYPES)]
    s = sum(w)
    return [x / s for x in w]

def fleet(days=10, n=N_ROBOTS, seed=11, worn_share=0.0, attribute=False):
    rng = random.Random(seed)
    freq = situations(rng)
    comp = [0.70 + 0.25 * (1 - k / TYPES) for k in range(TYPES)]   # rare situations are less practised
    grip = 1.0                     # commanded grip force on glasses (1.0 = right for a healthy hand)
    worn = set(rng.sample(range(n), int(n * worn_share)))
    cum = []; acc = 0.0
    for f in freq: acc += f; cum.append(acc)
    import bisect
    hist = []
    for day in range(days):
        fails = [0] * TYPES
        slips = cracks_healthy = grasps_healthy = glass_fail_worn = 0
        for r in range(n):
            for _ in range(GRASPS):
                t = min(TYPES - 1, bisect.bisect_left(cum, rng.random()))
                if t == 3:                          # situation 3: a wet glass
                    force = grip * (0.72 if r in worn else 1.0)
                    if force < 0.95 and rng.random() < 0.45:
                        fails[t] += 1; slips += 1
                        if r in worn: glass_fail_worn += 1
                        continue
                    if r not in worn:
                        grasps_healthy += 1
                        if force > 1.12 and rng.random() < (force - 1.12) * 0.3:
                            cracks_healthy += 1
                            continue
                if rng.random() < 0.06 * (1 - comp[t]):
                    fails[t] += 1; slips += 1
        total = n * GRASPS
        hist.append({"day": day + 1, "fail_pct": round(100 * slips / total, 3),
                     "crack_pct": round(100 * cracks_healthy / max(grasps_healthy, 1), 3), "glass_fail_worn": glass_fail_worn})
        # nightly retraining on everything that failed
        for t in range(TYPES):
            if fails[t]:
                comp[t] += 0.5 * (1 - comp[t]) * min(1.0, fails[t] / 4)
        if worn and not attribute:
            # glass slips look like a policy problem: the policy learns to squeeze harder, for everyone
            grip = min(1.45, grip + 0.0025 * fails[3])
    return hist

def single_robot_days_to_see(p):
    return round(1 / (p * GRASPS), 1)

def run_all():
    rng = random.Random(11)
    freq = situations(rng)
    return {"learn": fleet(), "rare_p": freq[-1], "worn": fleet(worn_share=0.06), "worn_attr": fleet(worn_share=0.06, attribute=True)}

def _ev(frm, to, label, log, state="", ok=False, bad=False):
    return {"frm": frm, "to": to, "label": label, "log": log, "state": state, "ok": ok, "bad": bad}

def run(sc):
    """Scenarios: learn | rare | upload | worn."""
    ev, ck = [], []
    if sc == "learn":
        h = fleet()
        d1, d14 = h[0]["fail_pct"], h[-1]["fail_pct"]
        ev += [_ev("R", "U", "day1", f"day 1: {d1}% of grasps fail across 300 robots", f"{d1}%"),
               _ev("U", "T", "train", "every night: failures sorted by situation, policy retrained on all of them", "אימון לילי"),
               _ev("T", "F", "day14", f"day 10: {d14}% fail ({round(100*(1-d14/d1))}% fewer)", f"{d14}%", ok=d14 < d1 * 0.6)]
        ck += [["fleet_learns", d14 < d1 * 0.6]]
    elif sc == "rare":
        rng = random.Random(11); p = situations(rng)[-1]
        one = single_robot_days_to_see(p); fl = round(one / N_ROBOTS * 24, 1)
        ev += [_ev("R", "U", "rare", f"the rarest situation happens in {round(p*100,3)}% of grasps", f"{round(p*100,3)}%"),
               _ev("U", "T", "one", f"one robot meets it about once every {one} days", f"{one} ימים", bad=True),
               _ev("T", "F", "fleet", f"a fleet of 300 meets it every {fl} hours, and has examples by the first night", f"{fl} שעות", ok=True)]
        ck += [["rare_learned_faster", fl < one * 24]]
    elif sc == "upload":
        clips = round(N_ROBOTS * GRASPS * 0.012)            # ~1.2% failures after a week
        mb_clip, gb_all = 25, round(N_ROBOTS * 8 * 3600 * 2.5 / 1024, 1)   # 10 s clip, 2.5 MB/s video
        ev += [_ev("R", "U", "clips", f"about {clips} failure clips a day, 10 seconds each", f"{clips}"),
               _ev("U", "U", "size", f"{round(clips*mb_clip/1024,1)} GB a day, against {gb_all} GB if every robot streamed its day", f"{round(clips*mb_clip/1024,1)} GB", ok=True),
               _ev("U", "T", "privacy", "only the seconds around a slip leave the home; faces and screens are blurred on the robot", "10 שניות")]
        ck += [["upload_small", clips * mb_clip / 1024 < gb_all / 100]]
    elif sc == "worn":
        h = fleet(worn_share=0.06); a = fleet(worn_share=0.06, attribute=True)
        ev += [_ev("R", "U", "worn", "6% of the fleet have a stretched finger tendon: their grip on a wet glass is 28% weaker", "6% שחוקים", bad=True),
               _ev("U", "T", "looks", "their slips arrive as 'wet glass' failures, the same label as a policy mistake", "אותה תווית", bad=True),
               _ev("T", "F", "squeeze", f"the policy learns to squeeze harder; healthy robots crack {h[-1]['crack_pct']}% of glasses by day 10 (day 1: {h[0]['crack_pct']}%)", f"{h[-1]['crack_pct']}%", bad=h[-1]['crack_pct'] > h[0]['crack_pct']),
               _ev("F", "F", "open", f"if each slip were tagged 'body' or 'brain' first, cracks stay at {a[-1]['crack_pct']}%. Open question for the spec: who knows which one it was?", "שאלה פתוחה")]
        ck += [["worn_slips_measured", h[0]["glass_fail_worn"] > 0], ["compensation_spreads", h[-1]["crack_pct"] > a[-1]["crack_pct"]]]
    return {"events": ev, "checks": ck}

if __name__ == "__main__":
    print(json.dumps({k: run(k)["checks"] for k in ["learn", "rare", "upload", "worn"]}, indent=1))
    for k in ["learn", "rare", "upload", "worn"]:
        for e in run(k)["events"]: print(k, "|", e["log"])
