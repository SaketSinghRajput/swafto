#!/usr/bin/env python3
"""Stage-1 LOCAL pre-screen of a design round (PLAN.md decision 23). Stdlib only; talks to Ollama.

NOT the gate. A 4B local model role-plays the same personas and sharks on the same screens and brief, to find
likely S1/S2 problems before any Claude tokens are spent. Only a clean pre-screen triggers the Sonnet gate (stage 2).
Its output is never quoted as a gate result, a SUS score or a measured figure.

Usage (repo root):
  python design/gate/prescreen/prescreen.py --round 7 --who personas [--only kirana] [--model qwen3.5:4b]
  python design/gate/prescreen/prescreen.py --round 7 --who sharks
  python design/gate/prescreen/prescreen.py --round 7 --tally
Resumable: a journey/shark result already on disk is skipped.
"""
import argparse, base64, json, os, re, sys, time, unicodedata, urllib.request, glob

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
AGENTS = os.path.join(os.path.expanduser("~"), ".claude", "agents")
HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434")
PANEL = os.path.join(REPO, "design", "gate", "panel", "swafto")
SHOTS = os.path.join(REPO, "design", "proposals", "shots")

PERSONAS = [  # (short, agent, lists suffix) -- same roster as INSTRUMENT.md section 1
    ("kirana", "persona-kirana-shop-owner", "od-s1"), ("manager", "persona-retail-store-manager", "en-s1"),
    ("firsttime", "persona-first-time-smartphone-user", "od-s1"), ("retiree", "persona-retiree-pensioner", "hi-s2"),
    ("homemaker", "persona-homemaker", "hi-s1"), ("lowvision", "persona-person-with-disability", "en-s2"),
    ("parlour", "persona-salon-beautician", "en-s1"), ("ca", "persona-chartered-accountant", "en-s1"),
    ("gig", "persona-gig-delivery-worker", "en-s1")]
SHARKS = ["shark-msme-fintech-vc", "shark-india-seed", "shark-tier2-fund", "shark-saas-micro",
          "shark-unit-econ-hawk", "shark-moat-skeptic", "shark-startup-odisha", "shark-capital-eff-hawk"]
# Screens for the sharks: the round-7 changes and the open items, en 1.0 (ids from shots/).
SHARK_SCREENS = [
    ["J2-01-today", "J6-01-supplier-picker", "J6-02-supplier-owed-choices", "J6-03-supplier-bought"],
    ["J6-04-supplier-bought-saved", "J6-06-supplier-paid-owed", "J6-07-supplier-paid-excess", "NAV-19-ledger-suppliers"],
    ["NAV-04-day-detail", "NAV-20-day-detail-correction-fri20", "J9-07-correction-preview", "NAV-21-day-detail-correction-fri20-posted"],
    ["NAV-03-past-days-scrolled", "NAV-17-reports-bridge-week", "J8-16-day-closed", "J8-17-day-closed-details"],
    ["J1-07-book-found", "J1-08-get-help", "J8-11-reason-screen", "NAV-16-premium-preview"]]

JOURNEY_TASKS = {  # from the brief; the brief itself is also sent
    "J1": "First run: language, consent, phone and code, 'Book found on the server' and its Get help, shop setup with business-day times, reach Today.",
    "J2": "Record a Rs 250 cash sale.", "J3": "Record a Rs 400 UPI sale.",
    "J4": "Record a Rs 300 udhar sale to Sunita Das (you type her name as new; she already exists).",
    "J5": "Record Rs 100 collected in cash from Ramesh Patra.",
    "J6": "Pay a supplier Rs 300 cash (you owe Mahesh Traders Rs 600), and record a Rs 150 expense.",
    "J7": "Record Rs 1,000 taken out for home.",
    "J8": "Close the day: count Rs 5,850, confirm UPI, review, give a reason for the Rs 50 short, close.",
    "J9": "Fix a mistake: cancel an entry on an open day; correct an entry after the day is closed.",
    "J10": "Switch the app's language from Settings.",
    "J11": "Go offline, come back online; one entry is refused because its day is closed; deal with it.",
    "J12": "Find what you sold last Wednesday, and whether the cash matched.",
    "J13": "You bought Rs 600 of goods on credit from Mahesh Traders today; record it.",
    "J14": "You missed Rs 150 on yesterday's purchase; fix it."}
