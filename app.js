/* ==========================================================================
   HASAN HNAINEH — MULTI-PAGE ARCHITECTURAL portfolio & GOVERNANCE LAB
   Zero external runtime dependencies. Works on file:// and GitHub Pages.
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  const ICONS = {
    sun: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
    moon: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
  };

  let toastTimer = null;
  function showToast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  function esc(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ------------------------------------------------------------------------
     1. Theme, Navigation, Scroll Hairline & Smart Print CV
     ------------------------------------------------------------------------ */
  function initChrome() {
    const root = document.documentElement;
    const saved = localStorage.getItem("hh_theme");
    const initial = saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    root.setAttribute("data-theme", initial);
    renderThemeIcon(initial);

    $("#themeToggle")?.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("hh_theme", next);
      renderThemeIcon(next);
      showToast(next === "dark" ? "Obsidian Night theme" : "Limestone Day theme");
    });

    function renderThemeIcon(theme) {
      const slot = $("#themeIcon");
      if (slot) slot.innerHTML = theme === "dark" ? ICONS.sun : ICONS.moon;
    }

    const menuBtn = $("#mobileMenuBtn");
    const nav = $("#mainNav");
    menuBtn?.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    $$("#mainNav a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuBtn?.setAttribute("aria-expanded", "false");
      });
    });

    const isProfile = document.body.dataset.page === "profile";
    ["#printCvBtn", "#dossierPrintBtn"].forEach((id) => {
      $(id)?.addEventListener("click", () => {
        window.location.href = "cv.html";
      });
    });

    if (isProfile && new URLSearchParams(window.location.search).get("print") === "1") {
      window.location.replace("cv.html");
    }

    const progress = $("#scrollProgress");
    if (progress) {
      window.addEventListener("scroll", () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (max > 0) progress.style.width = `${Math.min(100, (window.scrollY / max) * 100)}%`;
      }, { passive: true });
    }
  }

  /* ------------------------------------------------------------------------
     Utility: Sliding Ink Indicator for Tab & Filter Bars
     ------------------------------------------------------------------------ */
  function attachSlidingInk(containerSelector, itemSelector) {
    const bar = $(containerSelector);
    if (!bar) return null;
    const ink = document.createElement("span");
    ink.className = "tab-ink";
    ink.setAttribute("aria-hidden", "true");
    bar.classList.add("has-ink");
    bar.appendChild(ink);

    function sync() {
      const active = $(`${itemSelector}.active`, bar);
      if (!active) return;
      ink.style.width = `${active.offsetWidth}px`;
      ink.style.transform = `translateX(${active.offsetLeft}px)`;
    }

    requestAnimationFrame(sync);
    document.fonts?.ready?.then(sync);
    window.addEventListener("resize", sync);
    return sync;
  }

  function flashEl(el) {
    if (!el) return;
    el.classList.remove("kpi-flash");
    void el.offsetWidth;
    el.classList.add("kpi-flash");
  }

  /* ------------------------------------------------------------------------
     2. Typographic Metrics Rail with Smooth Count-Up Choreography
     ------------------------------------------------------------------------ */
  function initMetrics() {
    const grid = $("#metricsGrid");
    if (!grid) return;

    grid.innerHTML = DATA.metrics.map((m, idx) => `
      <div class="metric-cell" style="--i:${idx};">
        <div class="metric-val" data-raw="${esc(m.value)}">${esc(m.value)}</div>
        <div class="metric-label">${esc(m.label)}</div>
        <div class="metric-detail">${esc(m.detail)}</div>
      </div>
    `).join("");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    $$(".metric-val", grid).forEach((el, idx) => {
      const raw = el.dataset.raw || "";
      const match = raw.match(/^([\d,]+)(.*)$/);
      if (!match) return;
      const target = Number(match[1].replace(/,/g, ""));
      const suffix = match[2] || "";
      const duration = 900 + idx * 140;
      const start = performance.now() + 260 + idx * 90;

      function tick(now) {
        if (now < start) { requestAnimationFrame(tick); return; }
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 4);
        el.textContent = `${Math.round(target * eased).toLocaleString()}${suffix}`;
        if (p < 1) requestAnimationFrame(tick);
      }
      el.textContent = `0${suffix}`;
      requestAnimationFrame(tick);
    });
  }

  /* ------------------------------------------------------------------------
     3. Bilingual Executive Brief & Achievements Ledger
     ------------------------------------------------------------------------ */
  function initBriefAndAchievements() {
    const briefEl = $("#executiveBrief") || $("#overviewBrief");
    if (briefEl) {
      const renderBrief = (lang) => {
        const c = DATA.executiveSummary[lang] || DATA.executiveSummary.en;
        briefEl.classList.toggle("rtl-mode", lang === "ar");
        briefEl.lang = lang;
        briefEl.dir = lang === "ar" ? "rtl" : "ltr";
        briefEl.innerHTML = briefEl.id === "overviewBrief"
          ? `<p>${esc(c.body)}</p><p><strong>${esc(c.nowTitle)}</strong><br />${esc(c.nowText)}</p>`
          : `
          <p class="brief-lead">${esc(c.headline)}</p>
          <p class="brief-body">${esc(c.body)}</p>
          <div class="mandate-note">
            <strong>${esc(c.nowTitle)}</strong>
            <p>${esc(c.nowText)}</p>
          </div>
        `;
      };
      renderBrief("en");
      $$(".lang-btn").forEach((btn) => btn.setAttribute("aria-pressed", String(btn.dataset.lang === "en")));
      $$(".lang-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          $(".lang-toggle")?.querySelectorAll(".lang-btn").forEach((b) => {
            b.classList.remove("active");
            b.setAttribute("aria-pressed", "false");
          });
          btn.classList.add("active");
          btn.setAttribute("aria-pressed", "true");
          renderBrief(btn.dataset.lang);
        });
      });
    }

    const achEl = $("#achievementsLedger");
    if (achEl) {
      achEl.innerHTML = DATA.achievements.map((a) => `
        <article class="impact-card">
          <span class="ledger-idx">${esc(a.index)}</span>
          <h3>${esc(a.title)}</h3>
          <p>${esc(a.text)}</p>
          <span class="impact-scope">${esc(a.scope)}</span>
        </article>
      `).join("");
      const previous = $("#impactPrevious");
      const next = $("#impactNext");
      const cards = $$(".impact-card", achEl);
      const currentIndex = () => cards.reduce((best, card, index) =>
        Math.abs(card.getBoundingClientRect().left - achEl.getBoundingClientRect().left) <
        Math.abs(cards[best].getBoundingClientRect().left - achEl.getBoundingClientRect().left) ? index : best, 0);
      const syncArrows = () => {
        const index = currentIndex();
        if (previous) previous.disabled = index === 0;
        if (next) next.disabled = index === cards.length - 1;
      };
      const move = (step) => {
        const card = cards[Math.max(0, Math.min(cards.length - 1, currentIndex() + step))];
        const left = achEl.scrollLeft + card.getBoundingClientRect().left - achEl.getBoundingClientRect().left;
        achEl.scrollTo({ left, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
      };
      previous?.addEventListener("click", () => move(-1));
      next?.addEventListener("click", () => move(1));
      achEl.addEventListener("scroll", syncArrows, { passive: true });
      window.addEventListener("resize", syncArrows);
      syncArrows();

    }
  }

  /* ------------------------------------------------------------------------
     4. Architectural Levant–GCC Map, Coordinate Rail & Career Ledger (Profile)
     ------------------------------------------------------------------------ */
  function initCareer() {
    const listEl = $("#careerList");
    if (!listEl) return;

    let activeCountry = null;
    let activeFilter = "all";
    const railEl = $("#regionalRail");
    const mapNodesEl = $("#corridorMapNodes");
    const resetMapBtn = $("#resetMapFilter");
    const syncCareerInk = attachSlidingInk("#careerFilters", ".filter-tab");

    function selectCountry(code) {
      activeCountry = activeCountry === code ? null : code;
      renderMapAndRail();
      renderCareer();
    }

    function renderMapAndRail() {
      if (resetMapBtn) resetMapBtn.hidden = !activeCountry;

      if (mapNodesEl) {
        mapNodesEl.innerHTML = DATA.regionsMap.map((r) => {
          const on = activeCountry === r.id;
          const lx = r.x + (r.labelDx || 0);
          const ly = r.y + (r.labelDy || -18);
          return `
            <g class="map-hub ${on ? "active" : ""}" data-country="${r.id}" tabindex="0" role="button" aria-label="Filter career roles in ${esc(r.city)}, ${esc(r.country)}">
              <circle class="hub-pulse" cx="${r.x}" cy="${r.y}" r="14" />
              <circle class="hub-ring" cx="${r.x}" cy="${r.y}" r="${on ? 15 : 11}" />
              <circle class="hub-dot" cx="${r.x}" cy="${r.y}" r="5.5" />
              <text x="${lx}" y="${ly}" text-anchor="middle" fill="var(--ink)" font-family="Plus Jakarta Sans, sans-serif" font-size="12" font-weight="700">${esc(r.city)}</text>
              <text x="${lx}" y="${ly + 12}" text-anchor="middle" fill="${on ? "var(--brass)" : "var(--muted)"}" font-family="JetBrains Mono, monospace" font-size="8.5">${esc(r.id)} · ${r.roles} role${r.roles > 1 ? "s" : ""}</text>
            </g>
          `;
        }).join("");

        $$(".map-hub", mapNodesEl).forEach((node) => {
          node.addEventListener("click", () => selectCountry(node.dataset.country));
          node.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              selectCountry(node.dataset.country);
            }
          });
        });
      }

      if (railEl) {
        railEl.innerHTML = DATA.regionsMap.map((r) => `
          <button type="button" class="hub-cell ${activeCountry === r.id ? "active" : ""}" data-country="${r.id}">
            <div class="hub-coords">${esc(r.coords)}</div>
            <div class="hub-city">${esc(r.city)}</div>
            <div class="hub-country">${esc(r.country)}</div>
            <div class="hub-years">${esc(r.years)}</div>
          </button>
        `).join("");

        $$(".hub-cell", railEl).forEach((btn) => {
          btn.addEventListener("click", () => selectCountry(btn.dataset.country));
        });
      }
    }

    resetMapBtn?.addEventListener("click", () => {
      activeCountry = null;
      renderMapAndRail();
      renderCareer();
    });

    function renderCareer() {
      const roles = DATA.career.filter((r) => {
        const matchCountry = !activeCountry || r.countryCode === activeCountry;
        const matchTag = activeFilter === "all" || r.tags.includes(activeFilter);
        return matchCountry && matchTag;
      });

      if (!roles.length) {
        listEl.innerHTML = `<div class="career-entry"><div></div><div><p style="margin:0;color:var(--muted);">No roles match this regional hub + filter combination. Clear the active hub or select All Roles.</p></div></div>`;
        return;
      }

      const maxYears = 13;
      listEl.innerHTML = roles.map((role, idx) => `
        <article class="career-entry ${activeCountry === role.countryCode ? "highlighted" : ""}" style="--i:${idx};">
          <div>
            <div class="career-period">${esc(role.period)}</div>
            <div class="career-exact">${esc(role.exactPeriod)}</div>
            <div class="career-loc">${esc(role.location)}</div>
            <div class="career-sector">${esc(role.sector)}</div>
            <div class="tenure-line" title="${role.spanYears} years">
              <i style="width:${Math.max(14, Math.round((role.spanYears / maxYears) * 100))}%"></i>
            </div>
          </div>
          <div>
            <h3 class="career-role">${esc(role.role)}</h3>
            <div class="career-company">${esc(role.company)}</div>
            <p class="career-summary">${esc(role.summary)}</p>
            <ul class="career-bullets">
              ${role.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}
            </ul>
          </div>
        </article>
      `).join("");
    }

    $$("#careerFilters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$("#careerFilters .filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        activeFilter = tab.dataset.filter;
        syncCareerInk?.();
        renderCareer();
      });
    });

    renderMapAndRail();
    renderCareer();
  }

  /* ------------------------------------------------------------------------
     5. Executive Scope Matrix & Credentials (Profile Page)
     ------------------------------------------------------------------------ */
  function initScopeAndCredentials() {
    const scopeEl = $("#scopeMatrix");
    if (scopeEl) {
      scopeEl.innerHTML = `<div class="capability-tabs no-print" role="tablist" aria-label="Executive scope categories" hidden>${DATA.competencies.map((c, index) => `
        <button type="button" class="profile-tab" role="tab" id="tab-scope-${index}" aria-controls="scope-${index}" aria-selected="false" tabindex="-1">${esc(c.category)}</button>`).join("")}</div>` + DATA.competencies.map((c, index) => `
        <section class="capability-panel" id="scope-${index}" role="tabpanel" aria-labelledby="tab-scope-${index}" tabindex="0">
          <h3>${esc(c.category)}</h3>
          <ol class="scope-items">${c.skills.map(skill => `<li>${esc(skill)}</li>`).join("")}</ol>
        </section>
      `).join("");
    }

    const credEl = $("#credColumns");
    if (credEl) {
      const edu = DATA.credentials.education;
      credEl.innerHTML = `
        <section class="cred-col capability-panel" id="education-languages" role="tabpanel" aria-labelledby="tab-education-languages" tabindex="0">
          <h3>Education &amp; Languages</h3>
          <ul class="cred-list">
            <li><strong>${esc(edu.degree)}</strong><span>${esc(edu.minor)} · ${esc(edu.institution)}</span></li>
            <li><strong>Bilingual Fluency</strong><span>${esc(DATA.config.languages)}</span></li>
          </ul>
        </section>
        <section class="cred-col capability-panel" id="certifications-workshops" role="tabpanel" aria-labelledby="tab-certifications-workshops" tabindex="0">
          <h3>Certifications &amp; Workshops</h3>
          <ul class="cred-list">
            ${DATA.credentials.certifications.map((c) => `
              <li><strong>${esc(c.title)}</strong><span>${esc(c.issuer)} · ${esc(c.year)}</span></li>
            `).join("")}
          </ul>
        </section>
        <section class="cred-col capability-panel" id="enterprise-tooling" role="tabpanel" aria-labelledby="tab-enterprise-tooling" tabindex="0">
          <h3>Enterprise Systems &amp; Tooling</h3>
          <ul class="cred-list">
            <li><strong>Platforms &amp; Databases</strong><span>${esc(DATA.credentials.technical.slice(0, 4).join(" · "))}</span></li>
            <li><strong>Governance &amp; Control</strong><span>${esc(DATA.credentials.technical.slice(4).join(" · "))}</span></li>
          </ul>
        </section>
      `;
    }
  }

  /* ------------------------------------------------------------------------
     6. Case Studies portfolio (Projects Page)
     ------------------------------------------------------------------------ */
  function initCaseStudies() {
    const listEl = $("#caseList");
    if (!listEl) return;

    let filter = "all";
    const syncProjectInk = attachSlidingInk("#projectFilters", ".filter-tab");

    function render() {
      const items = DATA.caseStudies.filter((cs) => filter === "all" || cs.statusType === filter);
      listEl.innerHTML = items.map((cs, idx) => `
        <article class="case-entry" style="--i:${idx};">
          <div class="case-header">
            <div class="case-eyebrow">
              <span>${esc(cs.number)}</span>
              <span>/</span>
              <span class="${cs.statusType === "active" ? "state-active" : "state-proven"}">${esc(cs.status)}</span>
              <span>/</span>
              <span>${esc(cs.domain)}</span>
            </div>
            ${cs.labLink ? `<a href="lab.html#${esc(cs.labLink)}" class="text-link">Test Live Prototype →</a>` : ""}
          </div>
          <h2>${esc(cs.title)}</h2>
          <p class="case-lead">${esc(cs.subtitle)}</p>
          <div class="case-triad">
            <div>
              <h3>Challenge</h3>
              <p>${esc(cs.problem)}</p>
            </div>
            <div>
              <h3>Architecture &amp; Execution</h3>
              <p>${esc(cs.approach)}</p>
            </div>
            <div>
              <h3>Organizational Impact</h3>
              <p>${esc(cs.impact)}</p>
            </div>
          </div>
          <div class="schematic-strip">
            ${cs.blueprint.map((bp, i) => `
              <div class="schematic-node">
                <span class="s-num">0${i + 1}</span>
                <strong>${esc(bp.step)}</strong>
                <p>${esc(bp.note)}</p>
              </div>
            `).join("")}
          </div>
        </article>
      `).join("");
    }

    $$("#projectFilters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$("#projectFilters .filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        filter = tab.dataset.filter;
        syncProjectInk?.();
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     7. GOVERNANCE LAB (3 Precision Instruments)
     ------------------------------------------------------------------------ */
  function initLab() {
    const tabs = $$(".lab-tab");
    if (!tabs.length) return;
    const syncLabInk = attachSlidingInk(".lab-nav", ".lab-tab");

    function activateTab(id) {
      const valid = tabs.map((t) => t.dataset.lab);
      const target = valid.includes(id) ? id : valid[0];
      tabs.forEach((t) => {
        const on = t.dataset.lab === target;
        t.classList.toggle("active", on);
        t.setAttribute("aria-selected", String(on));
      });
      $$(".lab-panel").forEach((p) => p.classList.toggle("active", p.id === target));
      syncLabInk?.();
    }

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        activateTab(tab.dataset.lab);
        history.replaceState(null, "", `#${tab.dataset.lab}`);
      });
    });

    if (window.location.hash) activateTab(window.location.hash.slice(1));
    window.addEventListener("hashchange", () => {
      if (window.location.hash) activateTab(window.location.hash.slice(1));
    });

    initGovernanceEngine();
    initQmsEngine();
    initAnalyticsEngine();
  }

  function initGovernanceEngine() {
    const processSel = $("#govProcessSelect");
    if (!processSel) return;

    const entitySel = $("#govEntitySelect");
    const rangeInput = $("#govParamRange");
    const paramLabel = $("#govParamLabel");
    const paramVal = $("#govParamValue");
    const thresholdNote = $("#govThresholdNote");
    const delegateToggle = $("#govDelegateToggle");
    const policyRef = $("#govPolicyRef");
    const ledgerCode = $("#govLedgerCode");
    const pipelineEl = $("#govPipeline");
    const statusEl = $("#govStatusBanner");
    const logEl = $("#govAuditLog");

    const advanceBtn = $("#govAdvanceBtn");
    const returnBtn = $("#govReturnBtn");
    const rejectBtn = $("#govRejectBtn");
    const slaBtn = $("#govSlaBtn");
    const resetBtn = $("#govResetBtn");

    let state = { processKey: "leave", stepIndex: 0, logs: [] };
    const nowStamp = () => new Date().toTimeString().slice(0, 8);
    const needsExec = () => Number(rangeInput.value) > DATA.governanceProcesses[state.processKey].escalationThreshold;

    function addLog(actor, message, tone = "ok") {
      const hash = Math.random().toString(16).slice(2, 8).toUpperCase();
      state.logs.unshift({ time: nowStamp(), actor, message, tone, hash });
    }

    function loadProcess(key) {
      state.processKey = key;
      const proc = DATA.governanceProcesses[key];
      paramLabel.textContent = proc.paramLabel;
      rangeInput.min = proc.paramMin;
      rangeInput.max = proc.paramMax;
      rangeInput.value = proc.paramDefault;
      paramVal.textContent = proc.paramDefault;
      thresholdNote.textContent = `Escalation rule: ${proc.thresholdNote}`;
      policyRef.textContent = proc.policyRef;
      ledgerCode.textContent = proc.code;
      resetWorkflow(true);
    }

    function resetWorkflow(silent) {
      state.stepIndex = 0;
      const proc = DATA.governanceProcesses[state.processKey];
      state.logs = [];
      addLog("ENGINE INIT", `Loaded ${proc.name} (${proc.summaryFn(rangeInput.value, entitySel.value)}). Ready for submission.`, "ok");
      render();
      if (!silent) showToast("Control engine reset");
    }

    function render() {
      const proc = DATA.governanceProcesses[state.processKey];
      const execReq = needsExec();
      const delegated = delegateToggle.checked;

      const stages = [
        { role: "01 · Draft", title: "Payload Ready" },
        { role: delegated ? "02 · Delegated" : "02 · Manager", title: delegated ? "Acting Deputy" : "Line Manager" },
        { role: "03 · Compliance", title: "HR Validation" },
        { role: execReq ? "04 · Triggered" : "04 · Bypassed", title: "Executive Gate", skipped: !execReq },
        { role: "05 · Final", title: state.stepIndex === -1 ? "Rejected" : "Sealed" }
      ];

      pipelineEl.innerHTML = stages.map((st, idx) => {
        let cls = "";
        if (st.skipped) cls = "skipped";
        else if (state.stepIndex === -1 && idx === 4) cls = "rejected";
        else if (state.stepIndex === 4) cls = "done";
        else if (state.stepIndex === -2 && idx === 0) cls = "current";
        else if (idx < state.stepIndex) cls = "done";
        else if (idx === state.stepIndex) cls = "current";
        return `<div class="pipe-stage ${cls}"><small>${esc(st.role)}</small><strong>${esc(st.title)}</strong></div>`;
      }).join("");

      const inReview = state.stepIndex === 1 || state.stepIndex === 2 || state.stepIndex === 3;
      returnBtn.hidden = !inReview;
      rejectBtn.hidden = !inReview;
      slaBtn.hidden = !inReview;
      advanceBtn.hidden = state.stepIndex === 4 || state.stepIndex === -1;

      if (state.stepIndex === 0) {
        statusEl.textContent = `${proc.requester} — ${proc.summaryFn(rangeInput.value, entitySel.value)}`;
        advanceBtn.textContent = "Submit to Control Engine";
      } else if (state.stepIndex === -2) {
        statusEl.textContent = "Returned to initiator for supporting documentation or policy adjustment.";
        advanceBtn.textContent = "Resubmit Revised Payload";
      } else if (state.stepIndex === 1) {
        statusEl.textContent = delegated
          ? "Active Gate: Auto-delegated to Acting Deputy via Out-of-Office delegation matrix."
          : "Active Gate: Pending Line Manager operational review.";
        advanceBtn.textContent = delegated ? "Acting Deputy Approves" : "Line Manager Approves";
      } else if (state.stepIndex === 2) {
        statusEl.textContent = "Active Gate: Pending HR Compliance & Policy Verification.";
        advanceBtn.textContent = execReq ? "HR Validates → Escalate to Exec" : "HR Validates & Seals";
      } else if (state.stepIndex === 3) {
        statusEl.textContent = "Active Gate: Threshold triggered — Executive Director / MD sign-off required.";
        advanceBtn.textContent = "Executive Authorizes & Seals";
      } else if (state.stepIndex === 4) {
        statusEl.textContent = "Sealed: Approval committed to immutable audit ledger and released downstream.";
      } else if (state.stepIndex === -1) {
        statusEl.textContent = "Sealed: Request rejected under policy control clause. Audit record locked.";
      }

      logEl.innerHTML = state.logs.map((e) => `
        <div class="log-entry ${e.tone}">
          <div class="log-meta"><span>${esc(e.time)} · ${esc(e.actor)}</span><span>#${esc(e.hash)}</span></div>
          <div>${esc(e.message)}</div>
        </div>
      `).join("");
    }

    advanceBtn.addEventListener("click", () => {
      const execReq = needsExec();
      const delegated = delegateToggle.checked;
      if (state.stepIndex === 0 || state.stepIndex === -2) {
        const revised = state.stepIndex === -2;
        state.stepIndex = 1;
        addLog("INITIATOR", `${revised ? "Resubmitted revised" : "Submitted"} payload (${DATA.governanceProcesses[state.processKey].summaryFn(rangeInput.value, entitySel.value)}). ${delegated ? "Delegation matrix active → routed to Acting Deputy." : "Routed to Line Manager."}`, "ok");
      } else if (state.stepIndex === 1) {
        state.stepIndex = 2;
        addLog(delegated ? "ACTING DEPUTY" : "LINE MANAGER", "Approved operational coverage; forwarded to HR Compliance Gate.", "ok");
      } else if (state.stepIndex === 2) {
        if (execReq) {
          state.stepIndex = 3;
          addLog("HR GOVERNANCE", "Policy verified. Threshold exceeded → routed to Executive Sign-Off.", "warn");
        } else {
          state.stepIndex = 4;
          addLog("HR GOVERNANCE", "Policy verified. Within HR authority → final approval sealed.", "ok");
        }
      } else if (state.stepIndex === 3) {
        state.stepIndex = 4;
        addLog("EXECUTIVE GATE", "Executive authorization sealed. Released to downstream HRIS/payroll.", "ok");
      }
      render();
    });

    returnBtn.addEventListener("click", () => {
      state.stepIndex = -2;
      addLog("REVIEW GATE", "Returned to initiator for revision (supporting annex required).", "warn");
      render();
    });
    rejectBtn.addEventListener("click", () => {
      state.stepIndex = -1;
      addLog("REVIEW GATE", "Formally rejected under policy clause. Immutable record sealed.", "danger");
      render();
    });
    slaBtn.addEventListener("click", () => {
      const execReq = needsExec();
      if (state.stepIndex === 1) {
        state.stepIndex = 2;
        addLog("SLA WATCHDOG", "48h SLA breached at Line Manager → auto-escalated to HR Compliance with audit flag.", "warn");
      } else if (state.stepIndex === 2 && execReq) {
        state.stepIndex = 3;
        addLog("SLA WATCHDOG", "SLA breached → escalated to Executive queue.", "warn");
      } else {
        addLog("SLA WATCHDOG", "Reminder dispatched; SLA notice logged to Governance Officer.", "warn");
      }
      render();
    });

    resetBtn.addEventListener("click", () => resetWorkflow(false));
    processSel.addEventListener("change", () => loadProcess(processSel.value));
    entitySel.addEventListener("change", () => resetWorkflow(true));
    rangeInput.addEventListener("input", () => {
      paramVal.textContent = rangeInput.value;
      render();
    });
    delegateToggle.addEventListener("change", () => {
      addLog("DELEGATION MATRIX", delegateToggle.checked ? "Line Manager OOO active → authority delegated to Acting Deputy." : "Delegation cleared → standard Line Manager routing restored.", "warn");
      render();
    });

    loadProcess("leave");
  }

  function initQmsEngine() {
    const affEl = $("#qmsAffiliatesContainer");
    if (!affEl) return;

    const affiliates = DATA.qmsAffiliates.map((a) => ({ ...a }));
    const tasks = DATA.workloadTasks.map((t) => ({ ...t }));
    const summaryEl = $("#qmsComplianceSummary");
    const tasksEl = $("#workloadTasksList");
    const pctEl = $("#workloadPercent");
    const barEl = $("#workloadBar");
    const verdictEl = $("#workloadVerdict");

    const decisionCopy = {
      Approved: { ack: 96, note: "Adopted group standard verbatim; linked directly to employee onboarding checklists." },
      Adapted: { ack: 91, note: "Adapted specific clauses to match local labor law; variance logged & signed by HR Director." },
      Rejected: { ack: 62, note: "Formal exception registered with documented operational justification for QMS committee review." }
    };

    function renderAffiliates() {
      const total = affiliates.reduce((s, a) => s + a.employees, 0);
      const weighted = Math.round(affiliates.reduce((s, a) => s + a.employees * a.ackRate, 0) / total);
      summaryEl.textContent = `${weighted}% Acknowledged · ${total.toLocaleString()} Staff`;

      affEl.innerHTML = affiliates.map((a, idx) => `
        <div class="affiliate-row">
          <div class="affiliate-head">
            <strong>${esc(a.name)}</strong>
            <span class="mono" style="font-size:0.72rem;color:${a.status === "Approved" ? "var(--accent)" : a.status === "Adapted" ? "var(--brass)" : "var(--danger)"};">${esc(a.status.toUpperCase())}</span>
          </div>
          <div class="affiliate-meta">${esc(a.country)} · ${a.employees} employees · Policy Ack: ${a.ackRate}%</div>
          <p class="affiliate-note">${esc(a.rationale)}</p>
          <div class="seg-group">
            <button type="button" class="seg-btn ${a.status === "Approved" ? "is-approve" : ""}" data-aff="${idx}" data-act="Approved">Approve</button>
            <button type="button" class="seg-btn ${a.status === "Adapted" ? "is-adapt" : ""}" data-aff="${idx}" data-act="Adapted">Adapt</button>
            <button type="button" class="seg-btn ${a.status === "Rejected" ? "is-reject" : ""}" data-aff="${idx}" data-act="Rejected">Reject + Log</button>
          </div>
        </div>
      `).join("");

      $$(".seg-btn", affEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const i = Number(btn.dataset.aff);
          const act = btn.dataset.act;
          affiliates[i].status = act;
          affiliates[i].ackRate = decisionCopy[act].ack;
          affiliates[i].rationale = decisionCopy[act].note;
          renderAffiliates();
        });
      });
    }

    function renderWorkload() {
      const weightedHours = tasks.filter((t) => t.active).reduce((s, t) => s + t.hoursPerWeek * t.weight, 0);
      const pct = Math.round((weightedHours / 40) * 100);
      pctEl.textContent = `${pct}%`;
      flashEl(pctEl);
      barEl.style.width = `${Math.min(100, pct)}%`;

      if (pct > 100) {
        barEl.style.background = "var(--danger)";
        pctEl.style.color = "var(--danger)";
        verdictEl.innerHTML = `<strong style="color:var(--danger);">Overloaded (${weightedHours.toFixed(1)} weighted hrs/wk):</strong> Automate legacy reporting or rebalance tasks before authorizing new headcount.`;
      } else if (pct >= 75) {
        barEl.style.background = "var(--accent)";
        pctEl.style.color = "var(--accent)";
        verdictEl.innerHTML = `<strong style="color:var(--accent);">Optimal Band (${weightedHours.toFixed(1)} weighted hrs/wk):</strong> Sustainable capacity with healthy headroom for audits and coaching.`;
      } else {
        barEl.style.background = "var(--brass)";
        pctEl.style.color = "var(--brass)";
        verdictEl.innerHTML = `<strong style="color:var(--brass);">Spare Capacity (${weightedHours.toFixed(1)} weighted hrs/wk):</strong> Position can absorb cross-affiliate responsibilities before requesting hires.`;
      }

      tasksEl.innerHTML = tasks.map((t, idx) => `
        <label class="task-item ${t.active ? "" : "off"}">
          <input type="checkbox" class="task-check" ${t.active ? "checked" : ""} data-task="${idx}" />
          <div>
            <div class="task-title">${esc(t.name)}</div>
            <div class="task-code">${esc(t.procedure)} · Complexity ×${t.weight.toFixed(2)}</div>
          </div>
          <span class="task-hours">${(t.hoursPerWeek * t.weight).toFixed(1)}h</span>
        </label>
      `).join("");

      $$(".task-check", tasksEl).forEach((cb) => {
        cb.addEventListener("change", () => {
          tasks[Number(cb.dataset.task)].active = cb.checked;
          renderWorkload();
        });
      });
    }

    renderAffiliates();
    renderWorkload();
  }

  function initAnalyticsEngine() {
    const startEl = $("#anStart");
    if (!startEl) return;

    const endEl = $("#anEnd");
    const volEl = $("#anVol");
    const involEl = $("#anInvol");
    const salaryEl = $("#anSalary");
    const multEl = $("#anMult");

    function update() {
      const start = Number(startEl.value);
      const end = Number(endEl.value);
      const vol = Number(volEl.value);
      const invol = Number(involEl.value);
      const salary = Math.max(0, Number(salaryEl.value) || 0);
      const mult = Number(multEl.value);

      $("#anStartVal").textContent = start;
      $("#anEndVal").textContent = end;
      $("#anVolVal").textContent = vol;
      $("#anInvolVal").textContent = invol;

      const avg = (start + end) / 2;
      const exits = vol + invol;
      const rate = avg > 0 ? (exits / avg) * 100 : 0;
      const retention = Math.max(0, Math.min(100, 100 - rate));
      const cost = Math.round(exits * salary * 12 * mult);
      const volShare = exits > 0 ? Math.round((vol / exits) * 100) : 0;

      $("#anAvgHeadcount").textContent = Math.round(avg).toLocaleString();
      $("#anSplitText").textContent = `${volShare}% Voluntary · ${100 - volShare}% Involuntary (${exits} exits)`;
      $("#anRate").textContent = `${rate.toFixed(1)}%`;
      $("#anCost").textContent = `$${cost.toLocaleString()}`;
      $("#anDonutText").textContent = `${retention.toFixed(1)}%`;

      const circ = 2 * Math.PI * 46;
      const arc = $("#anDonutArc");
      arc.style.strokeDasharray = circ;
      arc.style.strokeDashoffset = circ * (1 - retention / 100);

      const diag = $("#anDiagnostic");
      diag.className = "advisory-note";
      if (rate < 10) {
        arc.style.stroke = "var(--accent)";
        diag.innerHTML = `<strong>Healthy Stability (&lt;10%):</strong> Retention is disciplined. Direct HR focus toward internal mobility, succession benches, and onboarding consistency across affiliates.`;
      } else if (rate < 18) {
        arc.style.stroke = "var(--warn)";
        diag.classList.add("warn");
        diag.innerHTML = `<strong>Watch Band (10%–18%):</strong> Estimated replacement exposure of <strong>$${cost.toLocaleString()}</strong> justifies structured exit diagnostics, supervisor coaching, and pay-band verification.`;
      } else {
        arc.style.stroke = "var(--danger)";
        diag.classList.add("danger");
        diag.innerHTML = `<strong>Critical Attrition (&gt;18%):</strong> Severe institutional drag. Audit position workload balance, shift scheduling, first-90-day onboarding, and line-manager accountability immediately.`;
      }
    }

    [startEl, endEl, volEl, involEl, salaryEl, multEl].forEach((el) => el?.addEventListener("input", update));
    update();
  }

  /* ------------------------------------------------------------------------
     8. Writing Ledger, Reading Sheet & Draft Studio (Writing Page)
     ------------------------------------------------------------------------ */
  function initWriting() {
    const ledgerEl = $("#essaysLedger");
    if (!ledgerEl) return;

    const STORAGE_KEY = "hh_portfolio_drafts_v2";
    let drafts = [];
    let editingIdx = -1;
    let activeCategory = "all";

    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (Array.isArray(raw)) drafts = raw;
    } catch (_) {
      drafts = [];
    }

    const essayModal = $("#essayModal");
    const essayModalBody = $("#essayModalBody");
    const draftModal = $("#draftModal");

    function combined() {
      return [
        ...DATA.essays.map((e) => ({ ...e, isDraft: false })),
        ...drafts.map((d, i) => ({
          id: `draft-${i}`,
          category: d.category,
          readTime: "Local Draft",
          date: "Private Note",
          title: d.title,
          excerpt: d.content.slice(0, 170) + (d.content.length > 170 ? "…" : ""),
          takeaways: [],
          body: d.content.split(/\n+/).filter(Boolean),
          isDraft: true
        }))
      ];
    }

    function renderLedger() {
      const list = combined().filter((x) => {
        if (activeCategory === "all") return true;
        if (activeCategory === "drafts") return x.isDraft;
        return x.category === activeCategory;
      });

      if (!list.length) {
        ledgerEl.innerHTML = `<div class="ledger-row"><span>—</span><div><p class="ledger-desc">No notes in this filter yet. Open the Draft Studio to add a note.</p></div></div>`;
        return;
      }

      ledgerEl.innerHTML = list.map((item, idx) => `
        <button type="button" class="ledger-row read-note-trigger" data-id="${esc(item.id)}">
          <span class="ledger-idx">0${idx + 1}</span>
          <div>
            <h2 class="ledger-title">${esc(item.title)}</h2>
            <p class="ledger-desc">${esc(item.excerpt)}</p>
          </div>
          <span class="ledger-meta">
            <span>${esc(item.category)} · ${esc(item.readTime)}</span>
            <span class="ledger-arrow">→</span>
          </span>
        </button>
      `).join("");

      $$(".read-note-trigger", ledgerEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = combined().find((x) => x.id === btn.dataset.id);
          if (item) openReader(item);
        });
      });
    }

    function openReader(item) {
      essayModalBody.innerHTML = `
        <span class="kicker" style="margin-bottom:0.65rem;">${esc(item.category)} · ${esc(item.readTime)}</span>
        <h2 id="essayModalTitle">${esc(item.title)}</h2>
        ${item.takeaways && item.takeaways.length ? `
          <div class="takeaway-block">
            <strong>Executive Takeaways</strong>
            <ul>${item.takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          </div>
        ` : ""}
        ${item.body.map((p) => `<p>${esc(p)}</p>`).join("")}
        ${item.relatedLab ? `
          <div style="margin-top:2.2rem;padding-top:1.4rem;border-top:1px solid var(--rule);display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:1rem;">
            <span style="font-size:0.86rem;color:var(--muted);">Test this framework live in the Governance Lab</span>
            <a href="lab.html#${esc(item.relatedLab)}" class="btn btn-primary btn-sm">Launch Prototype →</a>
          </div>
        ` : ""}
      `;
      essayModal.classList.add("open");
    }

    const syncWritingInk = attachSlidingInk("#writingFilters", ".filter-tab");

    $$("#writingFilters .filter-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        $$("#writingFilters .filter-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        activeCategory = tab.dataset.filter;
        syncWritingInk?.();
        renderLedger();
      });
    });

    function renderDraftList() {
      const list = $("#savedDraftsList");
      if (!list) return;
      if (!drafts.length) {
        list.innerHTML = `<p style="font-size:0.84rem;color:var(--muted);margin:0;">No local drafts yet. Saved drafts appear in this browser and can be exported to JSON or Markdown.</p>`;
        return;
      }
      list.innerHTML = drafts.map((d, idx) => `
        <div class="channel-row">
          <div>
            <strong>${esc(d.title)}</strong>
            <span class="mono" style="font-size:0.72rem;">${esc(d.category)}</span>
          </div>
          <div class="seg-group">
            <button type="button" class="seg-btn edit-draft-btn" data-idx="${idx}">Edit</button>
            <button type="button" class="seg-btn delete-draft-btn" data-idx="${idx}">Delete</button>
          </div>
        </div>
      `).join("");

      $$(".edit-draft-btn", list).forEach((b) => {
        b.addEventListener("click", () => {
          editingIdx = Number(b.dataset.idx);
          const d = drafts[editingIdx];
          $("#draftTitle").value = d.title;
          $("#draftCategory").value = d.category;
          $("#draftContent").value = d.content;
          $("#saveDraftBtn").textContent = "Update Draft";
          $("#cancelDraftEditBtn").hidden = false;
        });
      });

      $$(".delete-draft-btn", list).forEach((b) => {
        b.addEventListener("click", () => {
          drafts.splice(Number(b.dataset.idx), 1);
          persist();
          resetDraftForm();
          renderDraftList();
          renderLedger();
          showToast("Draft removed");
        });
      });
    }

    function persist() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(drafts)); }
      catch (_) { showToast("Storage restricted — export drafts before closing"); }
    }

    function resetDraftForm() {
      editingIdx = -1;
      $("#draftTitle").value = "";
      $("#draftContent").value = "";
      $("#saveDraftBtn").textContent = "Save Local Draft";
      $("#cancelDraftEditBtn").hidden = true;
    }

    $("#saveDraftBtn")?.addEventListener("click", () => {
      const title = $("#draftTitle").value.trim();
      const category = $("#draftCategory").value;
      const content = $("#draftContent").value.trim();
      if (!title || !content) { showToast("Add both title and draft notes"); return; }
      if (editingIdx >= 0) { drafts[editingIdx] = { title, category, content }; showToast("Draft updated"); }
      else { drafts.push({ title, category, content }); showToast("Draft saved locally"); }
      persist();
      resetDraftForm();
      renderDraftList();
      renderLedger();
    });

    $("#cancelDraftEditBtn")?.addEventListener("click", resetDraftForm);

    function download(name, content, type) {
      const url = URL.createObjectURL(new Blob([content], { type }));
      const a = document.createElement("a");
      a.href = url; a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    $("#exportDraftsJsonBtn")?.addEventListener("click", () => {
      download("hasan-hnaineh-drafts.json", JSON.stringify(drafts, null, 2), "application/json");
      showToast("Exported JSON");
    });
    $("#exportDraftsMdBtn")?.addEventListener("click", () => {
      const md = drafts.map((d) => `# ${d.title}\n*${d.category}*\n\n${d.content}\n`).join("\n---\n\n");
      download("hasan-hnaineh-drafts.md", md || "# No drafts yet\n", "text/markdown");
      showToast("Exported Markdown");
    });

    $("#closeEssayModal")?.addEventListener("click", () => essayModal.classList.remove("open"));
    $("#openDraftStudioBtn")?.addEventListener("click", () => { renderDraftList(); draftModal.classList.add("open"); });
    $("#closeDraftModal")?.addEventListener("click", () => draftModal.classList.remove("open"));

    [essayModal, draftModal].forEach((m) => {
      m?.addEventListener("click", (e) => { if (e.target === m) m.classList.remove("open"); });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        essayModal?.classList.remove("open");
        draftModal?.classList.remove("open");
      }
    });

    renderLedger();
    if (window.location.hash) {
      const hit = combined().find((x) => x.id === window.location.hash.slice(1));
      if (hit) openReader(hit);
    }
  }

  /* ------------------------------------------------------------------------
     9. Contact Page Channels & Brief Composer
     ------------------------------------------------------------------------ */
  function initContact() {
    const channels = $("#contactChannels");
    if (!channels) return;

    const cfg = DATA.config;
    const quick = $("#quickContact");
    if (quick) quick.innerHTML = `
      <a class="btn btn-primary" href="mailto:${esc(cfg.email)}">Email me</a>
      <a class="btn" href="${esc(cfg.linkedin)}" target="_blank" rel="noopener">LinkedIn</a>
      <a class="btn" href="Hasan_Hnaineh_Executive_Resume.pdf" download>Download CV (PDF)</a>`;
    channels.innerHTML = `
      <div class="channel-row"><div><strong>Email</strong><span>${esc(cfg.email)}</span></div><a class="text-link" href="mailto:${esc(cfg.email)}">Email me →</a></div>
      <div class="channel-row"><div><strong>LinkedIn</strong><span>linkedin.com/in/hasanhnaineh</span></div><a class="text-link" href="${esc(cfg.linkedin)}" target="_blank" rel="noopener">View profile →</a></div>
      <div class="channel-row"><div><strong>Phone</strong><span>${esc(cfg.phone)}</span></div><a class="text-link" href="tel:+9613621426">Call →</a></div>
      <div class="channel-row"><div><strong>GitHub</strong><span>github.com/${esc(cfg.githubHandle)}</span></div><a class="text-link" href="${esc(cfg.github)}" target="_blank" rel="noopener">View profile →</a></div>
      <div class="channel-row"><div><strong>Location &amp; Mobility</strong><span>Beirut, Lebanon · Lebanon &amp; GCC mobility</span></div></div>`;

    function buildBrief() {
      const topic = $("#inqTopic").value;
      const name = $("#inqName").value.trim() || "[Your Name]";
      const org = $("#inqOrg").value.trim() || "[Organization / Location]";
      const note = $("#inqNote").value.trim() || "I would like to connect regarding your HR leadership and organizational governance experience.";
      return `Subject: ${topic} — ${name} (${org})\n\nHello Hasan,\n\n${note}\n\nBest regards,\n${name}\n${org}`;
    }

    $("#copyBriefBtn")?.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(buildBrief());
        showToast("Introduction copied");
      } catch (_) {
        showToast("Copy unavailable — please select text manually");
      }
    });

    $("#mailtoBriefBtn")?.addEventListener("click", () => {
      const subj = encodeURIComponent($("#inqTopic").value);
      const body = encodeURIComponent(buildBrief());
      window.location.href = `mailto:${DATA.config.email || ""}?subject=${subj}&body=${body}`;
    });
  }

  /* ------------------------------------------------------------------------
     10. Subtle Scroll Reveals
     ------------------------------------------------------------------------ */
  function initReveals() {
    const els = $$(".reveal");
    if (!els.length) return;
    if (!("IntersectionObserver" in window)) {
      els.forEach((e) => e.classList.add("visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.06 });
    els.forEach((e) => io.observe(e));
  }

  function initCapabilityTabs() {
    $$("[data-tab-group]").forEach(group => {
      const list = group.querySelector(":scope > [role=tablist]");
      if (!list) return;
      const tabs = $$("[role=tab]", list);
      const activate = (tab, focus = false) => {
        tabs.forEach(item => {
          const selected = item === tab;
          item.setAttribute("aria-selected", String(selected));
          item.tabIndex = selected ? 0 : -1;
          document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
        });
        if (focus) tab.focus();
      };
      tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => activate(tab));
        tab.addEventListener("keydown", event => {
          let next;
          if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
          if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
          if (event.key === "Home") next = 0;
          if (event.key === "End") next = tabs.length - 1;
          if (next === undefined) return;
          event.preventDefault();
          activate(tabs[next], true);
        });
      });
      list.hidden = false;
      activate(tabs[0]);
    });
  }

  function initExperienceTabs() {
    const list = $(".experience-tabs");
    if (!list) return;
    const tabs = $$("[role=tab]", list);
    const activate = (tab, focus = false) => {
      tabs.forEach(item => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
      });
      if (focus) tab.focus();
      window.dispatchEvent(new Event("resize"));
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", event => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        activate(tabs[next], true);
      });
    });
    list.hidden = false;
    activate(tabs[0]);
  }

  function initProfileTabs() {
    const tablist = $(".profile-tabs");
    if (!tablist) return;
    const tabs = $$("[role=tab]", tablist);
    const activate = (tab, focus = false, updateHash = true) => {
      tabs.forEach((item) => {
        const selected = item === tab;
        item.setAttribute("aria-selected", String(selected));
        item.tabIndex = selected ? 0 : -1;
        document.getElementById(item.getAttribute("aria-controls")).hidden = !selected;
      });
      if (focus) tab.focus();
      if (updateHash) history.replaceState(null, "", "#" + tab.getAttribute("aria-controls"));
      // Re-measure the career filter underline when its panel becomes visible.
      window.dispatchEvent(new Event("resize"));
    };
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activate(tab));
      tab.addEventListener("keydown", (event) => {
        let next;
        if (event.key === "ArrowRight") next = (index + 1) % tabs.length;
        if (event.key === "ArrowLeft") next = (index + tabs.length - 1) % tabs.length;
        if (event.key === "Home") next = 0;
        if (event.key === "End") next = tabs.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        activate(tabs[next], true);
      });
    });
    const fromHash = () => tabs.find(tab => "#" + tab.getAttribute("aria-controls") === location.hash) || tabs[0];
    tablist.hidden = false;
    activate(fromHash(), false, false);
    window.addEventListener("hashchange", () => activate(fromHash(), false, false));
  }

  initChrome();
  initMetrics();
  initBriefAndAchievements();
  initCareer();
  initScopeAndCredentials();
  initCaseStudies();
  initLab();
  initWriting();
  initContact();
  initReveals();
  initCapabilityTabs();
  initExperienceTabs();
  initProfileTabs();
})();
