#!/usr/bin/env python3
"""Build the lead's check queue from a pre-screen round: severity >= 3, quote on screen, in scope; deduplicated by
(screen, quote). Personas and sharks are merged. Usage: python design/gate/prescreen/lead_queue.py --round 7"""
import argparse, glob, json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
import prescreen as P

ARTEFACT = re.compile(r"english.only|in english, not|not hindi or odia|must support hindi", re.I)  # sharks saw en-s1 screens only
IMG = re.compile(r"^\s*image[ _]?(\d+)", re.I)

def real_file(name, images):
    m = IMG.match(name or "")
    if m and 1 <= int(m.group(1)) <= len(images): return images[int(m.group(1)) - 1]
    return os.path.basename((name or "").split(":")[-1].strip()) or "?"

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--round", required=True); a = ap.parse_args()
    out = os.path.join(P.REPO, "design", "gate", "prescreen", f"round{a.round}")
    items, dropped = [], {"artefact (en screens only)": 0, "out of scope": 0, "quote not on screen": 0}
    for kind, pattern, key in (("persona", "personas/*/J*.json", "frictions"), ("shark", "sharks/*/g*.json", "objections")):
        for p in glob.glob(os.path.join(out, pattern)):
            x = json.load(open(p, encoding="utf8")); who = os.path.basename(os.path.dirname(p)).replace("shark-", "")
            rows = list(x.get(key, []))
            if kind == "persona" and x.get("result") == "N":
                rows.append({"file": x["file"], "quote": x["quote"], "what": "NOT DONE: " + x["reason"], "severity": 4})
            for r in rows:
                if r["severity"] < 3: continue
                if not P.verified(r["quote"]): dropped["quote not on screen"] += 1; continue
                if P.out_of_scope((0, 0, 0, 0, r["quote"], r["what"])): dropped["out of scope"] += 1; continue
                if kind == "shark" and ARTEFACT.search(r["what"]): dropped["artefact (en screens only)"] += 1; continue
                items.append((real_file(r["file"], x.get("images", [])), r["quote"].strip(" '\"\n"), who, x.get("journey", ""), r["severity"], r["what"]))
    clusters = {}
    for f, q, who, j, sev, what in items:
        k = (f, " ".join(P._words(q))[:60])
        c = clusters.setdefault(k, {"file": f, "quote": q, "who": set(), "j": set(), "sev": 0, "what": []})
        c["who"].add(who); c["j"].add(j); c["sev"] = max(c["sev"], sev); c["what"].append(f"{who}: {what[:160]}")
    cs = sorted(clusters.values(), key=lambda c: (-len(c["who"]), -c["sev"]))
    L = [f"# Lead check queue, round {a.round} (from the LOCAL pre-screen; candidates, not findings)", "",
         f"{len(items)} candidates -> {len(cs)} clusters. Dropped before the queue: " + ", ".join(f"{k} {v}" for k, v in dropped.items()) + ".",
         "PNG folder: design/proposals/shots/ (X* captures: design/gate/panel/swafto/round7/x/).", ""]
    for i, c in enumerate(cs, 1):
        L += [f"## C{i} · {c['file']} · max sev {c['sev']} · raised by {len(c['who'])}: {', '.join(sorted(c['who']))}",
              f"Quote: '{c['quote'][:200]}'", *[f"- {w}" for w in c["what"][:4]], ""]
    p = os.path.join(out, "LEAD-QUEUE.md"); open(p, "w", encoding="utf8").write("\n".join(L)); print("wrote", p, len(cs), "clusters", dropped)

if __name__ == "__main__": main()
