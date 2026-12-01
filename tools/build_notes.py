#!/usr/bin/env python3
"""Rebuild data/notes.js from data/notes.json.

Edit the JSON by hand (journeys, builds, craft routes, gold rules), then:

  python tools/build_notes.py

Import (python tools/import_roster.py) never overwrites notes.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NOTES_JSON = ROOT / "data" / "notes.json"
NOTES_JS = ROOT / "data" / "notes.js"


def main() -> int:
    if not NOTES_JSON.is_file():
        sys.exit(f"Missing {NOTES_JSON}")
    notes = json.loads(NOTES_JSON.read_text(encoding="utf-8"))
    required = ("builds", "routes", "crafts", "gold")
    missing = [k for k in required if k not in notes]
    if missing:
        sys.exit(f"notes.json missing keys: {', '.join(missing)}")
    body = json.dumps(notes, indent=2, ensure_ascii=False)
    NOTES_JS.write_text(
        "/* Hand notes for the Forever Armory. Edit data/notes.json, then run: python tools/build_notes.py */\n"
        f"const NOTES = {body};\n"
        "const BUILDS = NOTES.builds;\n"
        "const ROUTES = NOTES.routes;\n"
        "const PL = NOTES.crafts;\n",
        encoding="utf-8",
    )
    print(f"Wrote {NOTES_JS.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
