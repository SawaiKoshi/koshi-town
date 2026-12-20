"""Write prototype/omachido-history.js: the「開発の過程」list of おまちどう for PISOLA's tablet (#33).

Everything comes from the public repository SawaiKoshi/omachi-do, read with the GitHub CLI (gh),
which only reads. Titles, states and dates are copied as they are written there; nothing is
summarised or reworded. Each entry keeps the address of its source on GitHub.

    python prototype/review/omachido_history.py [commit]    (default: the commit the screens came from)

- ADR: docs/adr/ADR-*.md at the commit. Its heading「# ADR-番号: 判断名」and its「状態」and「記録日」(or「日付」) lines.
- 設計メモ: the first heading of each docs/design/*.md at the commit.
- PR: the pull requests whose merge commit is in the commit's history, with their titles and merge
  dates (UTC).
  The PRs about the AI team's way of working are listed apart (TEAM_PRS, chosen by the owner).
- 進行中: the pull requests and issues open on the day this script runs.
- Numbers: commits reachable from the commit, ADRs, design notes, merged PRs.
"""
import json
import re
import subprocess
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

REPO = "SawaiKoshi/omachi-do"
WEB = f"https://github.com/{REPO}"
COMMIT = sys.argv[1] if len(sys.argv) > 1 else "54dd5d1"
# The PRs about how the AI team works, shown under their own heading (#33, the owner's choice).
TEAM_PRS = {10, 11, 13, 18, 21, 23}
out = Path(__file__).resolve().parent.parent / "omachido-history.js"


def gh(*args):
    return subprocess.run(["gh", *args], check=True, capture_output=True, encoding="utf-8").stdout


def gh_json(*args):
    return json.loads(gh(*args))


def raw(path, sha):
    return gh("api", f"repos/{REPO}/contents/{path}?ref={sha}", "-H", "Accept: application/vnd.github.raw")


def line(text, name):
    """The value of a「- 状態: …」or「- **記録日:** …」line, as written."""
    match = re.search(rf"^- (?:\*\*)?{name}:(?:\*\*)?\s*(.+)$", text, re.M)
    return match.group(1).strip() if match else None


commit = gh_json("api", f"repos/{REPO}/commits/{COMMIT}")
sha = commit["sha"]
committed = commit["commit"]["committer"]["date"]  # e.g. 2026-12-04T19:01:22Z
history = gh("api", f"repos/{REPO}/commits?sha={sha}&per_page=100", "--paginate", "--jq", ".[].sha").split()
tree = gh_json("api", f"repos/{REPO}/git/trees/{sha}?recursive=1")["tree"]
paths = sorted(item["path"] for item in tree if item["type"] == "blob")

adrs = []
for path in paths:
    if not re.fullmatch(r"docs/adr/ADR-\d{4}\.md", path):
        continue
    text = raw(path, sha)
    heading = re.match(r"# (ADR-\d{4}): (.+)", text)
    assert heading, f"{path}: no「# ADR-番号: 判断名」heading"
    # The date line is「記録日」in most ADRs and「日付」in 0002–0005; its own word is kept.
    label = "記録日" if line(text, "記録日") else "日付" if line(text, "日付") else None
    adrs.append({"number": heading.group(1), "title": heading.group(2).strip(), "status": line(text, "状態"),
                 "date_label": label, "date": label and line(text, label), "url": f"{WEB}/blob/{sha}/{path}"})

design = []
for path in paths:
    if not re.fullmatch(r"docs/design/[^/]+\.md", path):
        continue
    heading = re.search(r"^# (.+)$", raw(path, sha), re.M)
    assert heading, f"{path}: no heading"
    design.append({"title": heading.group(1).strip(), "path": path, "url": f"{WEB}/blob/{sha}/{path}"})

pulls = gh_json("pr", "list", "-R", REPO, "--state", "all", "--limit", "500",
                "--json", "number,title,state,mergedAt,mergeCommit,url")
merged = sorted((p for p in pulls if p["mergedAt"] and (p["mergeCommit"] or {}).get("oid") in history),
                key=lambda p: p["number"])
entry = lambda p: {"number": p["number"], "title": p["title"], "merged": p["mergedAt"][:10], "url": p["url"]}
issues = gh_json("issue", "list", "-R", REPO, "--state", "open", "--limit", "500", "--json", "number,title,url")
open_items = sorted([{"kind": "PR", "number": p["number"], "title": p["title"], "url": p["url"]}
                     for p in pulls if p["state"] == "OPEN"]
                    + [{"kind": "Issue", "number": i["number"], "title": i["title"], "url": i["url"]} for i in issues],
                    key=lambda item: item["number"])
commits = len(history)

data = {
    "repo": REPO, "url": WEB, "commit": sha, "committed": committed[:10],
    # The day the open PRs and issues were read (Japan time).
    "fetched": datetime.now(timezone(timedelta(hours=9))).strftime("%Y-%m-%d"),
    "counts": {
        "commits": {"value": commits, "url": f"{WEB}/commits/{sha}"},
        "adrs": {"value": len(adrs), "url": f"{WEB}/tree/{sha}/docs/adr"},
        "design": {"value": len(design), "url": f"{WEB}/tree/{sha}/docs/design"},
        "merged": {"value": len(merged), "url": f"{WEB}/pulls?q=is%3Apr+is%3Amerged"},
    },
    "adrs": adrs,
    "design": design,
    "product_prs": [entry(p) for p in merged if p["number"] not in TEAM_PRS],
    "team_prs": [entry(p) for p in merged if p["number"] in TEAM_PRS],
    "open": open_items,
}
for value in json.dumps(data, ensure_ascii=False).split('"'):
    if value.startswith("https://"):
        assert value.startswith(WEB + "/") or value == WEB, f"not a link to {REPO}: {value}"
# The titles are other people's text and this file goes inside a <script> of review/walk.html:
# every "<" becomes its six-character JSON escape (backslash, u, 003c; the same character to
# JavaScript), so no "</script>" or "<!--" can end
# or bend that script. The JSON has no "<" outside its strings.
body = json.dumps(data, ensure_ascii=False, indent=1).replace("<", "\\u003c")
assert "<" not in body
out.write_text(
    "// Generated by prototype/review/omachido_history.py from the public SawaiKoshi/omachi-do. Do not edit.\n"
    f"// The「開発の過程」list on PISOLA's tablet (#33). Every text is copied as written there.\n"
    f"window.omachidoHistory = {body};\n",
    encoding="utf-8", newline="\n")
print(f"{out.name}: {len(adrs)} ADR, {len(design)} design notes, {len(merged)} merged PRs, "
      f"{len(open_items)} open, {commits} commits up to {sha[:7]}")
