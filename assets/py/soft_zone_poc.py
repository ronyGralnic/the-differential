"""
Soft Zone - proof of concept (pure Python, standard library only).

Claim: an independent safety layer that limits robot speed by distance to the nearest person
(speed-and-separation monitoring, the idea behind ISO/TS 15066 and the ISO 13855 distance formula)
lets a robot work in a home without a cage, AND keeps enough speed to be useful.

Everything is simulated from a fixed seed: a 70 m2 apartment, people who move and sit like people
do, and a robot doing household chores. The distance formula is the real one; the numbers are
assumptions in the order of magnitude used in industrial practice.

S = v_h * (T_r + T_s) + v_r * T_r + C      (protective separation distance)
  v_h  human approach speed      1.6 m/s
  T_r  sensing + reaction time   0.10 s
  T_s  robot stopping time       grows with robot speed (0.25 s at 1 m/s)
  C    intrusion margin (reach)  0.20 m
"""
import json, math, random

V_H, T_R, C = 1.6, 0.10, 0.20
FULL, SLOW = 1.0, 0.25          # m/s: full speed, collaborative (power and force limited) speed

def stop_time(v):
    return 0.05 + 0.20 * v

def sep_distance(v):
    return round(V_H * (T_R + stop_time(v)) + v * T_R + C, 3)

# apartment: rooms as rectangles (metres) with how much time a person spends there
ROOMS = {
    "kitchen": (0.0, 0.0, 3.2, 3.0),
    "living": (3.2, 0.0, 9.0, 4.2),
    "hall": (0.0, 3.0, 3.2, 5.0),
    "bedroom": (3.2, 4.2, 9.0, 8.0),
    "bath": (0.0, 5.0, 3.2, 8.0),
}
FACTORY = {"station": (0.0, 0.0, 8.0, 8.0), "aisle": (8.0, 0.0, 30.0, 20.0)}

def _pt(rng, rooms, name):
    x0, y0, x1, y1 = rooms[name]
    return (rng.uniform(x0 + .3, x1 - .3), rng.uniform(y0 + .3, y1 - .3))

def room_of(rooms, q):
    for n, (x0, y0, x1, y1) in rooms.items():
        if x0 <= q[0] <= x1 and y0 <= q[1] <= y1:
            return n
    return None

def simulate(rooms, people, chores, seconds=8 * 3600, seed=7, slow_zone=1.0, pfl=SLOW, see_through_walls=True):
    """people: list of dict(room weights), chores: list of room names the robot works in.
    returns time shares (full / slow / stop) and the work done relative to a robot alone."""
    rng = random.Random(seed)
    names = list(rooms)
    s_full = sep_distance(FULL)
    pos = []
    for p in people:
        pos.append(_pt(rng, rooms, rng.choices(names, [p.get(n, 0.01) for n in names])[0]))
    tgt = list(pos)
    dwell = [0] * len(people)
    robot = _pt(rng, rooms, chores[0]); r_tgt = _pt(rng, rooms, chores[0])
    full = slow = stop = 0
    work = 0.0
    stuck = 0
    blind = 0; blind_events = 0; was_blind = False
    for t in range(seconds):
        for i, p in enumerate(people):
            if dwell[i] > 0:
                dwell[i] -= 1
                continue
            dx, dy = tgt[i][0] - pos[i][0], tgt[i][1] - pos[i][1]
            d = math.hypot(dx, dy)
            if d < 0.2:
                dwell[i] = rng.randint(60, 1500)       # sit, cook, read
                # people like to be where the robot is working (kitchen, living room)
                room = rng.choices(names, [p.get(n, 0.01) for n in names])[0]
                tgt[i] = _pt(rng, rooms, room)
            else:
                step = min(1.0, d)
                pos[i] = (pos[i][0] + dx / d * step, pos[i][1] + dy / d * step)
        true_near = min([math.hypot(robot[0] - q[0], robot[1] - q[1]) for q in pos] or [99])
        if see_through_walls:
            near = true_near
        else:   # on-board sensors see only people in the same room (walls, doors, sofas block the view)
            rr = room_of(rooms, robot)
            near = min([math.hypot(robot[0] - q[0], robot[1] - q[1]) for q in pos if room_of(rooms, q) == rr] or [99])
        is_blind = true_near < s_full and near >= s_full
        if is_blind:
            blind += 1
            if not was_blind: blind_events += 1
        was_blind = is_blind
        if near > s_full + slow_zone:
            v = FULL; full += 1
        elif near > 0.5:
            v = pfl; slow += 1
        else:
            v = 0.0; stop += 1
        work += v / FULL
        stuck = stuck + 1 if v == 0 else 0
        if stuck > 5:                      # blocked: go do another chore
            r_tgt = _pt(rng, rooms, rng.choice(chores)); stuck = 0
            nxt = min(pos, key=lambda q: math.hypot(robot[0] - q[0], robot[1] - q[1]))
            dx, dy = robot[0] - nxt[0], robot[1] - nxt[1]; d = math.hypot(dx, dy) or 1
            robot = (robot[0] + dx / d * pfl, robot[1] + dy / d * pfl)   # back away slowly
        dx, dy = r_tgt[0] - robot[0], r_tgt[1] - robot[1]
        d = math.hypot(dx, dy)
        if d < 0.1:
            r_tgt = _pt(rng, rooms, rng.choice(chores))
        elif v > 0:
            step = min(v, d)
            robot = (robot[0] + dx / d * step, robot[1] + dy / d * step)
    n = float(seconds)
    return {"full": round(100 * full / n, 1), "slow": round(100 * slow / n, 1), "stop": round(100 * stop / n, 1),
            "work": round(100 * work / n, 1), "time_x": round(n / max(work, 1), 2), "s_full": s_full,
            "blind_s": blind, "blind_per_h": round(blind_events / (n / 3600), 2)}