EXT_FOR = {"J13": "J13 record a purchase", "J14": "J14 fix yesterday"}

JOURNEY_SCHEMA = {"type": "object", "required": ["result", "first_tap", "reason", "quote", "file", "frictions"],
    "properties": {"result": {"enum": ["Y", "D", "N"]}, "first_tap": {"type": "string"}, "reason": {"type": "string"},
        "quote": {"type": "string"}, "file": {"type": "string"},
        "frictions": {"type": "array", "maxItems": 4, "items": {"type": "object",
            "required": ["file", "quote", "what", "severity"], "properties": {"file": {"type": "string"},
            "quote": {"type": "string"}, "what": {"type": "string"}, "severity": {"type": "integer", "minimum": 0, "maximum": 4}}}}}}
FINAL_SCHEMA = {"type": "object", "required": ["issues", "sus", "beats_baseline", "dealbreaker"],
    "properties": {"issues": {"type": "object", "required": ["N10", "N11", "N12"], "properties": {
        k: {"enum": ["RESOLVED", "PARTLY", "OPEN"]} for k in ["N10", "N11", "N12"]}},
        "sus": {"type": "array", "minItems": 10, "maxItems": 10, "items": {"type": "integer", "minimum": 1, "maximum": 5}},
        "beats_baseline": {"enum": ["yes", "no", "unsure"]}, "dealbreaker": {"type": "string"}}}
SHARK_SCHEMA = {"type": "object", "required": ["objections"], "properties": {"objections": {"type": "array", "maxItems": 4,
    "items": {"type": "object", "required": ["file", "quote", "what", "severity"], "properties": {"file": {"type": "string"},
    "quote": {"type": "string"}, "what": {"type": "string"}, "severity": {"type": "integer", "minimum": 0, "maximum": 4}}}}}}
SHARK_FINAL = {"type": "object", "required": ["first_impression", "flow", "fundable_design", "verdict"], "properties": {
    "first_impression": {"type": "integer", "minimum": 1, "maximum": 10}, "flow": {"type": "integer", "minimum": 1, "maximum": 10},
    "fundable_design": {"enum": ["yes", "no", "marginal"]}, "verdict": {"type": "string"}}}

def body(path):  # agent/skill file without YAML front matter
    t = open(path, encoding="utf8").read()
    return re.sub(r"\A---.*?\n---\n", "", t, flags=re.S).strip()

def chat(model, system, user, images, schema, ctx):
    payload = {"model": model, "stream": False, "think": False, "format": schema,
               "options": {"num_ctx": ctx, "temperature": 0.4},
               "messages": [{"role": "system", "content": system},
                            {"role": "user", "content": user, "images": [base64.b64encode(open(i, "rb").read()).decode() for i in images]}]}
    req = urllib.request.Request(HOST + "/api/chat", data=json.dumps(payload).encode(), headers={"Content-Type": "application/json"})
    t = time.time()
    with urllib.request.urlopen(req, timeout=1800) as r: out = json.loads(r.read())
    stats = {"secs": round(time.time() - t, 1), "prompt_tokens": out.get("prompt_eval_count"), "output_tokens": out.get("eval_count")}
    return json.loads(out["message"]["content"]), stats

def parse_list(path):  # "## J1" headings followed by absolute paths
    groups, cur = {}, None
    for ln in open(path, encoding="utf8"):
        ln = ln.strip()
        if ln.startswith("## "): cur = ln[3:]; groups[cur] = []
        elif cur and ln and not ln.startswith("#"): groups[cur].append(ln)
    return groups

def save(path, obj): os.makedirs(os.path.dirname(path), exist_ok=True); json.dump(obj, open(path, "w", encoding="utf8"), ensure_ascii=False, indent=1)

