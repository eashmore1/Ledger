"""Builds script-A.json for generate_voice.py from the ElevenLabs takes in lines.json."""
import json, os
here = os.path.dirname(os.path.abspath(__file__))
EL = "assets/audio/el/ledger-slap"
spec = json.load(open(os.path.join(here, "lines.json")))
GAP = {"huh": 0.45, "exam": 0.12, "defend": 0.22, "intro": 0.1, "wait": 0.22, "start": 0.12, "fine": 0.28, "brand": 0.3, "cta": 0.22}
lines = []
for ln in spec["lines"]:
    x = {"id": ln["id"], "who": ln["who"], "scene": ln["id"], "text": ln["text"], "file": f"{EL}/{ln['id']}.wav", "max_pause": 0.3}
    if "screen" in ln: x["screen"] = ln["screen"]
    if ln["id"] in GAP: x["gap"] = GAP[ln["id"]]
    if ln["id"] == "hook": x["lead"] = 0.5
    lines.append(x)
json.dump({"engine": "files", "voice": "elevenlabs", "lines": lines}, open(os.path.join(here, "script-A.json"), "w"), indent=1)
print("wrote script-A.json")