PEGGY = {"kitchen": .35, "living": .40, "bedroom": .15, "bath": .05, "hall": .05}
KID = {"kitchen": .25, "living": .55, "bedroom": .1, "bath": .05, "hall": .05}
CHORES = ["kitchen", "living", "kitchen", "bath", "bedroom"]

def lab_factory():
    return simulate(FACTORY, [{"station": .08, "aisle": .92}], ["station"])

def lab_apartment():
    return simulate(ROOMS, [PEGGY], CHORES)

def lab_family():
    return simulate(ROOMS, [PEGGY, PEGGY, KID], CHORES)

def lab_unseen():
    return simulate(ROOMS, [PEGGY, PEGGY, KID], CHORES, see_through_walls=False)

def lab_pfl():
    # allow faster collaborative speed (0.5 m/s) and a smaller buffer: contact forces rise
    r = simulate(ROOMS, [PEGGY], CHORES, slow_zone=0.3, pfl=0.5)
    # transient contact energy grows with v^2 (E = 1/2 m v^2, effective mass 10 kg)
    r["energy_j"] = round(0.5 * 10 * 0.5 ** 2, 2)
    r["energy_base_j"] = round(0.5 * 10 * SLOW ** 2, 2)
    return r

def run_all():
    return {"factory": lab_factory(), "apartment": lab_apartment(), "family": lab_family(), "unseen": lab_unseen(), "pfl": lab_pfl()}

def _ev(frm, to, label, log, state="", ok=False, bad=False):
    return {"frm": frm, "to": to, "label": label, "log": log, "state": state, "ok": ok, "bad": bad}

def run(sc):
    """Scenarios: factory | apartment | family | unseen | pfl."""
    ev, ck = [], []
    s = sep_distance(FULL)
    if sc == "factory":
        r = lab_factory()
        ev += [_ev("P", "Z", "dist", f"protective separation distance at full speed: {s} m (ISO 13855 style)", f"{s} מ'"),
               _ev("Z", "R", "factory", f"a 600 m2 cell with one worker: full speed {r['full']}% of the time, slowed {r['slow']}%, stopped {r['stop']}%", f"{r['full']}%", ok=r['full'] > 80),
               _ev("R", "W", "work", f"work done: {r['work']}% of a robot alone", f"{r['work']}%", ok=True)]
        ck += [["distance_formula", abs(s - (1.6 * (0.1 + 0.25) + 0.1 + 0.2)) < 1e-6], ["factory_mostly_full", r["full"] > 80]]
    elif sc == "apartment":
        r = lab_apartment()
        ev += [_ev("P", "Z", "home", f"a 70 m2 apartment, Peggy at home: full speed only {r['full']}% of the time", f"{r['full']}%", bad=True),
               _ev("Z", "R", "slow", f"slowed to {SLOW} m/s {r['slow']}%, stopped {r['stop']}%", f"{r['slow']}%", bad=True),
               _ev("R", "W", "work", f"work done: {r['work']}% of a robot alone; every chore takes x{r['time_x']}", f"x{r['time_x']}", bad=r['time_x'] > 1.5)]
        ck += [["home_slower", r["time_x"] > 1.2]]
    elif sc == "family":
        r = lab_family(); a = lab_apartment()
        ev += [_ev("P", "Z", "fam", f"two adults and a child: full speed {r['full']}% (alone: {a['full']}%)", f"{r['full']}%", bad=True),
               _ev("R", "W", "work", f"work done {r['work']}%; every chore takes x{r['time_x']}", f"x{r['time_x']}", bad=True),
               _ev("W", "W", "why", "the robot works where people live: kitchen and living room. The safe zone is the whole home", "כל הבית", bad=True)]
        ck += [["family_worse", r["full"] < a["full"]]]
    elif sc == "unseen":
        r = lab_unseen()
        ev += [_ev("P", "Z", "sensors", "real sensors on the robot see only the room it is in: walls, doors and the sofa block the view", "חדר אחד"),
               _ev("Z", "Z", "blind", f"times per hour someone is inside the protective distance and the robot does not know: {r['blind_per_h']}", f"{r['blind_per_h']}/שעה", bad=True),
               _ev("Z", "R", "target", "a certified safety function (Performance Level d) allows about one dangerous failure per million hours", "1 למיליון", bad=True),
               _ev("R", "W", "gap", "in a factory you fence and mount scanners with clear sight lines. In a home the safety function cannot even be verified", "לא ניתן לאשר", bad=True)]
        ck += [["blind_spots_counted", r["blind_per_h"] > 0], ["home_not_certifiable", r["blind_per_h"] > 1e-6]]
    elif sc == "pfl":
        r = lab_pfl(); a = lab_apartment()
        ev += [_ev("P", "Z", "pfl", f"faster collaborative speed (0.5 m/s) and a thinner buffer: work rises from {a['work']}% to {r['work']}%", f"{r['work']}%"),
               _ev("Z", "R", "energy", f"but contact energy quadruples: {r['energy_base_j']} J -> {r['energy_j']} J (effective mass 10 kg)", f"x{round(r['energy_j']/r['energy_base_j'],1)}", bad=True),
               _ev("R", "W", "verdict", "the knob trades speed for force. In a home there is no setting that is both fast and soft enough", "אין נקודה טובה", bad=True)]
        ck += [["pfl_tradeoff", r["work"] > a["work"] and r["energy_j"] > 2 * r["energy_base_j"]]]
    return {"events": ev, "checks": ck}

if __name__ == "__main__":
    print(json.dumps(run_all(), ensure_ascii=False, indent=1))