def run_personas(a, out):
    brief = open(os.path.join(PANEL, f"round{a.round}", "BRIEF.md"), encoding="utf8").read()
    lists = os.path.join(PANEL, f"round{a.round}", "lists")
    for short, agent, suf in PERSONAS:
        if a.only and short not in a.only.split(","): continue
        system = (body(os.path.join(AGENTS, agent + ".md")) + "\n\n# The brief you were given\n" + brief +
                  "\n\n# How to answer now\nYou see ONE journey's screenshots at a time, in order; each image is named in the message. "
                  "Stay in character, in your own language and reading level. Judge only what is on these images. "
                  "Every quote MUST be words printed ON one of the images, copied exactly; never quote this brief or these instructions. "
                  "'file' must be the image file name given in the message. Items the brief calls out of scope are never frictions. "
                  "Severity: 0 none, 1 cosmetic, 2 minor, 3 major (you might give up or record a wrong figure), 4 you cannot do it at all. "
                  "Reply only with the JSON asked for.")
        core, ext = parse_list(os.path.join(lists, f"core-{suf}.md")), parse_list(os.path.join(lists, f"ext-{suf}.md"))
        for j, task in JOURNEY_TASKS.items():
            if a.journeys and j not in a.journeys.split(","): continue
            f = os.path.join(out, "personas", short, j + ".json")
            if os.path.exists(f): continue
            imgs = [p for p in core.get(j, [])]
            if j in EXT_FOR:
                imgs = [p for h, ps in ext.items() if h.startswith(EXT_FOR[j]) for p in ps]
            imgs = [p for p in imgs if os.path.exists(p)][:8]
            names = "\n".join(f"image {i+1}: {os.path.basename(p)}" for i, p in enumerate(imgs))
            user = f"Journey {j}: {task}\nScreens, in order:\n{names}\nAttempt it. Say Y/D/N, your first tap, a reason with one exact quote and its file, and up to 4 frictions."
            try: res, st = chat(a.model, system, user, imgs, JOURNEY_SCHEMA, a.ctx)
            except Exception as e: print(short, j, "FAILED", e); continue
            res = _map_files(res, imgs)
            save(f, {"journey": j, "images": [os.path.basename(p) for p in imgs], **res, "_stats": st})
            print(short, j, res["result"], "max sev", max([x["severity"] for x in res["frictions"]] or [0]), st, flush=True)
        f = os.path.join(out, "personas", short, "FINAL.json")
        js = sorted(glob.glob(os.path.join(out, "personas", short, "J*.json")))
        if os.path.exists(f) or len(js) < len(JOURNEY_TASKS): continue
        summary = "\n".join(json.dumps({k: v for k, v in json.load(open(p, encoding="utf8")).items() if not k.startswith("_")}, ensure_ascii=False) for p in js)
        user = ("Here are your own results for J1-J14:\n" + summary + "\n\nNow give: the status of the round-6 issues N10, N11, N12; your ten raw SUS answers "
                "(1-5, standard statements, judged on J1-J12 only); whether this beats the old app; your single biggest dealbreaker with its file and quote, or 'none'.")
        try: res, st = chat(a.model, system, user, [], FINAL_SCHEMA, a.ctx)
        except Exception as e: print(short, "FINAL FAILED", e); continue
        save(f, {**res, "_stats": st}); print(short, "FINAL", res, st, flush=True)

def run_sharks(a, out):
    notes = open(os.path.join(REPO, "design", "proposals", "RENDERING-FIXES.md"), encoding="utf8").read()
    notes = notes[notes.find("## Round 7 item 1"):][:9000]
    for sh in SHARKS:
        system = (body(os.path.join(AGENTS, sh + ".md")) + "\n\n# What you judge\nA design stress test of the SWAFTO Retail Desk "
                  "prototype (a daily cash-and-credit closing app for small Indian shops). Synthetic, role-played; not an investment decision. "
                  "Out of scope: Odia digits, restore on a new phone, sync bug, which day a correction posts on, grievance officer name, hi/od copy.\n"
                  "Designer's notes on what changed this round:\n" + notes + "\nQuote words exactly as they appear on the image. Reply only with the JSON asked for.")
        for i, grp in enumerate(SHARK_SCREENS):
            f = os.path.join(out, "sharks", sh, f"g{i+1}.json")
            if os.path.exists(f): continue
            imgs = [os.path.join(SHOTS, g + "-en-s1.png") for g in grp]
            imgs = [p for p in imgs if os.path.exists(p)]
            names = "\n".join(f"image {k+1}: {os.path.basename(p)}" for k, p in enumerate(imgs))
            user = f"Screens:\n{names}\nList up to 4 objections a disciplined investor of your type would raise about THIS design, each with file, exact quote and severity 0-4."
            try: res, st = chat(a.model, system, user, imgs, SHARK_SCHEMA, a.ctx)
            except Exception as e: print(sh, i, "FAILED", e); continue
            res = _map_files(res, imgs)
            save(f, {"images": [os.path.basename(p) for p in imgs], **res, "_stats": st}); print(sh, f"g{i+1}", st, flush=True)
        f = os.path.join(out, "sharks", sh, "FINAL.json")
        gs = sorted(glob.glob(os.path.join(out, "sharks", sh, "g*.json")))
        if os.path.exists(f) or len(gs) < len(SHARK_SCREENS): continue
        objs = "\n".join(json.dumps(json.load(open(p, encoding="utf8"))["objections"], ensure_ascii=False) for p in gs)
        try: res, st = chat(a.model, system, "Your objections:\n" + objs + "\nGive first impression and flow (1-10), whether the design is fundable-grade, and a one-line verdict.", [], SHARK_FINAL, a.ctx)
        except Exception as e: print(sh, "FINAL FAILED", e); continue
        save(f, {**res, "_stats": st}); print(sh, "FINAL", res, flush=True)

