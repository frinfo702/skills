#!/usr/bin/env python3
"""Assemble one self-contained scratch page from an app shell and your content.

    python3 build.py <app> <content-file> [-o out.html] [--artifact] [--no-feedback]

<app>           one of the folders in ../apps (doc, runs, canvas, board, diff, form, tracker)
<content-file>  .html fragment for doc/canvas, .json for the data-driven apps
-o              output path (default: content path with .html, or .page.html if that collides)
--artifact      emit a body fragment for Claude's Artifact tool (it adds doctype/head itself)
--no-feedback   leave out the Agentation comment layer (smaller file, e.g. for quick checks)

The shell, kit CSS, app CSS/JS and the feedback bundle are inlined, so the
result opens from disk, in any browser, with no build step or server.
"""
import argparse
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
APPS = ROOT / "apps"
KIT = ROOT / "kit"


def die(msg: str) -> None:
    print(f"build.py: {msg}", file=sys.stderr)
    sys.exit(1)


def read(p: Path) -> str:
    return p.read_text(encoding="utf-8") if p.exists() else ""


def script_safe(text: str) -> str:
    # Keep inlined JSON/JS from closing the surrounding <script> early.
    return re.sub(r"</(script)", r"<\\/\1", text, flags=re.I)


def title_of(app: str, content: str) -> str:
    if app in {"doc", "canvas"}:
        m = re.search(r"<h1[^>]*>(.*?)</h1>", content, flags=re.S | re.I)
        if m:
            return html.unescape(re.sub(r"<[^>]+>", "", m.group(1))).strip()
        m = re.search(r'data-title="([^"]+)"', content)
        if m:
            return html.unescape(m.group(1))
        return "Scratch"
    try:
        return str(json.loads(content).get("title") or "Scratch")
    except Exception:
        return "Scratch"


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("app")
    ap.add_argument("content")
    ap.add_argument("-o", "--out")
    ap.add_argument("--artifact", action="store_true")
    ap.add_argument("--no-feedback", action="store_true")
    a = ap.parse_args()

    app_dir = APPS / a.app
    shell_path = app_dir / "shell.html"
    if not shell_path.exists():
        apps = ", ".join(sorted(p.name for p in APPS.iterdir() if (p / "shell.html").exists()))
        die(f"unknown app '{a.app}'. Available: {apps}")

    src = Path(a.content).expanduser().resolve()
    if not src.exists():
        die(f"content file not found: {src}")
    content = src.read_text(encoding="utf-8")

    is_json_app = "{{DATA}}" in read(shell_path)
    if is_json_app:
        try:
            json.loads(content)
        except json.JSONDecodeError as e:
            die(f"{src.name} is not valid JSON: line {e.lineno} col {e.colno}: {e.msg}")

    title = title_of(a.app, content)
    style = read(KIT / "base.css") + "\n" + read(app_dir / "app.css")
    script = read(KIT / "kit.js") + "\n" + read(app_dir / "app.js")
    feedback = "" if a.no_feedback else read(KIT / "feedback.js")

    body = read(KIT / "head.html") + read(shell_path)
    replacements = {
        "{{TITLE}}": html.escape(title),
        "{{APP}}": a.app,
        "{{SOURCE}}": html.escape(str(src)),
        "{{STYLE}}": style,
        "{{SCRIPT}}": script_safe(script),
        "{{FEEDBACK}}": f"<script>{script_safe(feedback)}</script>" if feedback else "",
        "{{DATA}}": script_safe(content) if is_json_app else "",
        "{{CONTENT}}": "" if is_json_app else content,
    }
    # Single pass so content that happens to contain "{{...}}" is left alone.
    body = re.sub(r"\{\{[A-Z]+\}\}", lambda m: replacements.get(m.group(0), m.group(0)), body)

    if not a.artifact:
        body = (
            '<!doctype html>\n<html lang="ja">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
            "</head>\n<body>\n" + body + "\n</body>\n</html>\n"
        )

    if a.out:
        out = Path(a.out).expanduser()
    else:
        out = src.with_suffix(".html")
        if out == src:
            out = src.with_suffix(".page.html")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(body, encoding="utf-8")
    print(out)


if __name__ == "__main__":
    main()
