#!/usr/bin/env python3
"""Collect the state of tmornini/fusion-angle into site/data.json and README.md.

Usage: build.py <upstream-checkout>   (a clone of tmornini/fusion-angle with full history)

Reads only public sources: the GitHub API, the upstream git history and the
public status page. GITHUB_TOKEN, when set, raises the API rate limit.
"""
import glob
import hashlib
import json
import os
import random
import re
import shutil
import statistics
import subprocess
import sys
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

UPSTREAM = "tmornini/fusion-angle"
API = "https://api.github.com"
STATUS_URL = "https://fusionangle.com/status"
PAGES_URL = "https://b-rietz.github.io/fusion-angle/"
MAINTAINER = "tmornini"
UI_AUTHOR = "B-Rietz"
TIMEOUT_S = 20
GIT_TIMEOUT_S = 300
ATTEMPTS = 3
HISTORY_CAP = 600  # TODO.md commits to walk

# The app's own stylesheets, copied in this order into site/assets/fa.css at
# every build, so the dashboard wears the design system as Tom changes it.
STYLE_FILES = ["tokens", "palette", "fonts", "base", "components-badges",
               "components-buttons", "components-cards", "components-inputs",
               "components-tables", "components-layout-helpers", "components-dialog",
               "layout", "utilities", "responsive"]
ASSET_EXTENSIONS = (".woff2", ".png", ".svg", ".ico")


def now_utc():
    return datetime.now(timezone.utc)


def iso(dt):
    return dt.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def parse_iso(s):
    return datetime.fromisoformat(s.replace("Z", "+00:00"))


def http_get(url, headers, as_text=False):
    """GET with a timeout; retries only transient failures (5xx, network)."""
    last = None
    for attempt in range(ATTEMPTS):
        try:
            req = urllib.request.Request(url, headers=headers)
            with urllib.request.urlopen(req, timeout=TIMEOUT_S) as resp:
                body = resp.read()
            return body.decode("utf-8", "replace") if as_text else json.loads(body)
        except urllib.error.HTTPError as e:
            if e.code < 500:
                raise
            last = e
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            last = e
        if attempt < ATTEMPTS - 1:
            time.sleep(2 ** attempt + random.random())
    raise RuntimeError(f"GET {url} failed after {ATTEMPTS} attempts: {last}")


def gh_headers():
    h = {"Accept": "application/vnd.github+json", "User-Agent": "fusion-angle-dashboard"}
    token = os.environ.get("GITHUB_TOKEN")
    if token:
        h["Authorization"] = f"Bearer {token}"
    return h


def gh(path):
    return http_get(f"{API}{path}", gh_headers())


def git(repo, *args, check=True):
    r = subprocess.run(["git", "-C", repo, *args], capture_output=True, text=True, timeout=GIT_TIMEOUT_S)
    if check and r.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)}: {r.stderr.strip()}")
    return r.stdout.strip() if r.returncode == 0 else None


# ---------------------------------------------------------------- pull requests

SHOT_RE = re.compile(r"!\[([^\]]*)\]\((https://raw\.githubusercontent\.com/[^)\s]+\.(?:png|jpe?g|gif|webp))\)", re.I)
ITEM_REF_RE = re.compile(r"\bitems?\s+(\d+[a-z]?)\b", re.I)


def review_decision(reviews, author):
    latest = {}
    for r in reviews:
        who = (r.get("user") or {}).get("login")
        if not who or who == author or r.get("state") in (None, "COMMENTED", "PENDING"):
            continue
        latest[who] = r["state"]
    states = set(latest.values())
    if "CHANGES_REQUESTED" in states:
        return "changes_requested"
    if "APPROVED" in states:
        return "approved"
    return "none"


def screenshots(body):
    shots = [{"label": m.group(1) or "Screenshot", "url": m.group(2)} for m in SHOT_RE.finditer(body or "")]
    after = [s for s in shots if re.search(r"after|open", s["label"], re.I)]
    return (after or shots)[:1], shots[:8]


