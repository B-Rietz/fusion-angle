// Drops dashboard: the app's shell, five pages, one data file.
(() => {
    'use strict';
    const MAINTAINER = 'tmornini';
    const UI_AUTHOR = 'B-Rietz';
    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
    const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const who = (login) => login === UI_AUTHOR ? 'Brittany' : login === MAINTAINER ? 'Tom' : login;
    const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
    const local = (iso) => new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
    const rel = (iso) => {
        if (!iso) return '';
        const s = (Date.now() - new Date(iso).getTime()) / 1000;
        const units = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
        for (const [name, secs] of units) {
            const n = Math.floor(s / secs);
            if (n >= 1) return `${plural(n, name)} ago`;
        }
        return 'just now';
    };
    const days = (d) => d < 1 ? 'today' : `${Math.round(d)} d`;

    // Icons: the app's 24-box, 2px stroke vocabulary.
    const svg = (paths) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
    const ICONS = {
        dashboard: svg('<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>'),
        prs: svg('<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M13 6h3a2 2 0 0 1 2 2v7"/><line x1="6" x2="6" y1="9" y2="21"/>'),
        deploy: svg('<path d="M12 13v8"/><path d="m8 17 4-4 4 4"/><path d="M20 16.6A5 5 0 0 0 18 7h-1.3A7 7 0 1 0 5 15.3"/>'),
        roadmap: svg('<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>'),
        conflicts: svg('<circle cx="18" cy="18" r="3"/><circle cx="6" cy="6" r="3"/><path d="M6 21V9a9 9 0 0 0 9 9"/>'),
    };

    // Pages, under the headings the app's sidebar will carry (PR #89).
    const PAGES = [
        { key: 'dashboard', title: 'Dashboard', group: 'Strategy', icon: 'dashboard', lead: 'What needs a look in tmornini/fusion-angle today.' },
        { key: 'pull-requests', title: 'Pull requests', group: 'Pipeline', icon: 'prs', lead: 'Open pull requests, grouped by who they wait on.' },
        { key: 'deploy', title: 'Deploy', group: 'Pipeline', icon: 'deploy', lead: 'What the status page says is live, and what master holds beyond it.' },
        { key: 'roadmap', title: 'Roadmap', group: 'Operations', icon: 'roadmap', lead: 'TODO.md on master: the critical product path by item number.' },
        { key: 'conflicts', title: 'Conflicts', group: 'Operations', icon: 'conflicts', lead: 'Files master changed since each open branch was cut.' },
    ];

    const state = { data: null, page: 'dashboard', id: null, filter: 'all', query: '' };

    // ------------------------------------------------------------ routing
    const parseHash = () => {
        const [page, id] = location.hash.replace(/^#\/?/, '').split('/');
        return { page: PAGES.some((p) => p.key === page) ? page : 'dashboard', id: id ? decodeURIComponent(id) : null };
    };
    const go = (page, id) => { location.hash = id == null ? `#${page}` : `#${page}/${encodeURIComponent(id)}`; };

    // ------------------------------------------------------------ shell
    const navCounts = () => {
        const d = state.data;
        if (!d) return {};
        return {
            'pull-requests': d.prs.open.length,
            deploy: d.deploy.undeployed ? d.deploy.undeployed.length : null,
            roadmap: d.todo.total_current,
            conflicts: d.radar.filter((r) => r.overlap?.length).length,
        };
    };
    const renderNav = () => {
        const counts = navCounts();
        const groups = [...new Set(PAGES.map((p) => p.group))];
        const link = (p) => `<a class="sidebar-nav-item" href="#${p.key}" data-page-link="${p.key}"${p.key === state.page ? ' aria-current="page"' : ''}>${ICONS[p.icon]} <span class="sidebar-nav-text">${esc(p.title)}</span>${counts[p.key] != null ? `<span class="sidebar-nav-count">${counts[p.key]}</span>` : ''}</a>`;
        const html = groups.map((g) => `<div class="sidebar-nav-group" role="group" aria-label="${esc(g)}"><p class="sidebar-nav-heading" aria-hidden="true">${esc(g)}</p>${PAGES.filter((p) => p.group === g).map(link).join('')}</div>`).join('');
        $$('[data-nav]').forEach((nav) => { nav.innerHTML = html; });
    };
    const renderHeaderStats = () => {
        const d = state.data, dep = d.deploy, g = d.prs.groups;
        const stat = (value, label, tone) => `<span class="header-stat-item"><span class="header-stat-value"${tone ? ` data-tone="${tone}"` : ''}>${esc(value)}</span><span class="header-stat-label">${esc(label)}</span></span>`;
        const gap = dep.undeployed == null ? '?' : dep.undeployed.length;
        $('#header-stats').innerHTML = [
            stat(dep.up == null ? '?' : dep.up ? 'UP' : 'DOWN', 'app', dep.up == null ? null : dep.up ? 'success' : 'error'),
            '<span class="header-stat-divider"></span>',
            stat(g.needs_maintainer.length, 'on Tom', g.needs_maintainer.length ? 'warning' : null),
            stat(g.needs_author.length, 'on author', g.needs_author.length ? 'error' : null),
            '<span class="header-stat-divider"></span>',
            stat(gap, 'not deployed', gap ? 'warning' : null),
        ].join('');
        $$('[data-refreshed]').forEach((el) => { el.textContent = `Refreshed ${rel(d.generated_at)}`; el.title = local(d.generated_at); });
    };

    // ------------------------------------------------------------ shared pieces
    const pageHeader = (page, extra = '') => `<div class="page-header"><div><h1 class="page-title">${esc(page.title)}</h1><p class="text-sm text-muted page-lead">${esc(page.lead)}</p></div>${extra}</div>`;
    const stateBadge = (p) => {
        if (p.draft) return '<span class="badge badge-warning">Draft</span>';
        if (p.mergeable_state === 'dirty' || p.mergeable_state === 'conflicting') return '<span class="badge badge-error">Conflicts</span>';
        if (p.review === 'changes_requested') return '<span class="badge badge-warning">Changes requested</span>';
        if (p.review === 'approved') return '<span class="badge badge-success">Approved</span>';
        if (p.mergeable_state === 'clean') return '<span class="badge badge-info">Merges cleanly</span>';
        return `<span class="badge badge-secondary">${esc(p.mergeable_state)}</span>`;
    };
    const waitOf = (p) => p.age_tint === 'hot' ? 'late' : p.age_tint === 'warm' ? 'soon' : 'normal';
    const waitNote = (p) => waitOf(p) === 'late' ? '<span class="wait-note">Much slower than usual</span>' : waitOf(p) === 'soon' ? '<span class="wait-note">Slower than usual</span>' : '';
    const matches = (q, ...fields) => !q || fields.some((f) => String(f ?? '').toLowerCase().includes(q));

    const prRow = (p, current) => `<article class="card p-4 cursor-pointer workbox-row" data-wait="${waitOf(p)}" data-pr-card="${p.number}" tabindex="0" role="button"${current ? ' aria-current="true"' : ''} aria-label="${esc(p.title)}, pull request ${p.number}">
        <div class="flex items-start gap-3 mb-2">
            <span class="flex-fill font-semibold min-w-0">${esc(p.title)}</span>
            ${p.screenshot?.[0] ? `<img class="row-thumb" loading="lazy" alt="" src="${esc(p.screenshot[0].url)}">` : ''}
        </div>
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span class="font-mono">#${p.number}</span>${stateBadge(p)}<span>${esc(who(p.author))}</span><span title="opened ${esc(local(p.created_at))}">${esc(days(p.age_days))} waiting</span>${waitNote(p)}
        </div></article>`;
    const mergedRow = (p, current, live) => `<article class="card p-4 cursor-pointer workbox-row" data-pr-card="${p.number}" tabindex="0" role="button"${current ? ' aria-current="true"' : ''} aria-label="${esc(p.title)}, pull request ${p.number}">
        <div class="flex items-start gap-3 mb-2"><span class="flex-fill font-semibold min-w-0">${esc(p.title)}</span></div>
        <div class="flex flex-wrap items-center gap-2 text-xs text-muted"><span class="font-mono">#${p.number}</span><span class="badge ${live ? 'badge-success' : 'badge-warning'}">${live ? 'Live' : 'Merged, not deployed'}</span><span>${esc(who(p.author))}</span><span title="${esc(local(p.merged_at))}">merged ${esc(rel(p.merged_at))}</span></div></article>`;

    const section = (title, rows, empty, first) => `<h2 class="workbox-section-title ${first ? 'mb-3' : 'mt-6 mb-3'}">${esc(title)} <span class="text-muted">${rows.length}</span></h2>
        ${rows.length ? `<div class="flex flex-col gap-3">${rows.join('')}</div>` : `<p class="text-sm text-muted">${esc(empty)}</p>`}`;

    // ------------------------------------------------------------ pages
    const renderDashboard = (page) => {
        const d = state.data, g = d.prs.groups, dep = d.deploy;
        const gap = dep.undeployed == null ? null : dep.undeployed.length;
        const hot = d.radar.filter((r) => r.overlap?.length);
        const tile = (href, value, label, tone, note) => `<a class="card stat-tile" href="${href}" data-tone="${tone}"><div class="stat-value">${esc(value)}</div><div class="stat-label">${esc(label)}</div>${note ? `<div class="stat-note">${esc(note)}</div>` : ''}</a>`;
        const slow = d.prs.open.filter((p) => waitOf(p) !== 'normal');
        const attention = [
            ...g.needs_author.map((p) => `<li><a class="link" href="#pull-requests/${p.number}">#${p.number} ${esc(p.title)}</a> <span class="text-muted">needs ${esc(who(p.author))}: ${esc(p.blocked_by.join(', '))}</span></li>`),
            ...slow.map((p) => `<li><a class="link" href="#pull-requests/${p.number}">#${p.number} ${esc(p.title)}</a> <span class="text-muted">waiting ${esc(days(p.age_days))}, ${waitOf(p) === 'late' ? 'much slower' : 'slower'} than usual</span></li>`),
            ...hot.map((r) => `<li><a class="link" href="#conflicts">#${r.number} ${esc(r.title)}</a> <span class="text-muted">touches ${plural(r.overlap.length, 'file')} master also changed</span></li>`),
            ...(gap ? [`<li><a class="link" href="#deploy">${plural(gap, 'commit')} merged but not deployed</a></li>`] : []),
            ...(dep.up === false ? ['<li><a class="link" href="#deploy">The status page says the app is DOWN</a></li>'] : []),
        ];
        return pageHeader(page) + `<div class="stat-grid">
            ${tile('#pull-requests', g.needs_maintainer.length, 'waiting on Tom', g.needs_maintainer.length ? 'warning' : 'success', d.prs.age.mode === 'statistical' ? `usual wait ${d.prs.age.mean_days} d` : '')}
            ${tile('#pull-requests', g.needs_author.length, 'waiting on the author', g.needs_author.length ? 'error' : 'success', 'conflicts, drafts, requested changes')}
            ${tile('#deploy', gap == null ? '?' : gap, 'merged, not deployed', gap ? 'warning' : 'success', dep.deployed ? `live: ${dep.deployed.short}` : 'live commit unknown')}
            ${tile('#roadmap', d.todo.total_current, 'roadmap items left', 'primary', d.todo.shipped[0] ? `last shipped: ${d.todo.shipped[0].id}` : '')}
        </div>
        <div class="dashboard-columns">
            <section class="card p-6" aria-labelledby="h-attention"><h2 id="h-attention" class="workbox-section-title mb-3">Needs a look <span class="text-muted">${attention.length}</span></h2>
                ${attention.length ? `<ul class="flex flex-col gap-2 text-sm">${attention.join('')}</ul>` : '<p class="text-sm text-muted">Nothing is slow, blocked, conflicting or undeployed.</p>'}</section>
            <section class="card p-6" aria-labelledby="h-drops"><h2 id="h-drops" class="workbox-section-title mb-3">Latest drops on master</h2>
                <ul class="flex flex-col gap-2 text-sm">${dep.drops.slice(0, 6).map((c) => `<li class="flex items-center gap-3 min-w-0"><span class="drop-dot" data-live="${c.deployed}" title="${c.deployed ? 'live' : 'not deployed'}"></span><a class="cell-sha link" href="${esc(d.upstream.url)}/commit/${esc(c.sha)}">${esc(c.short)}</a><span class="truncate flex-fill">${esc(c.subject)}</span><span class="cell-when">${esc(rel(c.date))}</span></li>`).join('')}</ul>
                <p class="mt-4"><a class="link text-sm" href="#deploy">All drops and the deploy state</a></p></section>
        </div>`;
    };

    const renderPullRequests = (page) => {
        const d = state.data, g = d.prs.groups, dep = d.deploy, q = state.query.toLowerCase();
        const all = [...d.prs.open, ...dep.waiting_prs.map((p) => ({ ...p, merged: true, live: false })), ...dep.live_prs.map((p) => ({ ...p, merged: true, live: true }))];
        const visible = (p) => matches(q, p.title, `#${p.number}`, p.author, who(p.author), ...(p.files || []));
        const pills = [
            ['all', 'All', all.length], ['needs_maintainer', 'Needs Tom', g.needs_maintainer.length],
            ['needs_author', 'Needs the author', g.needs_author.length], ['merged', 'Merged', dep.waiting_prs.length + dep.live_prs.length],
        ];
        const show = (kind) => state.filter === 'all' || state.filter === kind;
        const lists = [];
        if (show('needs_maintainer')) lists.push(['Needs Tom', g.needs_maintainer.filter(visible), 'Nothing waiting on review.']);
        if (show('needs_author')) {
            const authors = [...new Set(g.needs_author.map((p) => who(p.author)))];
            lists.push([authors.length === 1 ? `Needs ${authors[0]}` : 'Needs the author', g.needs_author.filter(visible), 'No pull request is blocked by conflicts, a draft state or requested changes.']);
        }
        if (show('merged')) {
            lists.push(['Waiting on deploy', all.filter((p) => p.merged && !p.live).filter(visible), dep.undeployed == null ? 'Unknown: the live commit could not be read.' : 'Everything merged is live.']);
            lists.push(['Live lately', all.filter((p) => p.merged && p.live).filter(visible), 'No merged pull requests found.']);
        }
        const selectable = lists.flatMap(([, rows]) => rows);
        let current = all.find((p) => String(p.number) === String(state.id));
        // Match by number: the groups and the open list are separate copies in data.json.
        const isCurrent = (p) => current != null && p.number === current.number && !!p.merged === !!current.merged;
        if (!current || !selectable.some(isCurrent)) current = selectable[0] || null;
        const rowOf = (p) => p.merged ? mergedRow(p, isCurrent(p), p.live) : prRow(p, isCurrent(p));
        const listHtml = lists.map(([title, rows, empty], i) => section(title, rows.map(rowOf), empty, i === 0)).join('');
        const legend = `<ul class="workbox-legend mb-3" aria-label="Row colours" title="${esc(d.prs.age.rule)}"><li data-legend="normal">Usual wait</li><li data-legend="soon">Slower than usual</li><li data-legend="late">Much slower than usual</li></ul>`;
        const pillsHtml = `<div class="flex flex-wrap items-center gap-2 mb-4 filter-pills" role="group" aria-label="Filter pull requests">${pills.map(([k, label, n]) => `<button type="button" class="badge ${state.filter === k ? 'badge-primary' : 'badge-secondary'}" aria-pressed="${state.filter === k}" data-filter="${k}"${state.filter !== 'all' && state.filter !== k ? ' data-dimmed="true"' : ''}>${esc(label)} <span class="pill-count">${n}</span></button>`).join('')}</div>`;
        return pageHeader(page) + pillsHtml + `<div class="list-columns"><div class="min-w-0">${legend}${listHtml}</div><section class="detail-panel" aria-label="Pull request">${current ? prDetail(current) : '<p class="text-sm text-muted">No pull request matches.</p>'}</section></div>`;
    };

    const prDetail = (p) => {
        const d = state.data;
        const radar = d.radar.find((r) => r.number === p.number);
        const head = `<div class="detail-panel-head flex flex-wrap items-start gap-3"><div class="detail-title-slot"><h2 class="text-xl">${esc(p.title)}</h2><p class="text-sm text-muted">#${p.number} by ${esc(who(p.author))}${p.merged ? `, merged ${esc(rel(p.merged_at))}` : `, opened ${esc(rel(p.created_at))}`}</p></div><a class="btn btn-secondary btn-sm" href="${esc(p.url)}">Open on GitHub</a></div>`;
        if (p.merged) {
            return head + `<dl class="detail-facts"><dt>State</dt><dd><span class="badge ${p.live ? 'badge-success' : 'badge-warning'}">${p.live ? 'Live' : 'Merged, not deployed'}</span></dd><dt>Merged</dt><dd>${esc(local(p.merged_at))}</dd>${p.merge_sha ? `<dt>Commit</dt><dd><a class="link cell-sha" href="${esc(d.upstream.url)}/commit/${esc(p.merge_sha)}">${esc(p.merge_sha.slice(0, 8))}</a></dd>` : ''}</dl>`;
        }
        const overlap = new Set(radar?.overlap || []);
        const facts = `<dl class="detail-facts">
            <dt>State</dt><dd class="flex flex-wrap gap-2">${stateBadge(p)}${p.review === 'none' ? '<span class="badge badge-secondary">No review yet</span>' : ''}</dd>
            <dt>Waiting</dt><dd>${esc(days(p.age_days))} ${waitNote(p)}</dd>
            <dt>Branch</dt><dd class="font-mono text-xs">${esc(p.branch)}</dd>
            <dt>Size</dt><dd>${plural(p.files.length, 'file')}, <span class="text-success">+${p.additions}</span> <span class="text-error">−${p.deletions}</span>${p.comments ? `, ${plural(p.comments, 'comment')}` : ''}</dd>
            ${radar && !radar.error ? `<dt>Against master</dt><dd>${radar.master_ahead === 0 ? 'master has not moved since this branch was cut' : `master is ${plural(radar.master_ahead, 'commit')} ahead; ${overlap.size ? `<span class="text-warning">${plural(overlap.size, 'file')} both changed</span>` : 'no file both changed'}`}</dd>` : ''}
            ${p.todo_refs.length ? `<dt>Roadmap</dt><dd>${p.todo_refs.map((r) => `<a class="link" href="#roadmap/${esc(r)}">item ${esc(r)}</a>`).join(', ')}</dd>` : ''}
        </dl>`;
        const shots = p.screenshots?.length ? `<h3 class="detail-section-title">Screenshots</h3><div class="shot-grid">${p.screenshots.map((s) => `<figure><a href="${esc(s.url)}"><img loading="lazy" src="${esc(s.url)}" alt="${esc(s.label)}"></a><figcaption>${esc(s.label)}</figcaption></figure>`).join('')}</div>` : '';
        const files = `<h3 class="detail-section-title">Files</h3><details class="file-details"${overlap.size ? ' open' : ''}><summary>${plural(p.files.length, 'file')}${overlap.size ? `, ${overlap.size} also changed on master` : ''}</summary><ul class="file-list">${p.files.map((f) => `<li data-overlap="${overlap.has(f)}">${esc(f)}${overlap.has(f) ? ' · also changed on master' : ''}</li>`).join('')}</ul></details>`;
        return head + facts + shots + files;
    };

    const renderDeploy = (page) => {
        const d = state.data, dep = d.deploy, q = state.query.toLowerCase();
        const live = dep.deployed;
        const card = live
            ? `<div class="card status-card mb-6" data-tone="${dep.up ? 'success' : 'error'}"><div class="flex flex-wrap items-center gap-4"><div><div class="status-rating">${dep.up == null ? 'Unknown' : dep.up ? 'UP' : 'DOWN'}</div><p class="text-sm text-muted">per <a class="link" href="${esc(dep.status_url)}">the status page</a></p></div><div class="min-w-0 flex-fill"><p class="font-semibold">${esc(live.subject)}</p><p class="text-sm text-muted"><span class="cell-sha">${esc(live.short)}</span> · committed ${esc(rel(live.date))} (${esc(local(live.date))})</p></div></div></div>`
            : '<div class="card p-6 mb-6"><p class="text-sm text-muted">The status page could not be read, or its commit is not on master.</p></div>';
        const gap = dep.undeployed == null
            ? '<p class="text-sm text-muted">Unknown.</p>'
            : dep.undeployed.length
                ? `<div class="table-wrap"><table class="table"><thead><tr><th>Commit</th><th>Subject</th><th>When</th></tr></thead><tbody>${dep.undeployed.map((c) => `<tr><td class="cell-sha"><a class="link" href="${esc(d.upstream.url)}/commit/${esc(c.sha)}">${esc(c.sha.slice(0, 8))}</a></td><td>${esc(c.subject)}</td><td class="cell-when">${esc(rel(c.date))}</td></tr>`).join('')}</tbody></table></div>`
                : '<p class="text-sm text-muted">None. Master and the live site are the same commit.</p>';
        const drops = dep.drops.filter((c) => matches(q, c.subject, c.short));
        const waiting = dep.waiting_prs.length ? `<h2 class="workbox-section-title mt-6 mb-3">Pull requests waiting on deploy <span class="text-muted">${dep.waiting_prs.length}</span></h2><ul class="flex flex-col gap-2 text-sm">${dep.waiting_prs.map((p) => `<li><a class="link" href="#pull-requests/${p.number}">#${p.number} ${esc(p.title)}</a> <span class="text-muted">merged ${esc(rel(p.merged_at))}</span></li>`).join('')}</ul>` : '';
        return pageHeader(page) + card
            + `<h2 class="workbox-section-title mb-3">Merged but not deployed <span class="text-muted">${dep.undeployed ? dep.undeployed.length : '?'}</span></h2>${gap}${waiting}`
            + `<h2 class="workbox-section-title mt-6 mb-3">Last drops on master <span class="text-muted">${drops.length}</span></h2><div class="table-wrap"><table class="table"><thead><tr><th></th><th>Commit</th><th>Subject</th><th>When</th></tr></thead><tbody>${drops.map((c) => `<tr><td><span class="drop-dot" data-live="${c.deployed}" title="${c.deployed ? 'live' : 'not deployed'}"></span></td><td class="cell-sha"><a class="link" href="${esc(d.upstream.url)}/commit/${esc(c.sha)}">${esc(c.short)}</a></td><td>${esc(c.subject)}</td><td class="cell-when" title="${esc(local(c.date))}">${esc(rel(c.date))}</td></tr>`).join('')}</tbody></table></div>`;
    };

    const renderRoadmap = (page) => {
        const d = state.data, t = d.todo, q = state.query.toLowerCase();
        const current = t.critical.filter((i) => matches(q, i.id, i.title, i.body)).map((i) => ({ ...i, shipped: false }));
        const shipped = t.shipped.filter((i) => matches(q, i.id, i.title)).map((i) => ({ ...i, shipped: true }));
        const selectable = [...current, ...shipped];
        let open = selectable.find((i) => i.id === state.id) || selectable[0] || null;
        const row = (i) => `<article class="card p-4 cursor-pointer workbox-row" data-item-card="${esc(i.id)}" tabindex="0" role="button"${open && open === i ? ' aria-current="true"' : ''}><div class="flex items-start gap-3"><span class="item-id" data-shipped="${i.shipped}">${esc(i.id)}</span><span class="flex-fill font-semibold min-w-0">${esc(i.title)}</span></div>${i.open_prs?.length ? `<p class="text-xs text-muted mt-2">open PR ${i.open_prs.map((n) => `<a class="link" href="#pull-requests/${n}">#${n}</a>`).join(', ')}</p>` : ''}${i.shipped ? `<p class="text-xs text-muted mt-2">left the file ${esc(rel(i.left_at))}</p>` : ''}</article>`;
        const lists = section(t.sections[0]?.name || 'Items', current.map(row), 'No item matches.', true)
            + section('Left the file', shipped.map(row), 'Nothing has left the file in the history read.', false);
        const citing = (open?.open_prs || []).map((n) => { const p = d.prs.open.find((x) => x.number === n); return `<li><a class="link" href="#pull-requests/${n}">#${n}${p ? ` ${esc(p.title)}` : ''}</a></li>`; });
        const detail = open ? `<div class="detail-panel-head flex flex-wrap items-start gap-3"><div class="detail-title-slot"><h2 class="text-xl"><span class="item-id" data-shipped="${open.shipped}">${esc(open.id)}</span> ${esc(open.title)}</h2><p class="text-sm text-muted">${esc(open.section)}${open.shipped ? ` · left the file ${esc(local(open.left_at))} in ${esc(open.left_in)}` : ''}</p></div><a class="btn btn-secondary btn-sm" href="${esc(d.upstream.url)}/blob/master/TODO.md">TODO.md</a></div>
            ${open.body ? `<p class="text-sm">${esc(open.body)}${open.body.length >= 700 ? '…' : ''}</p>` : '<p class="text-sm text-muted">An item\'s text is kept only while it is in the file.</p>'}
            ${citing.length ? `<h3 class="detail-section-title">Open pull requests citing it</h3><ul class="flex flex-col gap-2 text-sm">${citing.join('')}</ul>` : ''}` : '<p class="text-sm text-muted">No item matches.</p>';
        const counts = t.sections.map((s) => `<span class="badge badge-secondary">${s.count} ${esc(s.name.toLowerCase())}</span>`).join('');
        return pageHeader(page) + `<div class="flex flex-wrap items-center gap-2 mb-4">${counts}<span class="text-xs text-muted">${t.history_commits} commits of TODO.md read</span></div><div class="list-columns"><div class="min-w-0">${lists}</div><section class="detail-panel" aria-label="Roadmap item">${detail}</section></div>`;
    };

    const renderConflicts = (page) => {
        const d = state.data, q = state.query.toLowerCase();
        const rows = d.radar.filter((r) => matches(q, r.title, `#${r.number}`, ...(r.overlap || [])));
        const hot = rows.filter((r) => r.overlap?.length);
        const maxAhead = Math.max(0, ...d.radar.map((r) => r.master_ahead || 0));
        const banner = hot.length ? '' : `<div class="empty-banner mb-6" data-tone="success">${maxAhead === 0 ? 'Master has not moved since any open branch was cut. Nothing to rebase.' : `Master is ahead by up to ${plural(maxAhead, 'commit')}, but no open pull request touches a file it changed.`}</div>`;
        const table = `<div class="table-wrap"><table class="table"><thead><tr><th>Pull request</th><th>Base</th><th>Master ahead</th><th>Files both changed</th><th>State</th></tr></thead><tbody>${rows.map((r) => `<tr><td><a class="link" href="#pull-requests/${r.number}">#${r.number} ${esc(r.title)}</a></td><td class="cell-sha">${esc(r.base_short ?? '?')}</td><td>${r.master_ahead ?? '?'}</td><td class="cell-files">${r.overlap?.length ? r.overlap.map(esc).join('<br>') : '<span class="text-muted">none</span>'}</td><td>${esc(r.mergeable_state ?? r.error)}</td></tr>`).join('')}</tbody></table></div>`;
        return pageHeader(page) + banner + table;
    };

    const RENDER = { dashboard: renderDashboard, 'pull-requests': renderPullRequests, deploy: renderDeploy, roadmap: renderRoadmap, conflicts: renderConflicts };

    // ------------------------------------------------------------ render
    const render = () => {
        if (!state.data) return;
        const page = PAGES.find((p) => p.key === state.page);
        document.title = `${page.title} | Fusion Angle`;
        document.documentElement.dataset.page = page.key;
        renderNav();
        renderHeaderStats();
        $('#page').innerHTML = RENDER[page.key](page);
    };
    const onHash = () => {
        const { page, id } = parseHash();
        if (page !== state.page) state.filter = 'all';
        state.page = page;
        state.id = id;
        render();
        if (!location.hash) history.replaceState(null, '', '#dashboard');
    };

    // ------------------------------------------------------------ events
    const openSheet = (open) => {
        $('#mobile-sheet').classList.toggle('hidden', !open);
        $('#mobile-sheet-backdrop').classList.toggle('hidden', !open);
    };
    document.addEventListener('click', (e) => {
        const pill = e.target.closest('[data-filter]');
        if (pill) { state.filter = pill.dataset.filter; render(); return; }
        const pr = e.target.closest('[data-pr-card]');
        if (pr && !e.target.closest('a')) { go('pull-requests', pr.dataset.prCard); return; }
        const item = e.target.closest('[data-item-card]');
        if (item && !e.target.closest('a')) { go('roadmap', item.dataset.itemCard); return; }
        if (e.target.closest('#sidebar-toggle')) {
            const collapsed = document.documentElement.classList.toggle('sidebar-collapsed');
            try { localStorage.setItem('sidebar-collapsed', String(collapsed)); } catch (err) { /* storage unavailable */ }
            return;
        }
        if (e.target.closest('#mobile-sidebar-open')) { openSheet(true); return; }
        if (e.target.closest('#mobile-sidebar-close') || e.target.closest('#mobile-sheet-backdrop') || (e.target.closest('#mobile-sheet') && e.target.closest('a'))) openSheet(false);
    });
    document.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-pr-card], [data-item-card]')) { e.preventDefault(); e.target.click(); }
        if (e.key === 'Escape') openSheet(false);
    });
    $('#search-input').addEventListener('input', (e) => { state.query = e.target.value.trim(); render(); });
    window.addEventListener('hashchange', onHash);

    // The page cannot start the workflow itself: that needs a token with write
    // access, and a public page must hold none. Refresh opens the workflow on
    // GitHub (one click on "Run workflow"), then polls until a newer snapshot
    // lands. The query string gets past the Pages cache, which holds files
    // for ten minutes.
    const WORKFLOW_URL = 'https://github.com/B-Rietz/fusion-angle/actions/workflows/dashboard.yml';
    const POLL_MS = 15000;
    const POLL_LIMIT_MS = 6 * 60 * 1000;
    let polling = null;
    const loadData = () => fetch(`data.json?t=${Date.now()}`, { cache: 'no-store' })
        .then((r) => { if (!r.ok) throw new Error(`data.json: HTTP ${r.status}`); return r.json(); });
    const refreshStatus = (text) => { $$('[data-refresh-status]').forEach((el) => { el.textContent = text; }); };
    const setRefreshing = (on) => { $$('[data-refresh]').forEach((b) => { b.disabled = on; b.setAttribute('aria-busy', String(on)); }); };
    const stopPolling = (text) => { clearInterval(polling); polling = null; setRefreshing(false); refreshStatus(text); };
    const startRefresh = () => {
        if (polling) return;
        window.open(WORKFLOW_URL, '_blank', 'noopener');
        const since = state.data ? state.data.generated_at : '';
        const started = Date.now();
        setRefreshing(true);
        refreshStatus('Waiting for the run…');
        polling = setInterval(() => {
            loadData().then((data) => {
                if (data.generated_at > since) {
                    state.data = data;
                    render();
                    stopPolling('Updated just now');
                } else if (Date.now() - started > POLL_LIMIT_MS) {
                    stopPolling('No new data yet');
                }
            }).catch(() => {
                if (Date.now() - started > POLL_LIMIT_MS) stopPolling('Could not reach the data');
            });
        }, POLL_MS);
    };
    document.addEventListener('click', (e) => { if (e.target.closest('[data-refresh]')) startRefresh(); });

    loadData()
        .then((data) => { state.data = data; onHash(); })
        .catch((e) => { $('#page').innerHTML = `<div class="card p-6"><p class="text-error">Could not load the dashboard data. ${esc(e.message)}</p></div>`; });
})();
