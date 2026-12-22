/* Newbry Family Tree — Client-Side Encrypted Interactive Explorer */
(function () {
  "use strict";

  const STORAGE_KEY = "newbry_family_tree_pass_v1";
  const BRANCH_COLORS = {
    Newbry: { fill: "#e8dcc8", stroke: "#b59467" },
    Stone: { fill: "#dbe5da", stroke: "#6f9070" },
    Brooks: { fill: "#dae3ea", stroke: "#68879f" },
    Bryson: { fill: "#ecdcd6", stroke: "#b57a68" },
    Baeriswyl: { fill: "#eee5cc", stroke: "#b59c54" },
    Boyle: { fill: "#e5dce8", stroke: "#8c7097" },
    Extended: { fill: "#ede9e0", stroke: "#b3aa9c" },
  };

  let DATA = null;
  let state = {
    view: "fan", // fan | pedigree | directory | stories | timeline | places | summary
    treeSubView: "fan",
    centerId: null,
    selectedId: null,
    drawerTab: "story",
    ringDepth: 6,
    zoom: 1,
    panX: 0,
    panY: 0,
    pedigreeBranch: "All",
    dirFilter: "all",
    storyFilter: "ancestors",
    timelineEra: "all",
  };

  const $ = (id) => document.getElementById(id);

  /* ---------- Crypto (WebCrypto AES-256-GCM + PBKDF2 + DecompressionStream) ---------- */
  function b64ToBytes(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  async function gunzip(bytes) {
    const ds = new DecompressionStream("gzip");
    const stream = new Blob([bytes]).stream().pipeThrough(ds);
    const buf = await new Response(stream).arrayBuffer();
    return new TextDecoder().decode(buf);
  }

  async function decryptArchive(passphrase) {
    const resp = await fetch("tree-data.enc.json", { cache: "no-store" });
    if (!resp.ok) throw new Error("Could not load archive payload.");
    const enc = await resp.json();

    const salt = b64ToBytes(enc.salt);
    const iv = b64ToBytes(enc.iv);
    const ct = b64ToBytes(enc.ct);

    const keyMaterial = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(passphrase),
      "PBKDF2",
      false,
      ["deriveKey"]
    );
    const key = await crypto.subtle.deriveKey(
      { name: "PBKDF2", salt, iterations: enc.iter || 150000, hash: "SHA-256" },
      keyMaterial,
      { name: "AES-GCM", length: 256 },
      false,
      ["decrypt"]
    );

    const plainBuf = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct);
    const text = enc.gzip ? await gunzip(new Uint8Array(plainBuf)) : new TextDecoder().decode(plainBuf);
    return JSON.parse(text);
  }

  async function tryUnlock(passphrase, persist) {
    const errEl = $("gate-error");
    errEl.hidden = true;
    try {
      DATA = await decryptArchive(passphrase.trim());
      if (persist) {
        try { localStorage.setItem(STORAGE_KEY, passphrase.trim()); } catch (_) {}
      }
      $("gate").hidden = true;
      $("app").hidden = false;
      initApp();
    } catch (e) {
      errEl.textContent = "Incorrect passphrase. Please check the email from Joe and try again.";
      errEl.hidden = false;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    }
  }

  function getHashPass() {
    const h = window.location.hash || "";
    const m = h.match(/[#&]k=([^&]+)/);
    return m ? decodeURIComponent(m[1]) : "";
  }

  /* ---------- Utilities ---------- */
  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function genLabel(g) {
    if (g === null || g === undefined) return "Extended family";
    if (g === 0) return "Generation 1 (Root)";
    if (g === 1) return "Parents";
    if (g === 2) return "Grandparents";
    if (g === 3) return "Great-grandparents";
    const greats = g - 2;
    return `${greats}× Great-grandparents (Gen ${g + 1})`;
  }

  function shortName(name, maxLen) {
    if (!name) return "";
    if (name.length <= maxLen) return name;
    const parts = name.split(" ");
    if (parts.length >= 3) {
      const compact = `${parts[0]} ${parts[parts.length - 1]}`;
      if (compact.length <= maxLen) return compact;
    }
    return name.slice(0, maxLen - 1) + "…";
  }

  /* ---------- Fan Chart Renderer ---------- */
  function buildSlotsFromCenter(centerId, maxRings) {
    const slots = {};
    const q = [[centerId, 1, 0]];
    while (q.length) {
      const [pid, slot, gen] = q.shift();
      slots[slot] = { pid, gen };
      if (gen >= maxRings - 1) continue;
      const p = DATA.people[pid];
      if (!p) continue;
      if (p.father && DATA.people[p.father]) q.push([p.father, slot * 2, gen + 1]);
      if (p.mother && DATA.people[p.mother]) q.push([p.mother, slot * 2 + 1, gen + 1]);
    }
    return slots;
  }

  function polar(cx, cy, r, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  }

  function arcWedgePath(cx, cy, rIn, rOut, a0, a1) {
    const [x1, y1] = polar(cx, cy, rOut, a0);
    const [x2, y2] = polar(cx, cy, rOut, a1);
    const [x3, y3] = polar(cx, cy, rIn, a1);
    const [x4, y4] = polar(cx, cy, rIn, a0);
    const large = a1 - a0 > 180 ? 1 : 0;
    return [
      `M ${x1.toFixed(2)} ${y1.toFixed(2)}`,
      `A ${rOut} ${rOut} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`,
      `L ${x3.toFixed(2)} ${y3.toFixed(2)}`,
      `A ${rIn} ${rIn} 0 ${large} 0 ${x4.toFixed(2)} ${y4.toFixed(2)}`,
      "Z",
    ].join(" ");
  }

  function renderFanChart() {
    const svg = $("fan-svg");
    const rect = svg.getBoundingClientRect();
    const W = rect.width || 1100;
    const H = rect.height || 760;
    const drawerOpen = !$("drawer").hidden && W > 820;
    const cx = drawerOpen ? (W - 440) * 0.5 : W * 0.5;
    const cy = H * 0.68;
    const maxRings = state.ringDepth;
    const slots = buildSlotsFromCenter(state.centerId, maxRings);

    // Radii per ring (0 = center circle, 1..maxRings-1 = fan rings)
    const scaleFit = Math.min(1, (Math.min(W, H) / 920));
    const ringWidths = [56, 66, 76, 86, 98, 108, 114].map((v) => Math.round(v * Math.max(0.72, scaleFit)));
    const rStart = [0];
    for (let i = 0; i < maxRings; i++) rStart.push(rStart[i] + ringWidths[i]);

    // 220-degree fan sweep (-200 deg to +20 deg) like archival fan charts
    const startAngle = -200;
    const totalSweep = 220;

    let inner = `<g id="fan-viewport" transform="translate(${state.panX},${state.panY}) scale(${state.zoom})">`;

    // Subtle background radial guide rings
    for (let g = 1; g <= maxRings; g++) {
      const r = rStart[g];
      const [sx, sy] = polar(cx, cy, r, startAngle);
      const [ex, ey] = polar(cx, cy, r, startAngle + totalSweep);
      inner += `<path d="M ${sx.toFixed(1)} ${sy.toFixed(1)} A ${r} ${r} 0 1 1 ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="#e4ded2" stroke-width="0.8" stroke-dasharray="3 4"/>`;
    }

    // Draw outer rings
    for (let g = 1; g < maxRings; g++) {
      const count = 1 << g;
      const step = totalSweep / count;
      const rIn = rStart[g] + 2;
      const rOut = rStart[g + 1] - 2;
      const rMid = (rIn + rOut) / 2;

      for (let i = 0; i < count; i++) {
        const slot = count + i;
        const entry = slots[slot];
        if (!entry) continue;
        const p = DATA.people[entry.pid];
        if (!p) continue;

        const a0 = startAngle + i * step + 0.25;
        const a1 = startAngle + (i + 1) * step - 0.25;
        const aMid = (a0 + a1) / 2;
        const col = BRANCH_COLORS[p.branch] || BRANCH_COLORS.Extended;
        const isSel = p.id === state.selectedId;
        const hasStory = p.note && p.note.length >= 120;

        const pathD = arcWedgePath(cx, cy, rIn, rOut, a0, a1);
        const [tx, ty] = polar(cx, cy, rMid, aMid);

        // Tangential text for inner rings (g <= 2), radial text for outer rings (g >= 3)
        let rot = aMid + 90;
        let radial = g >= 3;
        if (radial) {
          rot = aMid;
          if (rot < -90 || rot > 90) rot += 180;
        } else {
          if (aMid > 0 && aMid < 180) rot = aMid - 90;
        }

        const fontSize = g <= 2 ? 12.5 : g === 3 ? 11.5 : g === 4 ? 10.5 : g === 5 ? 9.5 : 8.5;
        const maxChars = g <= 2 ? 22 : g === 3 ? 19 : g === 4 ? 18 : g === 5 ? 16 : 14;
        const labelName = shortName(p.name, maxChars);
        const showDates = g <= 5 && p.lifespan;

        inner += `<g class="wedge${isSel ? " selected" : ""}" data-pid="${p.id}">`;
        inner += `<path d="${pathD}" fill="${col.fill}" stroke="${col.stroke}" stroke-width="0.9"/>`;
        inner += `<g transform="translate(${tx.toFixed(1)},${ty.toFixed(1)}) rotate(${rot.toFixed(1)})">`;
        inner += `<text class="wedge-name" text-anchor="middle" dy="${showDates ? "-0.15em" : "0.35em"}" font-size="${fontSize}">${esc(labelName)}</text>`;
        if (showDates) {
          inner += `<text class="wedge-dates" text-anchor="middle" dy="1.05em" font-size="${Math.max(7.5, fontSize - 2)}">${esc(p.lifespan)}</text>`;
        }
        inner += `</g>`;
        if (hasStory) {
          const [dx, dy] = polar(cx, cy, rOut - 8, aMid);
          inner += `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="2.6" fill="#7a5c38" opacity="0.8"/>`;
        }
        inner += `</g>`;
      }
    }

    // Center focal person circle
    const rootP = DATA.people[state.centerId];
    if (rootP) {
      const col = BRANCH_COLORS[rootP.branch] || BRANCH_COLORS.Newbry;
      const isSel = rootP.id === state.selectedId;
      inner += `<g class="wedge${isSel ? " selected" : ""}" data-pid="${rootP.id}">`;
      inner += `<circle cx="${cx}" cy="${cy}" r="${rStart[1] - 2}" fill="${col.fill}" stroke="${col.stroke}" stroke-width="1.4"/>`;
      inner += `<text class="wedge-name" x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="14" font-weight="600">${esc(shortName(rootP.name, 18))}</text>`;
      inner += `<text class="wedge-dates" x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="11">${esc(rootP.lifespan || "")}</text>`;
      inner += `</g>`;
    }

    inner += `</g>`;
    svg.innerHTML = inner;

    // Breadcrumb when recentered
    const bc = $("fan-breadcrumb");
    if (state.centerId !== DATA.meta.rootId) {
      $("fan-center-name").textContent = rootP ? rootP.name : "";
      bc.hidden = false;
    } else {
      bc.hidden = true;
    }

    // Bind clicks
    svg.querySelectorAll(".wedge").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        openPerson(el.getAttribute("data-pid"));
      });
    });
  }

  function applyFanTransform() {
    const vp = document.getElementById("fan-viewport");
    if (vp) vp.setAttribute("transform", `translate(${state.panX},${state.panY}) scale(${state.zoom})`);
  }

  /* ---------- Person Detail Drawer ---------- */
  function openPerson(pid, preferredTab) {
    const p = DATA.people[pid];
    if (!p) return;
    state.selectedId = pid;
    if (preferredTab) state.drawerTab = preferredTab;

    $("drawer").hidden = false;
    $("app").classList.add("drawer-open");
    $("drawer-avatar").textContent = p.initials || "?";
    $("drawer-name").textContent = p.name;

    const metaParts = [];
    if (p.lifespan) metaParts.push(p.lifespan);
    if (p.generation !== null && p.generation !== undefined) {
      metaParts.push(`Gen ${p.generation + 1}`);
    }
    if (p.branch && p.branch !== "Extended") metaParts.push(`${p.branch} line`);
    $("drawer-meta").textContent = metaParts.join(" · ");

    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === state.drawerTab);
    });

    renderDrawerTab(p);
    if (state.view === "fan") renderFanChart();
  }

  function renderDrawerTab(p) {
    const body = $("drawer-body");
    if (state.drawerTab === "story") {
      let html = "";
      if (p.events && p.events.length) {
        for (const ev of p.events) {
          const dt = [ev.date, ev.place].filter(Boolean).join(" · ");
          html += `<div class="story-event">`;
          if (dt) html += `<div class="story-date">${esc(dt)}</div>`;
          html += `<div class="story-title">${esc(ev.label)}</div>`;
          if (ev.detail) html += `<div class="story-detail">${esc(ev.detail)}</div>`;
          html += `</div>`;
        }
      } else {
        html += `<p class="panel-sub">No dated life events recorded for ${esc(p.name)}.</p>`;
      }

      if (p.note) {
        const paras = p.note.split(/\n\n+/).filter(Boolean);
        html += `<div class="bio-block"><h3>Biography &amp; family record</h3>`;
        for (const para of paras) {
          html += `<p class="bio-para">${esc(para)}</p>`;
        }
        if (p.noteSource) {
          html += `<span class="record-pill">Source: ${esc(p.noteSource)}</span>`;
        }
        html += `</div>`;
      }
      body.innerHTML = html;
    } else if (state.drawerTab === "family") {
      const renderCard = (id, roleExtra) => {
        const rel = DATA.people[id];
        if (!rel) return "";
        const sub = [rel.lifespan, roleExtra].filter(Boolean).join(" · ");
        return `<button type="button" class="person-link-card" data-jump="${rel.id}">
          <div><div class="person-link-name">${esc(rel.name)}</div><div class="person-link-sub">${esc(sub)}</div></div>
          <span class="person-link-sub">→</span>
        </button>`;
      };

      let html = "";
      const parents = [p.father, p.mother].filter((id) => id && DATA.people[id]);
      if (parents.length) {
        html += `<div class="fam-section"><h3>Parents</h3>${parents.map((id) => renderCard(id, id === p.father ? "Father" : "Mother")).join("")}</div>`;
      }
      if (p.spouses && p.spouses.length) {
        html += `<div class="fam-section"><h3>Spouses</h3>${p.spouses.map((s) => renderCard(s.id, s.date ? `m. ${s.date}` : "Spouse")).join("")}</div>`;
      }
      if (p.children && p.children.length) {
        html += `<div class="fam-section"><h3>Children (${p.children.length})</h3>${p.children.map((id) => renderCard(id, "")).join("")}</div>`;
      }
      if (p.siblings && p.siblings.length) {
        html += `<div class="fam-section"><h3>Siblings (${p.siblings.length})</h3>${p.siblings.map((id) => renderCard(id, "")).join("")}</div>`;
      }
      if (!html) html = `<p class="panel-sub">No linked family members recorded.</p>`;
      body.innerHTML = html;
      body.querySelectorAll("[data-jump]").forEach((btn) => {
        btn.addEventListener("click", () => openPerson(btn.getAttribute("data-jump")));
      });
    } else if (state.drawerTab === "sources") {
      let html = `<div class="fam-section"><h3>Archive provenance</h3>`;
      html += `<div class="story-event"><div class="story-title">Grandpa Burton Cecil Newbry's GEDCOM Archive</div><div class="story-detail">Compiled in MyHeritage Family Tree Builder and shared September 2, 2019.${p.refNum ? ` Reference #${esc(p.refNum)}.` : ""}</div></div>`;
      if (p.sources && p.sources.length) {
        for (const s of p.sources) {
          html += `<div class="story-event"><div class="story-title">Citation</div><div class="story-detail">${esc(s)}</div></div>`;
        }
      }
      html += `</div>`;
      body.innerHTML = html;
    } else if (state.drawerTab === "notes") {
      if (p.note) {
        const paras = p.note.split(/\n\n+/).filter(Boolean);
        body.innerHTML = paras.map((para) => `<p class="bio-para">${esc(para)}</p>`).join("") +
          (p.noteSource ? `<span class="record-pill">From ${esc(p.noteSource)}</span>` : "");
      } else {
        body.innerHTML = `<p class="panel-sub">No archival notes recorded for ${esc(p.name)}.</p>`;
      }
    }
  }

  /* ---------- Pedigree (All 37 Generations) ---------- */
  function renderPedigree() {
    const branches = ["All", "Newbry", "Stone", "Brooks", "Bryson", "Baeriswyl", "Boyle"];
    const filterWrap = $("pedigree-branch-filters");
    filterWrap.innerHTML = branches.map((b) =>
      `<button type="button" class="chip${state.pedigreeBranch === b ? " active" : ""}" data-pbr="${b}">${b}</button>`
    ).join("");
    filterWrap.querySelectorAll("[data-pbr]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pedigreeBranch = btn.dataset.pbr;
        renderPedigree();
      });
    });

    const byGen = new Map();
    for (const p of Object.values(DATA.people)) {
      if (!p.isAncestor) continue;
      if (state.pedigreeBranch !== "All" && p.branch !== state.pedigreeBranch) continue;
      if (!byGen.has(p.generation)) byGen.set(p.generation, []);
      byGen.get(p.generation).push(p);
    }

    const gens = [...byGen.keys()].sort((a, b) => a - b);
    let html = "";
    for (const g of gens) {
      const list = byGen.get(g).sort((a, b) => (a.birthYear || 9999) - (b.birthYear || 9999));
      html += `<div class="gen-group"><div class="gen-header"><h3>${esc(genLabel(g))}</h3><span>${list.length} ${list.length === 1 ? "person" : "people"}</span></div><div class="gen-cards">`;
      for (const p of list) {
        const hasStory = p.note && p.note.length >= 120;
        const meta = [p.lifespan, p.birthPlace].filter(Boolean).join(" · ");
        html += `<button type="button" class="ancestor-card" data-open="${p.id}">
          <div class="ancestor-card-name">${esc(p.name)}${hasStory ? `<span class="badge-story">Story</span>` : ""}</div>
          <div class="ancestor-card-meta">${esc(meta || p.branch)}</div>
        </button>`;
      }
      html += `</div></div>`;
    }
    $("pedigree-list").innerHTML = html || `<p class="panel-sub">No ancestors match this filter.</p>`;
    $("pedigree-list").querySelectorAll("[data-open]").forEach((b) => {
      b.addEventListener("click", () => openPerson(b.dataset.open));
    });
  }

  /* ---------- Directory (All 1,585 People) ---------- */
  function renderDirectory() {
    let list = Object.values(DATA.people);
    if (state.dirFilter === "ancestors") list = list.filter((p) => p.isAncestor);
    else if (state.dirFilter === "stories") list = list.filter((p) => p.note && p.note.length >= 120);

    list.sort((a, b) => {
      if (a.isAncestor !== b.isAncestor) return a.isAncestor ? -1 : 1;
      return a.name.localeCompare(b.name);
    });

    $("directory-count").textContent = `Showing ${list.length.toLocaleString()} individuals from Grandpa Newbry's records.`;
    const limit = 300;
    const slice = list.slice(0, limit);
    let html = slice.map((p) => {
      const hasStory = p.note && p.note.length >= 120;
      const meta = [p.lifespan, p.birthPlace].filter(Boolean).join(" · ");
      return `<button type="button" class="ancestor-card" data-open="${p.id}">
        <div class="ancestor-card-name">${esc(p.name)}${hasStory ? `<span class="badge-story">Story</span>` : ""}</div>
        <div class="ancestor-card-meta">${esc(meta || p.branch)}</div>
      </button>`;
    }).join("");
    if (list.length > limit) {
      html += `<p class="panel-sub" style="grid-column:1/-1">Showing first ${limit} of ${list.length.toLocaleString()}. Use the top search bar to jump to anyone instantly.</p>`;
    }
    $("directory-grid").innerHTML = html;
    $("directory-grid").querySelectorAll("[data-open]").forEach((b) => {
      b.addEventListener("click", () => openPerson(b.dataset.open));
    });
  }

  /* ---------- Stories View ---------- */
  function renderStories() {
    let list = DATA.stories;
    if (state.storyFilter === "ancestors") list = list.filter((s) => s.isAncestor);

    $("stories-grid").innerHTML = list.map((s) => {
      const meta = [s.lifespan, s.generation !== null ? `Gen ${s.generation + 1}` : "Extended", s.branch].filter(Boolean).join(" · ");
      return `<button type="button" class="story-card" data-open="${s.id}">
        <div class="story-card-title">${esc(s.name)}</div>
        <div class="story-card-meta">${esc(meta)}</div>
        <div class="story-card-excerpt">${esc(s.excerpt)}</div>
      </button>`;
    }).join("");

    $("stories-grid").querySelectorAll("[data-open]").forEach((b) => {
      b.addEventListener("click", () => openPerson(b.dataset.open, "story"));
    });
  }

  /* ---------- Timeline View ---------- */
  function renderTimeline() {
    let list = DATA.timeline;
    if (state.timelineEra === "medieval") list = list.filter((e) => e.year < 1600);
    else if (state.timelineEra === "colonial") list = list.filter((e) => e.year >= 1600 && e.year <= 1775);
    else if (state.timelineEra === "frontier") list = list.filter((e) => e.year >= 1776 && e.year <= 1899);
    else if (state.timelineEra === "modern") list = list.filter((e) => e.year >= 1900);

    $("timeline-list").innerHTML = list.map((e) => `
      <button type="button" class="tl-row" data-open="${e.pid}">
        <div class="tl-year">${esc(e.date || e.year)}</div>
        <div class="tl-main"><strong>${esc(e.name)}</strong> — ${esc(e.label)}</div>
        <div class="tl-place">${esc(e.place)}</div>
      </button>
    `).join("");

    $("timeline-list").querySelectorAll("[data-open]").forEach((b) => {
      b.addEventListener("click", () => openPerson(b.dataset.open, "story"));
    });
  }

  /* ---------- Places View ---------- */
  function renderPlaces() {
    const regions = DATA.places.filter((r) => r.region !== "Unknown").slice(0, 48);
    $("places-grid").innerHTML = regions.map((r) => {
      const chips = (r.sampleIds || []).slice(0, 8).map((pid) => {
        const p = DATA.people[pid];
        return p ? `<button type="button" class="mini-person-btn" data-open="${pid}">${esc(p.name)}</button>` : "";
      }).join("");
      return `<div class="place-card">
        <h3>${esc(r.region)}</h3>
        <div class="place-counts">${r.totalPeople} people · ${r.ancestorCount} direct ancestors</div>
        <div class="place-people">${chips || `<span class="panel-sub">Extended branch records</span>`}</div>
      </div>`;
    }).join("");

    $("places-grid").querySelectorAll("[data-open]").forEach((b) => {
      b.addEventListener("click", () => openPerson(b.dataset.open));
    });
  }

  /* ---------- Summary View ---------- */
  function renderSummary() {
    const m = DATA.meta;
    const maxS = m.topSurnames[0] ? m.topSurnames[0][1] : 1;
    const bars = m.topSurnames.map(([sn, cnt]) => `
      <div class="sbar-row">
        <div>${esc(sn)}</div>
        <div class="sbar-track"><div class="sbar-fill" style="width:${Math.round((cnt / maxS) * 100)}%"></div></div>
        <div style="text-align:right;color:var(--muted)">${cnt}</div>
      </div>
    `).join("");

    $("summary-content").innerHTML = `
      <div class="stats-grid">
        <div class="stat-card"><div class="stat-num">${m.totalPeople.toLocaleString()}</div><div class="stat-label">People in archive</div></div>
        <div class="stat-card"><div class="stat-num">${m.totalAncestors}</div><div class="stat-label">Direct ancestors</div></div>
        <div class="stat-card"><div class="stat-num">${m.generationsCount}</div><div class="stat-label">Generations (${m.earliestYear}–${m.latestYear})</div></div>
        <div class="stat-card"><div class="stat-num">${m.storiesCount}</div><div class="stat-label">Written biographies &amp; memoirs</div></div>
        <div class="stat-card"><div class="stat-num">${m.placesCount}</div><div class="stat-label">Historical places</div></div>
      </div>
      <div class="summary-section">
        <h3>Most common surnames</h3>
        <div class="surname-bars">${bars}</div>
      </div>
      <div class="summary-section">
        <h3>Archive sources</h3>
        <p class="panel-sub" style="margin-bottom:10px">Built directly from Grandpa Burton Cecil Newbry's genealogy files emailed by Dad and Scott on September 2, 2019:</p>
        <ul style="margin:0;padding-left:18px;color:var(--muted);font-size:14px">
          ${m.sourceFiles.map((s) => `<li>${esc(s)}</li>`).join("")}
        </ul>
      </div>
    `;
  }

  /* ---------- View Switching ---------- */
  function setView(viewName) {
    state.view = viewName;
    if (["fan", "pedigree", "directory"].includes(viewName)) {
      state.treeSubView = viewName;
    }

    const labels = {
      fan: "Family Tree",
      pedigree: "All 37 Generations",
      directory: "People Directory",
      stories: "Family Tree",
      timeline: "Family Tree",
      places: "Family Tree",
      summary: "Family Tree",
    };
    $("view-btn-label").textContent = labels[viewName] || "Family Tree";

    document.querySelectorAll(".view-panel").forEach((sec) => {
      sec.hidden = sec.id !== `view-${viewName}`;
    });
    $("fan-controls").style.display = viewName === "fan" ? "flex" : "none";

    document.querySelectorAll(".menu-item").forEach((m) => {
      m.classList.toggle("active", m.dataset.view === viewName);
    });

    const bottomKey = ["fan", "pedigree", "directory"].includes(viewName) ? "tree" : viewName;
    document.querySelectorAll(".bottom-pill").forEach((b) => {
      b.classList.toggle("active", b.dataset.bottom === bottomKey);
    });

    if (viewName === "fan") renderFanChart();
    else if (viewName === "pedigree") renderPedigree();
    else if (viewName === "directory") renderDirectory();
    else if (viewName === "stories") renderStories();
    else if (viewName === "timeline") renderTimeline();
    else if (viewName === "places") renderPlaces();
    else if (viewName === "summary") renderSummary();
  }

  /* ---------- Search ---------- */
  function wireSearch() {
    const input = $("search-input");
    const box = $("search-results");

    input.addEventListener("input", () => {
      const q = input.value.trim().toLowerCase();
      if (q.length < 2) {
        box.hidden = true;
        return;
      }
      const hits = [];
      for (const p of Object.values(DATA.people)) {
        const hay = `${p.name} ${p.birthPlace} ${p.deathPlace}`.toLowerCase();
        if (hay.includes(q)) hits.push(p);
        if (hits.length >= 20) break;
      }
      hits.sort((a, b) => (a.isAncestor === b.isAncestor ? 0 : a.isAncestor ? -1 : 1));
      if (!hits.length) {
        box.innerHTML = `<div style="padding:10px;font-size:13px;color:var(--muted)">No matches found.</div>`;
      } else {
        box.innerHTML = hits.map((p) => `
          <button type="button" class="search-hit" data-hit="${p.id}">
            <span class="search-hit-name">${esc(p.name)}</span>
            <span class="search-hit-meta">${esc(p.lifespan || (p.isAncestor ? `Gen ${p.generation + 1}` : ""))}</span>
          </button>
        `).join("");
        box.querySelectorAll("[data-hit]").forEach((b) => {
          b.addEventListener("click", () => {
            box.hidden = true;
            input.value = "";
            openPerson(b.dataset.hit);
          });
        });
      }
      box.hidden = false;
    });

    document.addEventListener("click", (e) => {
      if (!e.target.closest(".search-wrap")) box.hidden = true;
      if (!e.target.closest(".view-switcher")) $("view-menu").hidden = true;
    });
  }

  /* ---------- Pan & Zoom ---------- */
  function wirePanZoom() {
    const canvas = $("fan-canvas");
    let dragging = false;
    let startX = 0, startY = 0;

    canvas.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".wedge")) return;
      dragging = true;
      startX = e.clientX - state.panX;
      startY = e.clientY - state.panY;
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      state.panX = e.clientX - startX;
      state.panY = e.clientY - startY;
      applyFanTransform();
    });
    canvas.addEventListener("pointerup", () => { dragging = false; });

    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.1 : 0.9;
      state.zoom = Math.min(3.5, Math.max(0.45, state.zoom * factor));
      applyFanTransform();
    }, { passive: false });

    $("zoom-in").addEventListener("click", () => {
      state.zoom = Math.min(3.5, state.zoom * 1.2);
      applyFanTransform();
    });
    $("zoom-out").addEventListener("click", () => {
      state.zoom = Math.max(0.45, state.zoom / 1.2);
      applyFanTransform();
    });
    $("zoom-reset").addEventListener("click", () => {
      state.zoom = 1; state.panX = 0; state.panY = 0;
      applyFanTransform();
    });
    $("ring-depth").addEventListener("change", (e) => {
      state.ringDepth = parseInt(e.target.value, 10) || 6;
      renderFanChart();
    });
    $("fan-reset-root").addEventListener("click", () => {
      state.centerId = DATA.meta.rootId;
      state.zoom = 1; state.panX = 0; state.panY = 0;
      renderFanChart();
    });
  }

  /* ---------- Init App ---------- */
  function initApp() {
    state.centerId = DATA.meta.rootId;

    $("view-menu-btn").addEventListener("click", () => {
      const m = $("view-menu");
      m.hidden = !m.hidden;
    });
    document.querySelectorAll(".menu-item").forEach((item) => {
      item.addEventListener("click", () => {
        $("view-menu").hidden = true;
        setView(item.dataset.view);
      });
    });

    document.querySelectorAll(".bottom-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = btn.dataset.bottom;
        setView(target === "tree" ? state.treeSubView : target);
      });
    });

    document.querySelectorAll(".tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.drawerTab = btn.dataset.tab;
        if (state.selectedId) openPerson(state.selectedId);
      });
    });

    $("drawer-close").addEventListener("click", () => {
      $("drawer").hidden = true;
      $("app").classList.remove("drawer-open");
      state.selectedId = null;
      if (state.view === "fan") renderFanChart();
    });
    $("drawer-center-btn").addEventListener("click", () => {
      if (!state.selectedId) return;
      state.centerId = state.selectedId;
      state.zoom = 1; state.panX = 0; state.panY = 0;
      setView("fan");
    });

    document.querySelectorAll("[data-dir-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.dirFilter = btn.dataset.dirFilter;
        document.querySelectorAll("[data-dir-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderDirectory();
      });
    });

    document.querySelectorAll("[data-story-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.storyFilter = btn.dataset.storyFilter;
        document.querySelectorAll("[data-story-filter]").forEach((b) => b.classList.toggle("active", b === btn));
        renderStories();
      });
    });

    document.querySelectorAll("[data-era]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.timelineEra = btn.dataset.era;
        document.querySelectorAll("[data-era]").forEach((b) => b.classList.toggle("active", b === btn));
        renderTimeline();
      });
    });

    $("lock-btn").addEventListener("click", () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
      window.location.hash = "";
      window.location.reload();
    });

    wireSearch();
    wirePanZoom();
    window.addEventListener("resize", () => {
      if (state.view === "fan") renderFanChart();
    });

    setView("fan");
    if (window.innerWidth > 820) {
      const grandpa = Object.values(DATA.people).find((p) => p.name === "Burton Cecil Newbry");
      if (grandpa) openPerson(grandpa.id, "story");
    }
  }

  /* ---------- Boot ---------- */
  $("unlock-form").addEventListener("submit", (e) => {
    e.preventDefault();
    tryUnlock($("passphrase").value, true);
  });

  const hashPass = getHashPass();
  const savedPass = (() => { try { return localStorage.getItem(STORAGE_KEY) || ""; } catch (_) { return ""; } })();
  if (hashPass) {
    tryUnlock(hashPass, true);
  } else if (savedPass) {
    tryUnlock(savedPass, false);
  }
})();