def pr_record(p, detail, files, reviews, body):
    author = p["user"]["login"]
    created = parse_iso(p["created_at"])
    age_days = (now_utc() - created).total_seconds() / 86400
    decision = review_decision(reviews, author)
    first_shot, all_shots = screenshots(body)
    state = detail.get("mergeable_state") or "unknown"
    blocked = []
    if p.get("draft"):
        blocked.append("draft")
    if state in ("dirty", "conflicting"):
        blocked.append("conflicts with master")
    if decision == "changes_requested":
        blocked.append("changes requested")
    group = "needs_author" if blocked else "needs_maintainer"
    return {
        "number": p["number"],
        "title": p["title"],
        "url": p["html_url"],
        "author": author,
        "branch": p["head"]["ref"],
        "draft": bool(p.get("draft")),
        "created_at": iso(created),
        "updated_at": p["updated_at"],
        "age_days": round(age_days, 1),
        "review": decision,
        "mergeable_state": state,
        "comments": int(detail.get("comments", 0)) + int(detail.get("review_comments", 0)),
        "files": files,
        "blocked_by": blocked,
        "group": group,
        "screenshot": first_shot,
        "screenshots": all_shots,
        "todo_refs": sorted(set(ITEM_REF_RE.findall(body or "")), key=item_key),
        "additions": detail.get("additions", 0),
        "deletions": detail.get("deletions", 0),
    }


def fetch_open_prs():
    out = []
    for p in gh(f"/repos/{UPSTREAM}/pulls?state=open&per_page=100"):
        n = p["number"]
        detail = gh(f"/repos/{UPSTREAM}/pulls/{n}")
        files = [f["filename"] for f in gh(f"/repos/{UPSTREAM}/pulls/{n}/files?per_page=100")]
        reviews = gh(f"/repos/{UPSTREAM}/pulls/{n}/reviews?per_page=100")
        out.append(pr_record(p, detail, files, reviews, detail.get("body")))
    out.sort(key=lambda r: r["created_at"])
    return out


def fetch_merged_prs(limit=20):
    closed = gh(f"/repos/{UPSTREAM}/pulls?state=closed&sort=updated&direction=desc&per_page=60")
    merged = [p for p in closed if p.get("merged_at")]
    merged.sort(key=lambda p: p["merged_at"], reverse=True)
    return [{
        "number": p["number"], "title": p["title"], "url": p["html_url"],
        "author": p["user"]["login"], "merged_at": p["merged_at"],
        "merge_sha": p.get("merge_commit_sha"),
    } for p in merged[:limit]]


def age_tints(prs):
    """Dan's rule, as PR #91 applies it in the Workbox: amber past the mean age plus one
    standard deviation, red past two. With too little history, fixed days instead."""
    ages = [p["age_days"] for p in prs]
    if len(ages) >= 5:
        mean, sd = statistics.mean(ages), statistics.pstdev(ages)
        rule = f"usual wait {mean:.1f}d; amber past {mean + sd:.1f}d, red past {mean + 2 * sd:.1f}d"
        for p in prs:
            p["age_tint"] = "hot" if p["age_days"] > mean + 2 * sd else "warm" if p["age_days"] > mean + sd else "usual"
        return {"mode": "statistical", "mean_days": round(mean, 1), "sd_days": round(sd, 1), "rule": rule}
    for p in prs:
        p["age_tint"] = "hot" if p["age_days"] > 30 else "warm" if p["age_days"] > 14 else "usual"
    return {"mode": "fixed", "rule": "too few open pull requests to compare; amber after 14 days, red after 30"}


# ---------------------------------------------------------------- status page and drops

def fetch_status():
    html = http_get(STATUS_URL, {"User-Agent": "fusion-angle-dashboard"}, as_text=True)
    hashes = re.findall(r"\b[0-9a-f]{40}\b", html)
    tone = re.search(r'data-tone="([a-z]+)"', html)
    text = re.sub(r"<[^>]+>", " ", html)
    if tone:
        up = tone.group(1) == "success"
    else:
        up = bool(re.search(r">\s*UP\s*<", html)) or None
    return {"url": STATUS_URL, "up": up, "tone": tone.group(1) if tone else None,
            "deployed_sha": hashes[0] if hashes else None, "listed": hashes[:11]}


