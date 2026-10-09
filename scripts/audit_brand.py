#!/usr/bin/env python3
"""Check the independent repositories for inherited brand names and domains.

Git history, dependencies, generated output and runtime logs are excluded.
Only paths are reported; file contents and local secrets are never printed.
"""
from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent
LEGACY_BRAND = re.compile(r"digital(?:[\s_-]|%20)*edify", re.I)
EXCLUDED_DIRS = {".git", "node_modules", ".next", "dist", "out", ".vercel"}
GENERATED_SUFFIXES = {".log", ".tsbuildinfo", ".pdf", ".png", ".jpg", ".jpeg", ".webp", ".avif", ".ico", ".woff", ".woff2", ".ttf"}

def main():
    findings = []
    checked = 0
    for name in (".",):
        repo = ROOT / name
        for path in repo.rglob("*"):
            relative = path.relative_to(ROOT)
            if any(part in EXCLUDED_DIRS for part in relative.parts) or not path.is_file():
                continue
            if LEGACY_BRAND.search(str(relative)):
                findings.append(str(relative))
                continue
            if path.suffix in GENERATED_SUFFIXES:
                continue
            try:
                content = path.read_text()
            except UnicodeError:
                continue
            checked += 1
            if LEGACY_BRAND.search(content):
                findings.append(str(relative))
    if findings:
        print("Brand audit failed:\n" + "\n".join(findings))
        return 1
    print(f"Edify Nuva brand audit passed: {checked} source, configuration and documentation files; no inherited brand references.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
