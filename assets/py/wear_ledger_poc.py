"""
Wear Ledger - proof of concept (pure Python, standard library only).

Claim A (count it): counting every bend and load cycle per part, and summing damage with Miner's rule
(damage = sum of n_i / N_i), tells you how much of each part's life is used, robot by robot.
Claim B (watch it): comparing what each motor was told to do with what it did (tracking error,
current residual) shows a tendon stretching weeks before the grip actually fails.
Claim C (act on it): replacing parts by the ledger beats both running to failure and a fixed
schedule, and gating heavy tasks on a tired hand prevents drops.

Simulated from a fixed seed. Part lives follow a Weibull distribution around the makers' targets
(cable: 20 million bends, the Reflex target in the report). Usage profiles and costs are assumptions.
"""
import json, math, random

CABLE_LIFE = 20e6          # bends (characteristic life), Reflex target
TENDON_LIFE = 0.6e6        # loaded finger closures until stretch makes the grip unsafe (assumption)
SHAPE = 2.5                # Weibull shape: wear-out, failures bunch near the characteristic life

PROFILES = {               # moves per minute, hours per day
    "home": (2, 6),        # Peggy: light, part of the day
    "busy_home": (4, 10),
    "warehouse": (10, 24), # the Reflex example: 10 a minute, 24/7
}

def per_day(profile):
    m, h = PROFILES[profile]
    return m * 60 * h

def years_to(life, profile):
    return life / (per_day(profile) * 365)

def weibull(rng, scale):
    return scale * (-math.log(1 - rng.random())) ** (1 / SHAPE)

def fleet(n=240, years=4, seed=5):
    rng = random.Random(seed)
    robots = []
    for i in range(n):
        prof = ["home", "busy_home", "warehouse"][i % 3]
        robots.append({"prof": prof, "cable_life": weibull(rng, CABLE_LIFE), "tendon_life": weibull(rng, TENDON_LIFE)})
    return robots

def simulate_policy(policy, robots, years=4, seed=9):
    """policy: run_to_failure | fixed_12m | ledger. Returns in-service failures and parts used."""
    rng = random.Random(seed)
    fails = parts = 0
    for r in robots:
        for part, life_key, scale, share in (("cable", "cable_life", CABLE_LIFE, 1.0), ("tendon", "tendon_life", TENDON_LIFE, 0.35)):
            daily = per_day(r["prof"]) * share          # tendons are loaded on about a third of the moves
            life = r[life_key]; used = 0.0
            blind = rng.random() < 0.05                     # 5% of parts give no usable condition signal
            for day in range(int(years * 365)):
                if policy == "ledger" and not blind and day % 7:   # condition checked weekly
                    used += daily
                    if used >= life:
                        fails += 1; parts += 1; used = 0.0; life = weibull(rng, scale)
                    continue
                used += daily
                if policy == "fixed_12m" and day > 0 and day % 365 == 0:
                    parts += 1; used = 0.0; life = weibull(rng, scale)
                    continue
                if policy == "ledger":
                    damage = used / scale                       # Miner's rule on counted cycles
                    # condition signal: tracking error grows in the last 15% of the real life
                    drift = max(0.0, (used / life) - 0.85) / 0.15 + rng.gauss(0, 0.12)
                    if blind: drift = 0.0
                    if damage > 1.6 or drift > 0.5:
                        parts += 1; used = 0.0; life = weibull(rng, scale)
                        continue
                if used >= life:
                    fails += 1; parts += 1; used = 0.0; life = weibull(rng, scale)
    return {"fails": fails, "parts": parts}

def tendon_trace(life=0.6e6, seed=3):
    """A single tendon: tracking error per week, and when the grip actually fails."""
    rng = random.Random(seed)
    week = per_day("busy_home") * 0.35 * 7
    out = []; used = 0
    for w in range(int(life / week) + 6):
        used += week
        frac = used / life
        stretch = 0.4 * frac + 2.6 * max(0, frac - 0.80) ** 1.2          # mm
        err = round(0.15 + 0.9 * stretch + rng.gauss(0, 0.08), 2)          # degrees of finger closure error
        out.append({"w": w + 1, "err": err, "grip_ok": frac < 1.0})
    return out