def commit_info(repo, sha):
    out = git(repo, "show", "-s", "--format=%H%x09%cI%x09%s", sha, check=False)
    if not out:
        return None
    h, date, subject = out.split("\t", 2)
    return {"sha": h, "short": h[:8], "date": date, "subject": subject}


def drops(repo, deployed, limit=12):
    rows = []
    for line in git(repo, "log", f"-{limit}", "--format=%H%x09%cI%x09%s", "origin/master").splitlines():
        h, date, subject = line.split("\t", 2)
        live = bool(deployed) and git(repo, "merge-base", "--is-ancestor", h, deployed, check=False) is not None
        rows.append({"sha": h, "short": h[:8], "date": date, "subject": subject, "deployed": live})
    return rows


def undeployed(repo, deployed):
    if not deployed or commit_info(repo, deployed) is None:
        return None
    out = git(repo, "log", "--format=%H%x09%cI%x09%s", f"{deployed}..origin/master")
    return [dict(zip(("sha", "date", "subject"), l.split("\t", 2))) for l in out.splitlines() if l]


# ---------------------------------------------------------------- conflict radar

def radar(repo, prs):
    rows = []
    for p in prs:
        n = p["number"]
        git(repo, "fetch", "-q", "origin", f"+refs/pull/{n}/head:refs/remotes/pr/{n}")
        base = git(repo, "merge-base", f"refs/remotes/pr/{n}", "origin/master", check=False)
        if not base:
            rows.append({"number": n, "title": p["title"], "url": p["url"], "error": "no merge base"})
            continue
        ahead = int(git(repo, "rev-list", "--count", f"{base}..origin/master"))
        master_files = set(git(repo, "diff", "--name-only", base, "origin/master").splitlines())
        overlap = sorted(set(p["files"]) & master_files)
        rows.append({
            "number": n, "title": p["title"], "url": p["url"], "author": p["author"],
            "base_short": base[:8], "master_ahead": ahead, "master_files": len(master_files),
            "overlap": overlap, "mergeable_state": p["mergeable_state"],
        })
    rows.sort(key=lambda r: (-len(r.get("overlap", [])), -r.get("master_ahead", 0), r["number"]))
    return rows


# ---------------------------------------------------------------- TODO.md roadmap

ITEM_RE = re.compile(r"^- \*\*(\d+[a-z]?)\.\*\*\s*(.*)$")
SKIP_SECTIONS = ("Sequencing", "Close protocol")


def item_key(i):
    m = re.match(r"(\d+)([a-z]?)", i)
    return (int(m.group(1)), m.group(2)) if m else (9999, i)


def title_of(text):
    text = re.sub(r"\s+", " ", text).strip()
    for sep in (" — ", " - ", ": ", ". "):
        if sep in text:
            text = text.split(sep, 1)[0]
            break
    text = text.rstrip(" .:—-")
    return text if len(text) <= 90 else text[:87].rstrip() + "…"


def parse_todo(text):
    items, section, current = [], None, None
    for line in text.splitlines():
        m = re.match(r"^## (.+)", line)
        if m:
            section, current = m.group(1).strip(), None
            continue
        m = ITEM_RE.match(line)
        if m and section and not section.startswith(SKIP_SECTIONS):
            current = {"id": m.group(1), "section": section, "raw": m.group(2)}
            items.append(current)
            continue
        if current is not None:
            if line.startswith("  ") and line.strip():
                current["raw"] += " " + line.strip()
            else:
                current = None
    for it in items:
        raw = it.pop("raw")
        it["title"] = title_of(raw)
        it["body"] = re.sub(r"\s+", " ", raw).strip()[:700]
    return items


