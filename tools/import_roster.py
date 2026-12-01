#!/usr/bin/env python3
"""Import WoW: Forever addon saves into the Forever Armory roster.

Finds your SavedVariables (or uses WOW_SAVED), runs the scan, and writes:

  data/roster.json   canonical scan (open this, share this, diff this)
  data/roster.js     browser load for index.html
  index.html         market / bags prose refresh only

No AI required. Log out or /reload in game first so the addons have written.

Examples:
  python tools/import_roster.py
  python tools/import_roster.py --dry
  python tools/import_roster.py --ah
  set WOW_SAVED=D:\\WoW\\_forever_\\WTF\\Account\\YOU\\SavedVariables
  python tools/import_roster.py
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
REFRESH = ROOT / "tools" / "refresh.mjs"
ROSTER_JSON = ROOT / "data" / "roster.json"


def find_node() -> str:
    node = shutil.which("node")
    if node:
        return node
    for candidate in (
        Path(os.environ.get("PROGRAMFILES", r"C:\Program Files")) / "nodejs" / "node.exe",
        Path(os.environ.get("PROGRAMFILES(X86)", r"C:\Program Files (x86)")) / "nodejs" / "node.exe",
        Path.home() / "AppData" / "Local" / "Programs" / "nodejs" / "node.exe",
    ):
        if candidate.is_file():
            return str(candidate)
    sys.exit(
        "Node.js not found. Install it from https://nodejs.org/ "
        "(needed once; the heavy lifting still uses tools/refresh.mjs)."
    )


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Import Forever addon saves into data/roster.json for the Armory page."
    )
    parser.add_argument(
        "--dry",
        action="store_true",
        help="Print the scan without writing files.",
    )
    parser.add_argument(
        "--ah",
        action="store_true",
        help="Update auction prices only (no character rescan).",
    )
    parser.add_argument(
        "--saved",
        metavar="DIR",
        help="SavedVariables folder (overrides WOW_SAVED and auto-detect).",
    )
    args = parser.parse_args()

    if not REFRESH.is_file():
        sys.exit(f"Missing scanner: {REFRESH}")

    env = os.environ.copy()
    if args.saved:
        saved = Path(args.saved)
        if not saved.is_dir():
            sys.exit(f"SavedVariables folder not found: {saved}")
        env["WOW_SAVED"] = str(saved.resolve())

    cmd = [find_node(), str(REFRESH)]
    if args.dry:
        cmd.append("--dry")
    if args.ah:
        cmd.append("--ah")

    print("Forever Armory import")
    print(f"  root     {ROOT}")
    if env.get("WOW_SAVED"):
        print(f"  saves    {env['WOW_SAVED']}")
    else:
        print("  saves    auto-detect Forever SavedVariables")
    print()

    result = subprocess.run(cmd, cwd=str(ROOT), env=env)
    if result.returncode != 0:
        print()
        print("Import failed. Log out of WoW (or /reload) so addon saves are written, then retry.")
        return result.returncode

    if not args.dry and ROSTER_JSON.is_file():
        size = ROSTER_JSON.stat().st_size
        print()
        print(f"Roster ready: {ROSTER_JSON.relative_to(ROOT)} ({size:,} bytes)")
        print("Open index.html. If levels look stale, click Reset to scan values.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