_CORPUS = None
_ZW = "\u200b"
_PLACEHOLDER = re.compile(r"\{\s*[A-Za-z_]\w*\s*\}")  # {x}-style template slots
_IMG_N = re.compile(r"^\s*image\s*(\d+)\s*$", re.I)

def _words(text):
    """Unicode words: runs of letters and combining marks (Devanagari and Odia matras included). Digits, rupee
    signs and punctuation separate words and are dropped. U+200B is removed first."""
    out, cur = [], []
    for ch in text.replace(_ZW, "").lower():
        if unicodedata.category(ch)[0] in "LM": cur.append(ch)
        elif cur: out.append("".join(cur)); cur = []
    if cur: out.append("".join(cur))
    return [w for w in out if any(unicodedata.category(c)[0] == "L" for c in w)]

def _letters(w): return sum(1 for c in w if unicodedata.category(c)[0] == "L")

def _corpus():
    """Set of word tuples (length 1 to 3) that occur in the prototype or the seed story. A template slot such as
    {x} is a wildcard: it is removed, so a window may span it and match the literal words either side, which is
    what a rendered sentence with a number or name in that slot looks like. Each {p} slot is also filled with each
    seed party name, because the prototype renders the party name into that slot."""
    global _CORPUS
    if _CORPUS is None:
        raw = "".join(open(os.path.join(REPO, "design", "proposals", n), encoding="utf8").read() for n in ("prototype.html", "seed-story.json"))
        raw = re.sub(r"<[^>]+>", " ", raw)
        seed = json.loads(open(os.path.join(REPO, "design", "proposals", "seed-story.json"), encoding="utf8").read())
        names = [p["name"] for p in seed.get("parties", []) if p.get("name")]
        grams = set()
        for text in [raw] + [raw.replace("{p}", n) for n in names]:
            for seg in _PLACEHOLDER.sub("\n", text).split("\n"):
                w = _words(seg)
                for n in (1, 2, 3):
                    grams.update(tuple(w[i:i + n]) for i in range(len(w) - n + 1))
        _CORPUS = grams
    return _CORPUS

_TEMPLATES = None
def _templates():
    """Prototype strings that contain {slot}s, as word lists with None for each slot (3+ literal words only)."""
    global _TEMPLATES
    if _TEMPLATES is None:
        raw = open(os.path.join(REPO, "design", "proposals", "prototype.html"), encoding="utf8").read()
        out = []
        pat = r'"([^"\n]*\{[a-z]\}[^"\n]*)"' + r"|'([^'\n]*\{[a-z]\}[^'\n]*)'" + r"|`([^`\n]*\{[a-z]\}[^`\n]*)`"
        for m in re.finditer(pat, raw):
            t = []
            for i, seg in enumerate(_PLACEHOLDER.split(m.group(1) or m.group(2) or m.group(3))):
                if i: t.append(None)
                t.extend(_words(seg))
            while t and t[0] is None: t.pop(0)
            if sum(1 for w in t if w) >= 3: out.append(t)
        _TEMPLATES = out
    return _TEMPLATES