def todo(repo, open_prs):
    current = parse_todo(git(repo, "show", "origin/master:TODO.md"))
    present = {i["id"] for i in current}
    history = git(repo, "log", f"-{HISTORY_CAP}", "--format=%H%x09%cI", "--reverse", "origin/master", "--", "TODO.md").splitlines()
    seen, shipped, prev_ids = {}, {}, set()
    for line in history:
        sha, date = line.split("\t")
        text = git(repo, "show", f"{sha}:TODO.md", check=False)
        if text is None:
            continue
        ids = {}
        for it in parse_todo(text):
            ids[it["id"]] = it
        for i, it in ids.items():
            seen[i] = it
            shipped.pop(i, None)
        for i in prev_ids - set(ids):
            shipped[i] = {"id": i, "title": seen[i]["title"], "section": seen[i]["section"],
                          "left_at": date, "left_in": sha[:8]}
        prev_ids = set(ids)
    current_titles = {i["title"][:40] for i in current}  # a renumbered item is not a shipped one
    shipped_rows = sorted((v for k, v in shipped.items() if k not in present and v["title"][:40] not in current_titles),
                          key=lambda r: r["left_at"], reverse=True)
    refs = {}
    for p in open_prs:
        for r in p["todo_refs"]:
            refs.setdefault(r, []).append(p["number"])
    for it in current:
        it["open_prs"] = refs.get(it["id"], [])
    sections = []
    for it in current:
        if not sections or sections[-1]["name"] != it["section"]:
            sections.append({"name": it["section"], "count": 0})
        sections[-1]["count"] += 1
    first = sections[0]["name"] if sections else None
    return {
        "sections": sections,
        "critical": [i for i in current if i["section"] == first],
        "shipped": shipped_rows[:25],
        "total_current": len(current),
        "history_commits": len(history),
    }


# ---------------------------------------------------------------- the app's look

def copy_assets(repo, here):
    """Copy the app's stylesheets, fonts and marks into site/assets/."""
    out = os.path.join(here, "site", "assets")
    os.makedirs(out, exist_ok=True)
    parts = []
    for name in STYLE_FILES:
        path = os.path.join(repo, "web-app", "app", "styles", f"{name}.css")
        with open(path) as f:
            parts.append(f"/* ---- {name}.css, copied from {UPSTREAM} at build ---- */\n{f.read()}")
    with open(os.path.join(out, "fa.css"), "w") as f:
        f.write("\n".join(parts))
    for path in glob.glob(os.path.join(repo, "web-app", "assets", "*")):
        if path.endswith(ASSET_EXTENSIONS):
            shutil.copy(path, out)


VERSIONED = ("app.js", "dashboard.css", "assets/fa.css")


def version_links(here):
    """Stamp each script and stylesheet link with a hash of its content, so a
    browser holding a cached copy fetches the new one whenever it changes.
    The stamped index.html is published but never committed."""
    site = os.path.join(here, "site")
    path = os.path.join(site, "index.html")
    with open(path) as f:
        html = f.read()
    for name in VERSIONED:
        with open(os.path.join(site, name), "rb") as f:
            stamp = hashlib.sha256(f.read()).hexdigest()[:10]
        html, n = re.subn(rf'(["\']){re.escape(name)}(\?v=[0-9a-f]*)?(["\'])', rf"\g<1>{name}?v={stamp}\g<3>", html)
        if n == 0:
            raise RuntimeError(f"index.html does not link {name}")
    with open(path, "w") as f:
        f.write(html)


# ---------------------------------------------------------------- README