def lab_guard(seed=4):
    rng = random.Random(seed)
    drops_on = drops_off = declined = 0
    for day in range(90):
        health = 1.0 - day / 120                         # a tendon slowly losing grip over three months
        for _ in range(30):
            heavy = rng.random() < 0.15                  # wet glass, full pot, 1 kg+
            p_drop = 0.002 + (0.25 * (1 - health) if heavy else 0.01 * (1 - health))
            if rng.random() < p_drop: drops_off += 1
            if heavy and health < 0.8:
                declined += 1; continue
            if rng.random() < p_drop: drops_on += 1
    return {"drops_off": drops_off, "drops_on": drops_on, "declined": declined, "tasks": 90 * 30}

def _ev(frm, to, label, log, state="", ok=False, bad=False):
    return {"frm": frm, "to": to, "label": label, "log": log, "state": state, "ok": ok, "bad": bad}

def run(sc):
    """Scenarios: count | watch | policy | guard."""
    ev, ck = [], []
    if sc == "count":
        y = {p: round(years_to(CABLE_LIFE, p), 1) for p in PROFILES}
        ev += [_ev("J", "C", "count", f"every bend is counted per cable: warehouse (10/min, 24h) {per_day('warehouse'):,} a day", f"{per_day('warehouse'):,}"),
               _ev("C", "L", "miner", f"20 million bends last {y['warehouse']} years in the warehouse, {y['busy_home']} in a busy home, {y['home']} at Peggy's", f"{y['warehouse']} / {y['home']}"),
               _ev("L", "D", "same", "the same robot model, three very different lives: a calendar cannot know which one it is living", "אותו דגם", ok=True)]
        ck += [["reflex_math", abs(y["warehouse"] - 3.8) < 0.1], ["profiles_differ", y["home"] > 5 * y["warehouse"]]]
    elif sc == "watch":
        t = tendon_trace()
        fail_w = next(x["w"] for x in t if not x["grip_ok"])
        alarm_w = next(t[i]["w"] for i in range(1, len(t)) if t[i]["err"] > 0.6 and t[i - 1]["err"] > 0.6)
        ev += [_ev("J", "S", "err", "the motor is told 'close 60 degrees'; the encoder says how far the finger really closed", "פקודה מול ביצוע"),
               _ev("S", "L", "drift", f"week 1 error {t[0]['err']} deg; the error starts climbing as the tendon stretches", f"{t[0]['err']}°"),
               _ev("L", "D", "alarm", f"the ledger flags the tendon in week {alarm_w} (error above 0.6 deg two weeks running); the grip would have failed in week {fail_w}", f"{fail_w - alarm_w} שבועות", ok=fail_w - alarm_w >= 3)]
        ck += [["drift_detected_early", fail_w - alarm_w >= 3]]
    elif sc == "policy":
        rb = fleet()
        r = {p: simulate_policy(p, rb) for p in ("run_to_failure", "fixed_12m", "ledger")}
        ev += [_ev("L", "D", "rtf", f"240 robots, 4 years. Run to failure: {r['run_to_failure']['fails']} breakdowns in someone's home", f"{r['run_to_failure']['fails']}", bad=True),
               _ev("L", "D", "fixed", f"replace every 12 months: {r['fixed_12m']['fails']} breakdowns, {r['fixed_12m']['parts']} parts used (many thrown away young)", f"{r['fixed_12m']['parts']} חלקים", bad=True),
               _ev("L", "D", "ledger", f"replace by the ledger: {r['ledger']['fails']} breakdowns, {r['ledger']['parts']} parts", f"{r['ledger']['fails']} תקלות", ok=r['ledger']['fails'] < r['fixed_12m']['fails'])]
        ck += [["ledger_fewer_failures", r["ledger"]["fails"] < min(r["run_to_failure"]["fails"], r["fixed_12m"]["fails"])],
               ["ledger_fewer_parts_than_fixed", r["ledger"]["parts"] < r["fixed_12m"]["parts"]]]
    elif sc == "guard":
        g = lab_guard()
        ev += [_ev("L", "G", "tired", "a tendon loses grip over three months; heavy items are 15% of the tasks", "3 חודשים"),
               _ev("G", "D", "off", f"without the guard: {g['drops_off']} drops", f"{g['drops_off']}", bad=True),
               _ev("G", "D", "on", f"guard on (no heavy items when hand health < 80%): {g['drops_on']} drops, {g['declined']} tasks handed back to the owner out of {g['tasks']}", f"{g['drops_on']}", ok=g['drops_on'] < g['drops_off'])]
        ck += [["guard_prevents_drops", g["drops_on"] < g["drops_off"] * 0.6]]
    return {"events": ev, "checks": ck}

if __name__ == "__main__":
    for k in ["count", "watch", "policy", "guard"]:
        r = run(k)
        for e in r["events"]: print(k, "|", e["log"])
        print(k, r["checks"])