def _span(t, q, qi, ti=0):
    """End index in q if template t matches q from qi (each slot takes 0-4 words), else -1."""
    if ti == len(t): return qi
    if t[ti] is None:
        best = -1
        for k in range(5):
            if qi + k <= len(q): best = max(best, _span(t, q, qi + k, ti + 1))
        return best
    return _span(t, q, qi + 1, ti + 1) if qi < len(q) and q[qi] == t[ti] else -1

def _template_hit(words):
    """True if one filled-in template covers at least 60% of the quote's words."""
    for t in _templates():
        for i in range(len(words)):
            e = _span(t, words, i)
            if e > i and (e - i) / len(words) >= 0.6: return True
    return False

def verified(quote):
    """True if the quote is real prototype or story text, not the brief. Word-window match: at least 60% of the
    quote's consecutive 3-word windows must occur in the corpus. A quote under 3 words counts only if every word
    has 4+ letters and the whole phrase occurs in the corpus."""
    grams = _corpus()
    words = _words(_PLACEHOLDER.sub(" ", quote))
    if not words: return False
    if len(words) < 3: return all(_letters(w) >= 4 for w in words) and tuple(words) in grams
    wins = [tuple(words[i:i + 3]) for i in range(len(words) - 2)]
    return sum(w in grams for w in wins) / len(wins) >= 0.6 or _template_hit(words)

def _map_files(res, imgs):
    """If the model names a screen 'image N', save the Nth real file name sent with the request instead."""
    names = [os.path.basename(p) for p in imgs]
    def fix(name):
        m = _IMG_N.match(name or "")
        return names[int(m.group(1)) - 1] if m and 1 <= int(m.group(1)) <= len(names) else name
    for key in ("frictions", "objections"):
        for x in res.get(key, []): x["file"] = fix(x.get("file"))
    if "file" in res: res["file"] = fix(res["file"])
    return res

# Brief fact 9/10: out of scope for scoring. A candidate matching these is listed separately, never dropped silently.
OUT_OF_SCOPE = [("H13 draft copy", r"draft translation|not reviewed|मसौदा|ଡ୍ରାଫ୍ଟ"), ("H6 grievance officer", r"grievance officer|not yet published"),
                ("D-4 restore", r"bring it back|restor"), ("N3 Odia digits", r"odia digit"), ("D-1 sync stall", r"stuck waiting|sync.?stall"),
                ("O-5 add-only correction", r"only add|cannot reduce|can only add"), ("Premium preview", r"premium")]
def out_of_scope(c):
    text = (str(c[4]) + " " + str(c[5])).lower()
    for tag, rx in OUT_OF_SCOPE:
        if re.search(rx, text): return tag
    return None