def readme(data):
    d, prs, dep = data, data["prs"], data["deploy"]
    g = prs["groups"]
    L = ["# Fusion Angle: drops and pull requests", "",
         f"A read-only dashboard of [{UPSTREAM}](https://github.com/{UPSTREAM}): what is waiting on whom, what merged, and what the",
         f"[status page]({STATUS_URL}) says is live. Refreshed every 30 minutes by this branch's Action; the page at",
         f"<{PAGES_URL}> shows the time of the last refresh. Everything here is already public.", ""]
    L += ["## Pull requests", "", "| # | Title | Who | Waiting | State |", "|---|---|---|---|---|"]
    for name, key in (("Needs Tom", "needs_maintainer"), ("Needs the author", "needs_author")):
        for p in g[key]:
            who = p["author"]
            why = ", ".join(p["blocked_by"]) or "review"
            L.append(f"| [{p['number']}]({p['url']}) | {p['title']} | {who} | {p['age_days']:.0f} d | {name}: {why} |")
    for p in dep["waiting_prs"]:
        L.append(f"| [{p['number']}]({p['url']}) | {p['title']} | {p['author']} | merged | Waiting on deploy |")
    L += ["", "## Deploy", ""]
    if dep["deployed"]:
        L.append(f"- Live: `{dep['deployed']['short']}` {dep['deployed']['subject']} ({dep['deployed']['date'][:10]}), status page says {'UP' if dep['up'] else 'DOWN'}.")
    else:
        L.append("- Live commit unknown: the status page could not be read or its hash is not on master.")
    n = len(dep["undeployed"] or [])
    L.append(f"- Merged but not deployed: {n} commit{'s' if n != 1 else ''}." if dep["undeployed"] is not None else "- Merged but not deployed: unknown.")
    t = data["todo"]
    L += ["", "## Roadmap (TODO.md)", "", f"{t['total_current']} numbered items remain; " + ", ".join(f"{s['count']} under {s['name']}" for s in t["sections"]) + ".", ""]
    for it in t["critical"][:6]:
        L.append(f"- **{it['id']}.** {it['title']}" + (f" (open PR {', '.join('#' + str(x) for x in it['open_prs'])})" if it["open_prs"] else ""))
    if t["shipped"]:
        L += ["", "Left the file most recently: " + "; ".join(f"**{s['id']}.** {s['title']} ({s['left_at'][:10]})" for s in t["shipped"][:3]) + "."]
    L += ["", "## Conflict radar", ""]
    hot = [r for r in data["radar"] if r.get("overlap")]
    if not hot:
        ahead = max((r.get("master_ahead", 0) for r in data["radar"]), default=0)
        L.append("Master has not moved since any open branch was cut; nothing to rebase." if ahead == 0 else "No open pull request touches a file master changed since it branched.")
    else:
        L += ["| # | Files master also changed |", "|---|---|"]
        L += [f"| [{r['number']}]({r['url']}) | {', '.join(r['overlap'])} |" for r in hot]
    L += ["", "---", "", "Built by `build.py` from the GitHub API, the upstream git history and the status page; the page is `site/`."]
    return "\n".join(L) + "\n"


# ---------------------------------------------------------------- main

def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    repo = sys.argv[1]
    git(repo, "fetch", "-q", "origin", "master")
    git(repo, "update-ref", "refs/remotes/origin/master", "FETCH_HEAD")

    open_prs = fetch_open_prs()
    stats = age_tints(open_prs)
    merged = fetch_merged_prs()
    status = fetch_status()
    deployed = commit_info(repo, status["deployed_sha"]) if status["deployed_sha"] else None
    behind = undeployed(repo, status["deployed_sha"])
    waiting, live = [], []
    for p in merged:
        if behind is None or not p["merge_sha"] or commit_info(repo, p["merge_sha"]) is None:
            live.append(p)
        elif git(repo, "merge-base", "--is-ancestor", p["merge_sha"], status["deployed_sha"], check=False) is None:
            waiting.append(p)
        else:
            live.append(p)
    groups = {k: [p for p in open_prs if p["group"] == k] for k in ("needs_maintainer", "needs_author")}
    master = commit_info(repo, "origin/master")

    data = {
        "generated_at": iso(now_utc()),
        "upstream": {"repo": UPSTREAM, "url": f"https://github.com/{UPSTREAM}", "master": master},
        "prs": {"open": open_prs, "groups": groups, "age": stats},
        "deploy": {"status_url": STATUS_URL, "up": status["up"], "tone": status["tone"], "deployed": deployed,
                   "undeployed": behind, "waiting_prs": waiting, "live_prs": live[:10], "drops": drops(repo, status["deployed_sha"])},
        "radar": radar(repo, open_prs),
        "todo": todo(repo, open_prs),
    }
    here = os.path.dirname(os.path.abspath(__file__))
    copy_assets(repo, here)
    version_links(here)
    with open(os.path.join(here, "site", "data.json"), "w") as f:
        json.dump(data, f, indent=1)
    with open(os.path.join(here, "README.md"), "w") as f:
        f.write(readme(data))
    print(f"ok: {len(open_prs)} open PRs, {len(waiting)} waiting on deploy, {data['todo']['total_current']} TODO items")


if __name__ == "__main__":
    main()
