(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MAINTAINER = "tmornini", UI_AUTHOR = "B-Rietz";

  const rel = (iso) => {
    if (!iso) return "";
    const s = (Date.now() - new Date(iso).getTime()) / 1000;
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800], ["day", 86400], ["hour", 3600], ["minute", 60]];
    for (const [name, secs] of units) {
      const n = Math.floor(s / secs);
      if (n >= 1) return `${n} ${name}${n === 1 ? "" : "s"} ago`;
    }
    return "just now";
  };
  const local = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
  const days = (d) => `${Math.round(d)} d`;
  const who = (login) => login === UI_AUTHOR ? "Brittany" : login === MAINTAINER ? "Tom" : login;

  const stateChip = (p) => {
    if (p.draft) return `<span class="chip" data-tone="warning">draft</span>`;
    if (p.mergeable_state === "dirty" || p.mergeable_state === "conflicting") return `<span class="chip" data-tone="danger">conflicts</span>`;
    if (p.review === "changes_requested") return `<span class="chip" data-tone="warning">changes requested</span>`;
    if (p.review === "approved") return `<span class="chip" data-tone="success">approved</span>`;
    if (p.mergeable_state === "clean") return `<span class="chip">merges cleanly</span>`;
    return `<span class="chip">${esc(p.mergeable_state)}</span>`;
  };

  const prRow = (p) => `
    <li class="row">
      <a class="num" href="${esc(p.url)}">#${p.number}</a>
      <a class="title" href="${esc(p.url)}">${esc(p.title)}</a>
      <span class="age" data-tint="${esc(p.age_tint)}" title="opened ${local(p.created_at)}">${days(p.age_days)}</span>
      ${p.screenshot?.[0] ? `<a href="${esc(p.url)}"><img class="thumb" loading="lazy" alt="${esc(p.screenshot[0].label)} screenshot" src="${esc(p.screenshot[0].url)}"></a>` : ""}
      <span class="meta">${stateChip(p)}<span>${esc(who(p.author))}</span><span>${p.files.length} file${p.files.length === 1 ? "" : "s"}</span>${p.comments ? `<span>${p.comments} comment${p.comments === 1 ? "" : "s"}</span>` : ""}${p.todo_refs.length ? `<span>TODO ${p.todo_refs.map(esc).join(", ")}</span>` : ""}</span>
    </li>`;
  const mergedRow = (p) => `
    <li class="row">
      <a class="num" href="${esc(p.url)}">#${p.number}</a>
      <a class="title" href="${esc(p.url)}">${esc(p.title)}</a>
      <span class="age" title="merged ${local(p.merged_at)}">${esc(rel(p.merged_at))}</span>
      <span class="meta"><span>${esc(who(p.author))}</span></span>
    </li>`;
  const group = (name, rows, empty) => `
    <div class="group">
      <div class="group-head"><h3>${esc(name)}</h3><span class="count">${rows.length}</span></div>
      ${rows.length ? `<ul class="rows">${rows.join("")}</ul>` : `<p class="empty">${esc(empty)}</p>`}
    </div>`;

  const render = (d) => {
    const dep = d.deploy, g = d.prs.groups;
    $("top-facts").innerHTML = [
      dep.up === null ? `<span class="pill" data-tone="muted">status unknown</span>` : `<span class="pill" data-tone="${dep.up ? "success" : "danger"}"><span class="dot"></span>${dep.up ? "UP" : "DOWN"}</span>`,
      `<span class="pill" data-tone="info">master <span class="mono">${esc(d.upstream.master?.short)}</span></span>`,
      `<span class="pill" data-tone="${g.needs_maintainer.length ? "warning" : "muted"}">${g.needs_maintainer.length} waiting on Tom</span>`,
      `<span class="pill" data-tone="${(dep.undeployed?.length ?? 0) ? "warning" : "muted"}">${dep.undeployed == null ? "deploy gap unknown" : `${dep.undeployed.length} merged, not deployed`}</span>`,
    ].join("");

    // Pull requests as a workbox
    $("age-rule").textContent = d.prs.age.rule;
    const authorsBlocked = [...new Set(g.needs_author.map((p) => who(p.author)))];
    $("pr-groups").innerHTML =
      group("Needs Tom", g.needs_maintainer.map(prRow), "Nothing waiting on review.") +
      group(authorsBlocked.length === 1 ? `Needs ${authorsBlocked[0]}` : "Needs the author", g.needs_author.map(prRow), "No pull request is blocked by conflicts, a draft state or requested changes.") +
      group("Waiting on deploy", dep.waiting_prs.map(mergedRow), dep.undeployed == null ? "Unknown: the live commit could not be read." : "Everything merged is live.") +
      group("Live lately", dep.live_prs.slice(0, 5).map(mergedRow), "No merged pull requests found.");

    // Deploy
    const live = dep.deployed;
    $("deploy-live").innerHTML = live
      ? `<div class="live"><span class="pill" data-tone="${dep.up ? "success" : "danger"}"><span class="dot"></span>${dep.up ? "UP" : "DOWN"}</span><span class="mono">${esc(live.short)}</span><span class="big">${esc(live.subject)}</span><span class="when">deployed commit from ${esc(rel(live.date))} (${esc(local(live.date))})</span></div>`
      : `<p class="empty">The status page could not be read, or its commit is not on master.</p>`;
    $("deploy-undeployed").innerHTML = dep.undeployed == null
      ? `<p class="empty">Unknown.</p>`
      : dep.undeployed.length
        ? `<ol class="drops">${dep.undeployed.map((c) => `<li><span class="dot" data-live="false"></span><span class="mono">${esc(c.sha.slice(0, 8))}</span><span class="subject">${esc(c.subject)}</span><span class="when">${esc(rel(c.date))}</span></li>`).join("")}</ol>`
        : `<p class="empty">None. Master and the live site are the same commit.</p>`;
    $("drops").innerHTML = dep.drops.map((c) => `<li><span class="dot" data-live="${c.deployed}" title="${c.deployed ? "live" : "not deployed"}"></span><a class="mono" href="${esc(d.upstream.url)}/commit/${esc(c.sha)}">${esc(c.short)}</a><span class="subject">${esc(c.subject)}</span><span class="when" title="${esc(local(c.date))}">${esc(rel(c.date))}</span></li>`).join("");

    // Roadmap
    const t = d.todo;
    $("todo-counts").innerHTML = t.sections.map((s) => `<span class="pill" data-tone="muted">${s.count} ${esc(s.name.toLowerCase())}</span>`).join("");
    if (t.sections[0]) $("todo-critical-head").textContent = t.sections[0].name;
    $("todo-critical").innerHTML = t.critical.map((i) => `<li><span class="id">${esc(i.id)}</span><span>${esc(i.title)}</span>${i.open_prs.length ? `<span class="refs">PR ${i.open_prs.map((n) => `#${n}`).join(", ")}</span>` : ""}</li>`).join("") || `<li class="empty">No numbered items.</li>`;
    $("todo-shipped").innerHTML = t.shipped.length
      ? t.shipped.slice(0, 8).map((i) => `<li><span class="id">${esc(i.id)}</span><span>${esc(i.title)}</span><span class="when" title="${esc(i.section)}">${esc(rel(i.left_at))}</span></li>`).join("")
      : `<li class="empty">Nothing has left the file in the history read.</li>`;

    // Conflict radar
    const hot = d.radar.filter((r) => r.overlap?.length);
    const maxAhead = Math.max(0, ...d.radar.map((r) => r.master_ahead || 0));
    $("radar").innerHTML = hot.length
      ? `<table><thead><tr><th>PR</th><th>Master ahead</th><th>Files both changed</th></tr></thead><tbody>${hot.map((r) => `<tr><td><a href="${esc(r.url)}">#${r.number}</a> ${esc(r.title)}</td><td>${r.master_ahead} commit${r.master_ahead === 1 ? "" : "s"}</td><td class="files">${r.overlap.map(esc).join("<br>")}</td></tr>`).join("")}</tbody></table>`
      : `<div class="allclear">${maxAhead === 0 ? "Master has not moved since any open branch was cut. Nothing to rebase." : `Master is ahead by up to ${maxAhead} commit${maxAhead === 1 ? "" : "s"}, but no open pull request touches a file it changed.`}</div>
         <h3>Branches</h3><table><thead><tr><th>PR</th><th>Base</th><th>Master ahead</th><th>State</th></tr></thead><tbody>${d.radar.map((r) => `<tr><td><a href="${esc(r.url)}">#${r.number}</a> ${esc(r.title)}</td><td class="mono">${esc(r.base_short ?? "?")}</td><td>${r.master_ahead ?? "?"}</td><td>${esc(r.mergeable_state ?? r.error)}</td></tr>`).join("")}</tbody></table>`;

    $("generated").textContent = `Data from ${local(d.generated_at)} (${rel(d.generated_at)}).`;
    $("main").hidden = false;
  };

  fetch("data.json", { cache: "no-store" })
    .then((r) => { if (!r.ok) throw new Error(`data.json: HTTP ${r.status}`); return r.json(); })
    .then(render)
    .catch((e) => { const el = $("error"); el.hidden = false; el.textContent = `Could not load the dashboard data. ${e.message}`; });
})();