def tally(a, out):
    L, tok = [f"# Round {a.round} LOCAL pre-screen (stage 1, decision 23) -- NOT the gate", "",
              f"Model: {a.model}. Synthetic and role-played by a 4B local model. No figure here is a gate result, a SUS score or a measurement of the design.",
              "Scope: English personas only. The Odia and Hindi personas are deferred to the Sonnet gate, because the 4B model verified 0/15 Odia quotes in the bake-off.",
              "Candidates at severity >= 3 must be checked on the PNG by the lead before they count.",
              "Round 7: English personas only (manager, lowvision, parlour, ca, gig). Odia/Hindi personas are deferred to the Sonnet gate: the 4B model verified 0 of 15 Odia quotes in the bake-off.", ""], [0, 0, 0]
    def addstats(d):
        s = d.get("_stats", {}); tok[0] += s.get("prompt_tokens") or 0; tok[1] += s.get("output_tokens") or 0; tok[2] += s.get("secs") or 0
    L += ["## Personas", "", "| Persona | J1-J14 (Y/D/N) | N10 N11 N12 | Beats old | Dealbreaker |", "|---|---|---|---|---|"]
    cands = []
    for short, _, _ in PERSONAS:
        d = os.path.join(out, "personas", short); js = sorted(glob.glob(os.path.join(d, "J*.json")), key=lambda p: int(re.sub(r"\D", "", os.path.basename(p))))
        if not js: continue
        row = []
        for p in js:
            x = json.load(open(p, encoding="utf8")); addstats(x); row.append(x["journey"] + ":" + x["result"])
            if x["result"] == "N": cands.append((4, short, x["journey"], x["file"], x["quote"], "not done: " + x["reason"], verified(x["quote"])))
            for fr in x["frictions"]:
                if fr["severity"] >= 3: cands.append((fr["severity"], short, x["journey"], fr["file"], fr["quote"], fr["what"], verified(fr["quote"])))
        fin = os.path.join(d, "FINAL.json")
        if os.path.exists(fin):
            F = json.load(open(fin, encoding="utf8")); addstats(F)
            L.append(f"| {short} | {' '.join(row)} | {F['issues']['N10']} {F['issues']['N11']} {F['issues']['N12']} | {F['beats_baseline']} | {F['dealbreaker'][:120]} |")
        else: L.append(f"| {short} | {' '.join(row)} | (pending) | | |")
    L += ["", "## Severity >= 3 candidates (personas), by journey", "", "| Sev | Persona | J | File | Quote | What | Quote on screen? |", "|---|---|---|---|---|---|---|"]
    oos = [(c, out_of_scope(c)) for c in cands]; keep = [c for c, t in oos if not t and c[6]]
    L.insert(len(L) - 2, f"{len(cands)} candidates; {sum(1 for c in cands if c[6])} with a quote found in the prototype text; "
             f"{sum(1 for _, t in oos if t)} match an out-of-scope item (listed at the end); **{len(keep)} go to the lead**.")
    for c in sorted(keep, key=lambda c: (c[2], -c[0])):
        L.append("| " + " | ".join(str(v).replace("|", "/")[:140] for v in c) + " |")
    L += ["", "### Not sent to the lead (unverified quote, or out of scope per brief facts 9-10)", "", "| Why | Sev | Persona | J | Quote | What |", "|---|---|---|---|---|---|"]
    for c, t in oos:
        if t or not c[6]: L.append("| " + " | ".join(str(v).replace("|", "/")[:100] for v in [t or "quote not on screen", c[0], c[1], c[2], c[4], c[5]]) + " |")
    for c in []: L.append("| " + " | ".join(str(v).replace("|", "/")[:140] for v in c) + " |")
    L += ["", "## Sharks", "", "| Shark | FI | Flow | Fundable | Sev>=3 objections (quote verified, in scope) |", "|---|---|---|---|---|"]
    for sh in SHARKS:
        d = os.path.join(out, "sharks", sh); gs = glob.glob(os.path.join(d, "g*.json"))
        if not gs: continue
        hi = []
        for p in gs:
            x = json.load(open(p, encoding="utf8")); addstats(x)
            hi += [f"{o['file']}: '{o['quote'][:60]}' {o['what'][:80]} ({o['severity']})" for o in x["objections"]
                   if o["severity"] >= 3 and verified(o["quote"]) and not out_of_scope((0, 0, 0, 0, o["quote"], o["what"]))]
        fin = os.path.join(d, "FINAL.json"); F = json.load(open(fin, encoding="utf8")) if os.path.exists(fin) else {}
        if F: addstats(F)
        L.append(f"| {sh} | {F.get('first_impression','')} | {F.get('flow','')} | {F.get('fundable_design','')} | {'<br>'.join(hi)[:600]} |")
    L += ["", "## Local compute (measured from Ollama's own counters)", "",
          f"Prompt tokens {tok[0]:,}; output tokens {tok[1]:,}; wall time {tok[2]/60:.1f} min. These ran on the local GPU and cost no Claude tokens."]
    p = os.path.join(out, "PRESCREEN.md"); open(p, "w", encoding="utf8").write("\n".join(L) + "\n"); print("wrote", p)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--round", required=True); ap.add_argument("--who", choices=["personas", "sharks"]); ap.add_argument("--tally", action="store_true")
    ap.add_argument("--only"); ap.add_argument("--model", default="qwen3.5:4b"); ap.add_argument("--ctx", type=int, default=16384); ap.add_argument("--tag", default=""); ap.add_argument("--journeys")
    a = ap.parse_args(); out = os.path.join(REPO, "design", "gate", "prescreen", f"round{a.round}{a.tag}")
    if a.who == "personas": run_personas(a, out)
    if a.who == "sharks": run_sharks(a, out)
    if a.tally or not a.who: tally(a, out)
