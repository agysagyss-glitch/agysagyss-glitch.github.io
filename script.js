document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 1. Live Chennai IST Clock & Contact Availability Status
  const clockEls = Array.from(document.querySelectorAll("[data-ist-clock]"));
  const contactIstDot = document.getElementById("contact-ist-dot");
  const contactIstLabel = document.getElementById("contact-ist-label");

  const istTimeFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const istShortFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  const istHourFormatter = new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "numeric",
    hour12: false,
  });

  const updateClocksAndStatus = () => {
    const now = new Date();
    const timeStr = `${istTimeFormatter.format(now)} IST`;
    clockEls.forEach((el) => {
      el.textContent = timeStr;
    });

    if (contactIstDot && contactIstLabel) {
      const hour = Number.parseInt(istHourFormatter.format(now), 10);
      const isActiveHours = hour >= 9 && hour < 22;
      const shortIst = istShortFormatter.format(now);
      contactIstDot.classList.toggle("is-active-hours", isActiveHours);
      contactIstDot.classList.toggle("is-after-hours", !isActiveHours);
      contactIstLabel.textContent = isActiveHours
        ? `Active Hours · Chennai (${shortIst} IST)`
        : "After Hours · Replies next morning (IST)";
    }
  };

  updateClocksAndStatus();
  window.setInterval(updateClocksAndStatus, 1000);

  // 2. Gemini-Style Push-Over Sidebar (Desktop) & Slide-Over Drawer (Mobile)
  const workspaceShell = document.getElementById("workspace-shell");
  const workspaceSidebar = document.getElementById("workspace-sidebar");
  const sidebarBackdrop = document.getElementById("sidebar-backdrop");
  const sidebarToggles = Array.from(document.querySelectorAll("[data-sidebar-toggle]"));

  const isMobileViewport = () => window.innerWidth < 900;

  let renderDagSvgFn = null;
  let activeViewKey = "overview";

  const applyDesktopSidebarState = (collapsed) => {
    document.documentElement.classList.remove("sidebar-collapsed-init");
    if (workspaceShell) {
      workspaceShell.classList.toggle("sidebar-collapsed", collapsed);
    }
    sidebarToggles.forEach((btn) => {
      btn.setAttribute("aria-expanded", String(!collapsed));
    });
    if (prefersReducedMotion && activeViewKey === "pipeline" && renderDagSvgFn) {
      window.requestAnimationFrame(() => renderDagSvgFn());
    }
  };

  const closeMobileSidebar = () => {
    if (!workspaceShell) return;
    workspaceShell.classList.remove("is-mobile-sidebar-open");
    sidebarToggles.forEach((btn) => btn.setAttribute("aria-expanded", "false"));
  };

  const railTooltip = document.getElementById("rail-tooltip");

  const hideRailTooltip = () => {
    if (railTooltip) {
      railTooltip.hidden = true;
    }
  };

  const showRailTooltip = (targetEl) => {
    if (!railTooltip || isMobileViewport() || !workspaceShell?.classList.contains("sidebar-collapsed")) {
      hideRailTooltip();
      return;
    }
    const text = targetEl.dataset.tooltip;
    if (!text) return;
    const rect = targetEl.getBoundingClientRect();
    railTooltip.textContent = text;
    railTooltip.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
    railTooltip.hidden = false;
  };

  const toggleSidebar = () => {
    if (!workspaceShell) return;
    hideRailTooltip();

    if (isMobileViewport()) {
      const opening = !workspaceShell.classList.contains("is-mobile-sidebar-open");
      workspaceShell.classList.toggle("is-mobile-sidebar-open", opening);
      sidebarToggles.forEach((btn) => btn.setAttribute("aria-expanded", String(opening)));
      return;
    }

    const willCollapse = !workspaceShell.classList.contains("sidebar-collapsed");
    applyDesktopSidebarState(willCollapse);
    try {
      localStorage.setItem("portfolio-sidebar", willCollapse ? "collapsed" : "open");
    } catch {
      // Ignore storage errors in restricted contexts
    }
  };

  // Collapsed Desktop Icon-Rail Hover Tooltips
  document.querySelectorAll("[data-tooltip]").forEach((el) => {
    el.addEventListener("mouseenter", () => showRailTooltip(el));
    el.addEventListener("focus", () => showRailTooltip(el));
    el.addEventListener("mouseleave", hideRailTooltip);
    el.addEventListener("blur", hideRailTooltip);
    el.addEventListener("click", hideRailTooltip);
  });

  // Sync persisted desktop collapsed state cleanly on load
  try {
    const savedSidebar = localStorage.getItem("portfolio-sidebar");
    const isCollapsed = savedSidebar === "collapsed";
    applyDesktopSidebarState(isCollapsed);
    if (isMobileViewport()) {
      sidebarToggles.forEach((btn) => btn.setAttribute("aria-expanded", "false"));
    }
  } catch {
    applyDesktopSidebarState(false);
  }

  sidebarToggles.forEach((btn) => {
    btn.addEventListener("click", toggleSidebar);
  });

  sidebarBackdrop?.addEventListener("click", closeMobileSidebar);

  workspaceSidebar?.addEventListener("transitionend", (event) => {
    if (event.target === workspaceSidebar && event.propertyName === "width" && activeViewKey === "pipeline" && renderDagSvgFn) {
      renderDagSvgFn();
    }
  });

  // 2b. Dark / Light Theme Toggle with Persistence
  const themeToggleBtns = Array.from(document.querySelectorAll("[data-theme-toggle]"));

  const applyTheme = (theme) => {
    const isDark = theme === "dark";
    if (isDark) {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    themeToggleBtns.forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute(
        "aria-label",
        isDark ? "Switch to Light Mode" : "Switch to Dark Mode"
      );
    });
  };

  applyTheme(
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"
  );

  themeToggleBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextTheme =
        document.documentElement.getAttribute("data-theme") === "dark"
          ? "light"
          : "dark";
      applyTheme(nextTheme);
      try {
        localStorage.setItem("portfolio-theme", nextTheme);
      } catch {
        // Ignore storage errors in restricted contexts
      }
    });
  });

  // 3. SPA View Switcher, URL Hash Router, & Progress Stepper
  const mainViews = [
    { key: "overview", slug: "Overview", label: "Overview", short: "Overview" },
    { key: "pipeline", slug: "Pipeline DAG", label: "Pipeline DAG", short: "Pipeline DAG" },
    { key: "systems", slug: "Systems", label: "Systems", short: "Systems" },
    { key: "stack", slug: "Stack & Spec", label: "Stack & Spec", short: "Stack & Spec" },
    { key: "contact", slug: "Contact", label: "Contact", short: "Contact" },
  ];
  const allViews = {
    overview: mainViews[0],
    pipeline: mainViews[1],
    systems: mainViews[2],
    stack: mainViews[3],
    contact: mainViews[4],
    profile: { key: "profile", slug: "Profile", label: "Profile", short: "Profile" },
  };
  const validViewKeys = new Set(Object.keys(allViews));

  const viewPanes = Array.from(document.querySelectorAll(".view-pane[data-view]"));
  const navTargets = Array.from(document.querySelectorAll("[data-view-target]"));
  const topbarBreadcrumb = document.getElementById("topbar-breadcrumb");
  const stepperPrev = document.getElementById("stepper-prev");
  const stepperPrevLabel = document.getElementById("stepper-prev-label");
  const stepperNext = document.getElementById("stepper-next");
  const stepperNextLabel = document.getElementById("stepper-next-label");
  const stepperProgressFill = document.getElementById("stepper-progress-fill");

  // Overview-only Text Scramble Utility (preserves child styling & punctuation)
  const SCRAMBLE_GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/_·";
  const overviewEyebrow = document.querySelector('#overview .eyebrow');
  const overviewHeadline = document.querySelector('#overview .hero__headline');
  const scrambleRecords = new WeakMap();
  let activeScrambleFrames = [];
  let overviewScrambleTimer = null;

  const getScrambleNodes = (rootEl) => {
    if (!rootEl) return [];
    if (scrambleRecords.has(rootEl)) {
      return scrambleRecords.get(rootEl);
    }

    rootEl.setAttribute("data-original", rootEl.textContent || "");
    rootEl.querySelectorAll("em").forEach((emEl) => {
      emEl.setAttribute("data-original", emEl.textContent || "");
    });

    const walker = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let current = walker.nextNode();
    let offset = 0;
    while (current) {
      const text = current.nodeValue || "";
      if (text.length > 0) {
        nodes.push({ node: current, original: text, start: offset, length: text.length });
        offset += text.length;
      }
      current = walker.nextNode();
    }
    scrambleRecords.set(rootEl, nodes);
    return nodes;
  };

  const restoreScrambleTarget = (rootEl) => {
    if (!rootEl) return;
    const nodes = getScrambleNodes(rootEl);
    nodes.forEach((entry) => {
      if (entry.node.nodeValue !== entry.original) {
        entry.node.nodeValue = entry.original;
      }
    });
    rootEl.style.minHeight = "";
  };

  const cancelOverviewScramble = () => {
    window.clearTimeout(overviewScrambleTimer);
    overviewScrambleTimer = null;
    activeScrambleFrames.forEach((frameId) => window.cancelAnimationFrame(frameId));
    activeScrambleFrames = [];
    restoreScrambleTarget(overviewEyebrow);
    restoreScrambleTarget(overviewHeadline);
  };

  const scrambleText = (rootEl, duration = 700) => {
    if (!rootEl) return;
    const nodes = getScrambleNodes(rootEl);
    const totalLength = nodes.reduce((sum, entry) => sum + entry.length, 0);
    if (!totalLength) return;

    // Lock settled height to prevent vertical wrap jitter while decoding
    restoreScrambleTarget(rootEl);
    const settledHeight = rootEl.getBoundingClientRect().height;
    if (settledHeight > 0) {
      rootEl.style.minHeight = `${Math.ceil(settledHeight)}px`;
    }

    let startTime = null;
    let lastGlyphTick = -1;
    let cachedNoise = [];

    const tick = (timestamp) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / duration);
      const revealedCount = Math.floor(progress * totalLength);
      const glyphTick = Math.floor(elapsed / 30);

      if (glyphTick !== lastGlyphTick) {
        lastGlyphTick = glyphTick;
        cachedNoise = Array.from({ length: totalLength }, () =>
          SCRAMBLE_GLYPHS[Math.floor(Math.random() * SCRAMBLE_GLYPHS.length)]
        );
      }

      nodes.forEach((entry) => {
        let out = "";
        for (let i = 0; i < entry.length; i += 1) {
          const globalIndex = entry.start + i;
          const ch = entry.original[i];
          if (globalIndex < revealedCount || /[\s.,;:!?—–\-·]/.test(ch)) {
            out += ch;
          } else {
            out += cachedNoise[globalIndex] || SCRAMBLE_GLYPHS[0];
          }
        }
        entry.node.nodeValue = out;
      });

      if (progress < 1) {
        const nextFrameId = window.requestAnimationFrame(tick);
        activeScrambleFrames.push(nextFrameId);
      } else {
        restoreScrambleTarget(rootEl);
      }
    };

    const initialFrameId = window.requestAnimationFrame(tick);
    activeScrambleFrames.push(initialFrameId);
  };

  const triggerOverviewScramble = ({ delayMs = 0 } = {}) => {
    cancelOverviewScramble();
    const run = () => {
      overviewScrambleTimer = null;
      if (activeViewKey !== "overview") return;
      scrambleText(overviewEyebrow, 520);
      scrambleText(overviewHeadline, 700);
    };

    if (delayMs > 0) {
      overviewScrambleTimer = window.setTimeout(run, delayMs);
    } else {
      run();
    }
  };

  // Capture original text immediately on init
  getScrambleNodes(overviewEyebrow);
  getScrambleNodes(overviewHeadline);

  const getViewFromHash = () => {
    const raw = window.location.hash.replace(/^#/, "").trim().toLowerCase();
    return validViewKeys.has(raw) ? raw : "overview";
  };

  const workspaceMain = document.getElementById("workspace-main");
  const workspaceTopbar = document.querySelector(".workspace-topbar");
  let viewTransitionTimer = null;
  let viewSettleTimer = null;
  let topbarSweepTimer = null;
  let pendingLineageDrawerId = null;

  const openSystemDrawer = (drawerId, { scrollIntoView = false } = {}) => {
    if (!drawerId) return;
    const drawer = document.getElementById(drawerId);
    const trigger = document.querySelector(`[aria-controls="${drawerId}"]`);
    if (!drawer || !trigger) return;

    trigger.setAttribute("aria-expanded", "true");
    drawer.classList.add("is-open");
    drawer.setAttribute("aria-hidden", "false");

    if (scrollIntoView) {
      window.setTimeout(() => {
        trigger.closest(".system-row")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 220);
    }
  };

  const triggerTopbarSweep = () => {
    if (!workspaceTopbar) return;
    window.clearTimeout(topbarSweepTimer);
    workspaceTopbar.classList.remove("is-sweeping");
    void workspaceTopbar.offsetWidth;
    workspaceTopbar.classList.add("is-sweeping");
    topbarSweepTimer = window.setTimeout(() => {
      topbarSweepTimer = null;
      workspaceTopbar.classList.remove("is-sweeping");
    }, 480);
  };

  const enterViewPane = (targetPane, viewKey, { animate = true, initialLoad = false } = {}) => {
    cancelOverviewScramble();

    viewPanes.forEach((pane) => {
      const isTarget = pane === targetPane;
      pane.classList.remove("view-exiting", "view-entering");
      pane.classList.toggle("view-active", isTarget);
      pane.hidden = !isTarget;
    });

    if (workspaceMain) workspaceMain.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: "auto" });

    if (!targetPane) return;

    if (animate) {
      targetPane.classList.remove("view-entering");
      void targetPane.offsetWidth;
      targetPane.classList.add("view-entering");

      if (viewKey === "overview") {
        triggerOverviewScramble({ delayMs: initialLoad ? 150 : 0 });
      }

      viewSettleTimer = window.setTimeout(() => {
        viewSettleTimer = null;
        targetPane.classList.remove("view-entering");
      }, 500);
    }

    if (viewKey === "pipeline" && typeof renderDagSvgFn === "function") {
      window.requestAnimationFrame(() => renderDagSvgFn());
    }

    if (viewKey === "systems" && pendingLineageDrawerId) {
      const targetId = pendingLineageDrawerId;
      pendingLineageDrawerId = null;
      openSystemDrawer(targetId, { scrollIntoView: true });
    }
  };

  const switchView = (requestedKey, { updateHash = true, immediate = false } = {}) => {
    const viewKey = validViewKeys.has(requestedKey) ? requestedKey : "overview";
    const meta = allViews[viewKey] || mainViews[0];
    const mainIndex = mainViews.findIndex((v) => v.key === viewKey);
    const targetPane = viewPanes.find((pane) => pane.dataset.view === viewKey);
    if (!targetPane) return;

    const currentVisiblePane = viewPanes.find((pane) => !pane.hidden);
    const hasPendingTransition =
      viewTransitionTimer !== null ||
      (currentVisiblePane && currentVisiblePane.classList.contains("view-exiting"));

    if (!immediate && !hasPendingTransition && currentVisiblePane === targetPane) {
      if (isMobileViewport()) closeMobileSidebar();
      return;
    }

    window.clearTimeout(viewTransitionTimer);
    viewTransitionTimer = null;
    window.clearTimeout(viewSettleTimer);
    viewSettleTimer = null;

    activeViewKey = viewKey;

    navTargets.forEach((el) => {
      const isActive = el.dataset.viewTarget === viewKey;
      el.classList.toggle("is-active", isActive);
      if (isActive) {
        el.setAttribute("aria-current", "page");
      } else {
        el.removeAttribute("aria-current");
      }
    });

    if (topbarBreadcrumb) topbarBreadcrumb.textContent = meta.slug;

    // Update interactive Progress Stepper
    if (stepperPrev && stepperPrevLabel && stepperNext && stepperNextLabel) {
      if (viewKey === "profile") {
        stepperPrev.classList.remove("is-edge-hidden");
        stepperPrev.disabled = false;
        stepperPrev.dataset.stepTarget = "overview";
        stepperPrevLabel.textContent = "Back to Overview";

        stepperNext.dataset.stepTarget = "overview";
        if (stepperProgressFill) stepperProgressFill.style.width = "0%";
        stepperNextLabel.textContent = "Start: Overview →";
      } else {
        const prevMeta = mainIndex > 0 ? mainViews[mainIndex - 1] : null;
        stepperPrev.classList.toggle("is-edge-hidden", !prevMeta);
        stepperPrev.disabled = !prevMeta;
        stepperPrev.dataset.stepTarget = prevMeta ? prevMeta.key : "";
        stepperPrevLabel.textContent = prevMeta ? `Back: ${prevMeta.short}` : "Back";

        const pct = Math.round(((mainIndex + 1) / mainViews.length) * 100);
        const isLast = mainIndex === mainViews.length - 1;
        const nextMeta = isLast ? mainViews[0] : mainViews[mainIndex + 1];

        stepperNext.dataset.stepTarget = nextMeta.key;
        if (stepperProgressFill) {
          stepperProgressFill.style.width = `${pct}%`;
        }
        stepperNextLabel.textContent = isLast
          ? "Back to Overview ↺"
          : `Next: ${nextMeta.short} →`;
      }
    }

    if (updateHash && window.location.hash !== `#${viewKey}`) {
      window.location.hash = `#${viewKey}`;
    }

    if (isMobileViewport()) {
      closeMobileSidebar();
    }

    if (immediate || !currentVisiblePane || currentVisiblePane === targetPane) {
      enterViewPane(targetPane, viewKey, { animate: true, initialLoad: immediate });
      return;
    }

    // Phase 1: Blur-fade exit on outgoing view (180ms) + 2px top teal progress sweep
    triggerTopbarSweep();
    viewPanes.forEach((pane) => {
      if (pane !== currentVisiblePane) {
        pane.classList.remove("view-exiting", "view-entering", "view-active");
        pane.hidden = true;
      }
    });
    currentVisiblePane.classList.remove("view-entering", "view-exiting");
    void currentVisiblePane.offsetWidth;
    currentVisiblePane.classList.add("view-exiting");

    viewTransitionTimer = window.setTimeout(() => {
      viewTransitionTimer = null;
      if (activeViewKey !== viewKey) return;
      enterViewPane(targetPane, viewKey, { animate: true });
    }, 180);
  };

  document.querySelectorAll("[data-view-target], [data-view-trigger]").forEach((el) => {
    el.addEventListener("click", (event) => {
      const targetKey = el.dataset.viewTrigger || el.dataset.viewTarget;
      if (!targetKey || !validViewKeys.has(targetKey)) return;
      event.preventDefault();
      closeMoreMenu();
      switchView(targetKey, { updateHash: true });
    });
  });

  [stepperPrev, stepperNext].forEach((btn) => {
    btn?.addEventListener("click", () => {
      const target = btn.dataset.stepTarget;
      if (target && validViewKeys.has(target)) {
        switchView(target, { updateHash: true });
      }
    });
  });

  window.addEventListener("hashchange", () => {
    const hashKey = getViewFromHash();
    if (hashKey !== activeViewKey) {
      switchView(hashKey, { updateHash: false });
    }
  });

  // 4. Origin-Aware Three-Dot (⋮) Menu in Top-Right
  const moreMenuBtn = document.getElementById("more-menu-btn");
  const moreMenuDropdown = document.getElementById("more-menu-dropdown");

  function closeMoreMenu() {
    if (!moreMenuBtn || !moreMenuDropdown) return;
    moreMenuDropdown.classList.remove("is-open");
    moreMenuBtn.setAttribute("aria-expanded", "false");
  }

  function openMoreMenu() {
    if (!moreMenuBtn || !moreMenuDropdown) return;
    moreMenuDropdown.classList.add("is-open");
    moreMenuBtn.setAttribute("aria-expanded", "true");
  }

  if (moreMenuBtn && moreMenuDropdown) {
    moreMenuBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      const isOpen = moreMenuDropdown.classList.contains("is-open");
      if (isOpen) {
        closeMoreMenu();
      } else {
        openMoreMenu();
      }
    });

    moreMenuDropdown.addEventListener("click", (event) => {
      const clickedItem = event.target.closest(".more-menu-item");
      if (clickedItem) {
        closeMoreMenu();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        moreMenuDropdown.classList.contains("is-open") &&
        !event.target.closest("#more-menu-wrap")
      ) {
        closeMoreMenu();
      }
    });
  }

  // 5. Selective Magnetic Hover Effect (±7px max, disabled on touch devices)
  if (hasFinePointer && !prefersReducedMotion) {
    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("mousemove", (event) => {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const relX = (event.clientX - rect.left) / rect.width - 0.5;
        const relY = (event.clientY - rect.top) / rect.height - 0.5;
        const pullX = Math.max(-7, Math.min(7, relX * 14)).toFixed(2);
        const pullY = Math.max(-7, Math.min(7, relY * 14)).toFixed(2);
        btn.style.transform = `translate3d(${pullX}px, ${pullY}px, 0)`;
      });

      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate3d(0, 0, 0)";
      });
    });
  }

  // 6. Interactive Data Pipeline DAG & Node Inspector
  const dagData = {
    ingest: {
      id: "01_INGEST",
      role: "Data Extraction & Ingestion",
      stageRole:
        "Extract raw market and environmental feeds from public REST endpoints into typed intermediate structures.",
      tools: "Python, REST APIs, JSON/CSV Parsing, Pandas",
      focus:
        "Nested payload flattening, retry backoff on transient errors, and deterministic raw-to-tabular parsing.",
      filename: "ingest_pipeline.py",
      lang: "PYTHON",
      code: `def normalize_feed(payload: dict) -> dict:
    return {
        "asset": payload["symbol"].upper(),
        "price_usd": float(payload["market_data"]["usd"]),
        "status": "VALID",
    }`,
    },
    transform: {
      id: "02_TRANSFORM",
      role: "SQL Modeling & Schema Validation",
      stageRole:
        "Enforce strict data types and relational constraints before committing cleaned records to persistent tables.",
      tools: "SQL (SQLite), Pydantic Schema Validation, NumPy",
      focus:
        "Normalized table definitions, parameterized queries, null-handling, and deduplicated batch writes.",
      filename: "validate_records.sql",
      lang: "SQL",
      code: `SELECT source_name,
       COUNT(*) AS valid_rows,
       MAX(ingested_at) AS last_sync
FROM telemetry_records
WHERE validation_status = 'VALID'
GROUP BY source_name;`,
    },
    serve: {
      id: "03_SERVE",
      role: "API Serving & Backend Systems",
      stageRole:
        "Expose validated analytical datasets and CRUD endpoints through typed, low-latency backend services.",
      tools: "FastAPI, REST APIs, Java Sockets / RPC, Swagger/OpenAPI",
      focus:
        "Predictable HTTP contracts, Pydantic request/response models, and concurrent multi-threaded I/O.",
      filename: "serve_api.py",
      lang: "FASTAPI",
      code: `@app.get("/expenses/summary")
def category_summary(category: str) -> dict:
    rows = query_sqlite("SELECT SUM(amount) FROM expenses WHERE category = ?", (category,))
    return {"category": category, "total_inr": rows[0] or 0.0}`,
    },
    observe: {
      id: "04_OBSERVE",
      role: "Monitoring & Reproducible Workflows",
      stageRole:
        "Track pipeline run health, surface structured verification outputs, and maintain clean repository workflows.",
      tools: "Git, GitHub, Structured Logging, OpenAPI Docs, Jupyter",
      focus:
        "Reproducible CLI runs, exception audit trails, clean commit history, and clear technical documentation.",
      filename: "run_health.py",
      lang: "OBSERVE",
      code: `def log_run(pipeline: str, rows: int, ok: bool) -> None:
    status = "200 OK" if ok else "RETRY"
    logger.info("%s | rows=%d | status=%s", pipeline, rows, status)`,
    },
  };

  const dagCanvas = document.getElementById("dag-canvas");
  const dagSvg = document.getElementById("dag-svg");
  const dagNodes = Array.from(document.querySelectorAll(".dag-node"));
  const dagRunBtn = document.getElementById("dag-run-btn");
  const dagRunLabel = document.getElementById("dag-run-label");
  const dagLogStrip = document.getElementById("dag-log-strip");
  const dagLogState = document.getElementById("dag-log-state");
  const dagLogList = document.getElementById("dag-log-list");
  const inspectorEls = {
    id: document.getElementById("inspector-id"),
    role: document.getElementById("inspector-role"),
    stageRole: document.getElementById("inspector-stage-role"),
    tools: document.getElementById("inspector-tools"),
    focus: document.getElementById("inspector-focus"),
    filename: document.getElementById("inspector-filename"),
    lang: document.getElementById("inspector-lang"),
    code: document.getElementById("inspector-code"),
  };

  const nodeOrder = ["ingest", "transform", "serve", "observe"];
  let activeNodeKey = "ingest";
  let packetAnimationId = null;
  let packetCircles = [];
  let isDagRunning = false;
  let dagSimTimers = [];
  let simActiveIndex = -1;

  const simStages = [
    {
      key: "ingest",
      status: "200 OK · 18ms",
      tag: "[01_INGEST]",
      msg: "Parsed 1,240 JSON/CSV records from REST feeds (18ms)",
    },
    {
      key: "transform",
      status: "Schema Valid",
      tag: "[02_TRANSFORM]",
      msg: "Validated Pydantic constraints & normalized SQLite rows",
    },
    {
      key: "serve",
      status: "FastAPI Ready",
      tag: "[03_SERVE]",
      msg: "Mounted typed CRUD endpoints & OpenAPI schema (12ms)",
    },
    {
      key: "observe",
      status: "Healthy",
      tag: "[04_OBSERVE]",
      msg: "Pipeline healthy · 0 schema drift",
    },
  ];

  const selectDagNode = (key) => {
    if (!dagData[key]) return;
    activeNodeKey = key;
    dagNodes.forEach((btn) => {
      const selected = btn.dataset.node === key;
      btn.classList.toggle("is-active", selected);
      btn.setAttribute("aria-selected", String(selected));
    });
    updateInspector(key);
    renderDagSvg();
  };

  const clearDagSimulationTimers = () => {
    dagSimTimers.forEach((id) => window.clearTimeout(id));
    dagSimTimers = [];
    isDagRunning = false;
    simActiveIndex = -1;
  };

  const updateInspector = (key) => {
    const info = dagData[key];
    if (!info) return;
    if (inspectorEls.id) inspectorEls.id.textContent = info.id;
    if (inspectorEls.role) inspectorEls.role.textContent = info.role;
    if (inspectorEls.stageRole) inspectorEls.stageRole.textContent = info.stageRole;
    if (inspectorEls.tools) inspectorEls.tools.textContent = info.tools;
    if (inspectorEls.focus) inspectorEls.focus.textContent = info.focus;
    if (inspectorEls.filename) inspectorEls.filename.textContent = info.filename;
    if (inspectorEls.lang) inspectorEls.lang.textContent = info.lang;
    if (inspectorEls.code) inspectorEls.code.textContent = info.code;
  };

  const renderDagSvg = () => {
    if (!dagCanvas || !dagSvg) return;
    const canvasRect = dagCanvas.getBoundingClientRect();
    if (canvasRect.width === 0 || canvasRect.height === 0) return;

    dagSvg.setAttribute("viewBox", `0 0 ${canvasRect.width} ${canvasRect.height}`);
    dagSvg.innerHTML = "";
    packetCircles = [];

    if (window.innerWidth <= 600) return;

    const svgNS = "http://www.w3.org/2000/svg";
    const activeIndex = nodeOrder.indexOf(activeNodeKey);

    for (let i = 0; i < dagNodes.length - 1; i += 1) {
      const fromRect = dagNodes[i].getBoundingClientRect();
      const toRect = dagNodes[i + 1].getBoundingClientRect();
      const sameRow = Math.abs(fromRect.top - toRect.top) < 20;
      let d;

      if (sameRow) {
        const x1 = fromRect.right - canvasRect.left;
        const y1 = fromRect.top + fromRect.height / 2 - canvasRect.top;
        const x2 = toRect.left - canvasRect.left;
        const y2 = toRect.top + toRect.height / 2 - canvasRect.top;
        const dx = Math.max(Math.abs(x2 - x1) * 0.5, 24);
        d = `M ${x1} ${y1} C ${x1 + dx} ${y1}, ${x2 - dx} ${y2}, ${x2} ${y2}`;
      } else {
        const x1 = fromRect.left + fromRect.width / 2 - canvasRect.left;
        const y1 = fromRect.bottom - canvasRect.top;
        const x2 = toRect.left + toRect.width / 2 - canvasRect.left;
        const y2 = toRect.top - canvasRect.top;
        const dy = Math.max(Math.abs(y2 - y1) * 0.55, 20);
        d = `M ${x1} ${y1} C ${x1} ${y1 + dy}, ${x2} ${y2 - dy}, ${x2} ${y2}`;
      }

      const path = document.createElementNS(svgNS, "path");
      path.setAttribute("d", d);
      const isHighlighted =
        simActiveIndex >= 0
          ? i <= simActiveIndex
          : i === activeIndex || i + 1 === activeIndex;
      path.setAttribute("class", `dag-edge${isHighlighted ? " is-highlighted" : ""}`);
      dagSvg.appendChild(path);

      if (!prefersReducedMotion) {
        const dot = document.createElementNS(svgNS, "circle");
        dot.setAttribute("r", isHighlighted ? "3" : "2.2");
        dot.setAttribute("class", "dag-packet");
        dagSvg.appendChild(dot);
        packetCircles.push({ dot, path, offset: i * 0.32 });
      }
    }
  };

  renderDagSvgFn = renderDagSvg;

  const animatePackets = (timestamp) => {
    if (prefersReducedMotion) return;
    if (activeViewKey === "pipeline" && packetCircles.length > 0) {
      const progressBase = (timestamp % 2800) / 2800;
      packetCircles.forEach(({ dot, path, offset }) => {
        const length = path.getTotalLength();
        if (!length) return;
        const t = (progressBase + offset) % 1;
        const pt = path.getPointAtLength(t * length);
        dot.setAttribute("cx", pt.x.toFixed(1));
        dot.setAttribute("cy", pt.y.toFixed(1));
      });
    }
    packetAnimationId = window.requestAnimationFrame(animatePackets);
  };

  if (dagNodes.length > 0) {
    dagNodes.forEach((node) => {
      node.addEventListener("click", () => {
        const key = node.dataset.node;
        if (!key || !dagData[key] || isDagRunning) return;
        selectDagNode(key);
      });
    });

    if (dagRunBtn) {
      dagRunBtn.addEventListener("click", () => {
        if (isDagRunning) return;
        clearDagSimulationTimers();
        isDagRunning = true;

        dagRunBtn.disabled = true;
        dagRunBtn.classList.add("is-running");
        if (dagRunLabel) dagRunLabel.textContent = "Running...";

        dagNodes.forEach((node) => {
          node.classList.remove("is-sim-active", "is-sim-done");
          const badge = node.querySelector("[data-node-status]");
          if (badge) {
            badge.hidden = true;
            badge.textContent = "";
          }
        });

        if (dagLogStrip && dagLogList && dagLogState) {
          dagLogStrip.hidden = false;
          dagLogList.innerHTML = "";
          dagLogState.textContent = "Executing stages...";
        }

        const stepInterval = 700;

        simStages.forEach((stage, idx) => {
          const stageTimer = window.setTimeout(() => {
            simActiveIndex = idx;

            dagNodes.forEach((node, nIdx) => {
              const isCurrent = nIdx === idx;
              const isDone = nIdx < idx;
              node.classList.toggle("is-sim-active", isCurrent);
              node.classList.toggle("is-sim-done", isDone);
            });

            const currentBtn = dagNodes[idx];
            const statusBadge = currentBtn?.querySelector("[data-node-status]");
            if (statusBadge) {
              statusBadge.textContent = stage.status;
              statusBadge.hidden = false;
            }

            selectDagNode(stage.key);

            if (dagLogList) {
              const li = document.createElement("li");
              li.className = "dag-log__item";

              const tagSpan = document.createElement("span");
              tagSpan.className = "dag-log__tag";
              tagSpan.textContent = stage.tag;

              const msgSpan = document.createElement("span");
              msgSpan.textContent = stage.msg;

              li.append(tagSpan, msgSpan);
              dagLogList.appendChild(li);
            }
          }, idx * stepInterval);

          dagSimTimers.push(stageTimer);
        });

        const completeTimer = window.setTimeout(() => {
          isDagRunning = false;
          simActiveIndex = -1;
          dagNodes.forEach((node) => {
            node.classList.remove("is-sim-active");
            node.classList.add("is-sim-done");
          });
          dagRunBtn.disabled = false;
          dagRunBtn.classList.remove("is-running");
          if (dagRunLabel) dagRunLabel.textContent = "↻ Re-run Pipeline";
          if (dagLogState) dagLogState.textContent = "Completed · 4/4 stages passed";
          renderDagSvg();
        }, simStages.length * stepInterval);

        dagSimTimers.push(completeTimer);
      });
    }

    updateInspector(activeNodeKey);

    if ("ResizeObserver" in window && dagCanvas) {
      const ro = new ResizeObserver(() => {
        if (activeViewKey === "pipeline") renderDagSvg();
      });
      ro.observe(dagCanvas);
    } else {
      window.addEventListener("resize", () => {
        if (activeViewKey === "pipeline") renderDagSvg();
      });
    }

    if (!prefersReducedMotion && packetAnimationId === null) {
      packetAnimationId = window.requestAnimationFrame(animatePackets);
    }
  }

  // Initialize view from URL hash (defaults to #overview)
  const initialView = getViewFromHash();
  try {
    if (!window.location.hash && window.history && typeof window.history.replaceState === "function") {
      window.history.replaceState(null, "", `#${initialView}`);
    }
  } catch {
    // Ignore history restrictions on non-HTTP origins
  }
  switchView(initialView, { updateHash: false, immediate: true });

  // 7. Systems & Projects Silky Spring-Glide Drawers + Brief | JSON Toggle
  const systemPayloads = {
    "system-drawer-01": {
      project: "Automated Market & Environmental Data Pipeline (CLI Monitor)",
      stack: ["Python", "REST APIs", "JSON", "CSV", "SQLite"],
      architecture:
        "CoinGecko & Open-Meteo REST APIs -> Schema Validation & Retry Logic -> SQLite & CSV Export",
      highlights: [
        "Extracted live quantitative market and weather telemetry from public REST endpoints",
        "Validated nested JSON schemas with fault-tolerant exception handling and retries",
        "Automated reproducible persistence into clean CSV exports and relational SQLite tables",
      ],
      repo: "https://github.com/agysagyss-glitch/api-data-monitor",
      status: "active",
    },
    "system-drawer-02": {
      project: "Structured Financial & Expense Analytics Backend (REST API)",
      stack: ["Python", "FastAPI", "Pydantic", "SQLite", "Swagger/OpenAPI"],
      architecture:
        "Client Request -> FastAPI & Pydantic Validation -> Parameterized SQLite Persistence",
      highlights: [
        "Built modular REST endpoints to ingest, validate, filter, and summarize expense records",
        "Enforced strict I/O contracts with Pydantic models and parameterized SQLite queries",
        "Exposed interactive Swagger/OpenAPI specifications for reproducible API testing",
      ],
      repo: "https://github.com/agysagyss-glitch/expense-tracker-api",
      status: "active",
    },
  };

  const renderHighlightedJson = (codeEl, obj) => {
    if (!codeEl || !obj) return;
    codeEl.textContent = "";
    const formatted = JSON.stringify(obj, null, 2);
    const lines = formatted.split("\n");

    lines.forEach((line, lineIdx) => {
      const keyMatch = line.match(/^(\s*)"([^"]+)":\s*(.*)$/);
      if (keyMatch) {
        const [, indent, key, rest] = keyMatch;
        codeEl.appendChild(document.createTextNode(indent));

        const keySpan = document.createElement("span");
        keySpan.className = "json-key";
        keySpan.textContent = `"${key}"`;
        codeEl.appendChild(keySpan);

        const colonSpan = document.createElement("span");
        colonSpan.className = "json-punct";
        colonSpan.textContent = ": ";
        codeEl.appendChild(colonSpan);

        const strMatch = rest.match(/^"(.*)"(,?)$/);
        if (strMatch) {
          const strSpan = document.createElement("span");
          strSpan.className = "json-str";
          strSpan.textContent = `"${strMatch[1]}"`;
          codeEl.appendChild(strSpan);
          if (strMatch[2]) {
            const comma = document.createElement("span");
            comma.className = "json-punct";
            comma.textContent = strMatch[2];
            codeEl.appendChild(comma);
          }
        } else {
          const punct = document.createElement("span");
          punct.className = "json-punct";
          punct.textContent = rest;
          codeEl.appendChild(punct);
        }
      } else {
        const arrStrMatch = line.match(/^(\s*)"(.*)"(,?)$/);
        if (arrStrMatch) {
          codeEl.appendChild(document.createTextNode(arrStrMatch[1]));
          const strSpan = document.createElement("span");
          strSpan.className = "json-str";
          strSpan.textContent = `"${arrStrMatch[2]}"`;
          codeEl.appendChild(strSpan);
          if (arrStrMatch[3]) {
            const comma = document.createElement("span");
            comma.className = "json-punct";
            comma.textContent = arrStrMatch[3];
            codeEl.appendChild(comma);
          }
        } else {
          const punct = document.createElement("span");
          punct.className = "json-punct";
          punct.textContent = line;
          codeEl.appendChild(punct);
        }
      }

      if (lineIdx < lines.length - 1) {
        codeEl.appendChild(document.createTextNode("\n"));
      }
    });
  };

  Object.entries(systemPayloads).forEach(([drawerId, payload]) => {
    const codeEl = document.querySelector(`[data-json-output="${drawerId}"]`);
    renderHighlightedJson(codeEl, payload);
  });

  const systemTriggers = Array.from(document.querySelectorAll(".system-row__trigger"));
  systemTriggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const drawerId = trigger.getAttribute("aria-controls");
      const drawer = drawerId ? document.getElementById(drawerId) : null;
      if (!drawer) return;

      const nextExpanded = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(nextExpanded));
      drawer.classList.toggle("is-open", nextExpanded);
      drawer.setAttribute("aria-hidden", String(!nextExpanded));
    });
  });

  document.querySelectorAll(".system-drawer").forEach((drawer) => {
    const modeBtns = Array.from(drawer.querySelectorAll("[data-drawer-mode]"));
    const briefPanel = drawer.querySelector('[data-drawer-panel="brief"]');
    const jsonPanel = drawer.querySelector('[data-drawer-panel="json"]');
    const copyJsonBtn = drawer.querySelector("[data-copy-json]");

    modeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.dataset.drawerMode;
        const isJson = mode === "json";

        modeBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });

        if (briefPanel) briefPanel.hidden = isJson;
        if (jsonPanel) jsonPanel.hidden = !isJson;
        if (copyJsonBtn) copyJsonBtn.hidden = !isJson;
      });
    });
  });

  // 7b. Interactive SQL Query Bar, Table Toggle, Spotlight Lineage & Syllabus Focus (#stack)
  const stackSection = document.getElementById("stack");
  const sqlDomainChips = Array.from(document.querySelectorAll("[data-sql-domain]"));
  const sqlDomainVal = document.getElementById("sql-domain-val");
  const stackQueryTelemetry = document.getElementById("stack-query-telemetry");
  const stackViewBtns = Array.from(document.querySelectorAll("[data-stack-view]"));
  const stackSpecTable = document.getElementById("stack-spec-table");
  const stackSqlTableWrap = document.getElementById("stack-sql-table-wrap");
  const stackSqlTbody = document.getElementById("stack-sql-tbody");
  const stackCols = Array.from(document.querySelectorAll("#stack-spec-table .spec-col"));
  const stackRows = Array.from(document.querySelectorAll("#stack-spec-table .spec-list__row"));
  const stackEmptyEl = document.getElementById("stack-sql-empty");
  const stackResetBtn = document.getElementById("stack-sql-reset");

  let activeSqlDomain = "ALL";
  let activeStackView = "grid";

  const renderStackSqlTable = (matchedRows) => {
    if (!stackSqlTbody || !stackSqlTableWrap) return;
    stackSqlTbody.textContent = "";

    matchedRows.forEach((row) => {
      const domainName =
        row.closest(".spec-col")?.querySelector(".spec-col__heading")?.textContent?.trim() ||
        "Stack";
      const category = row.querySelector("dt")?.textContent?.trim() || "";
      const stackText = row.querySelector(".spec-item-text")?.textContent?.trim() || "";
      const pills = Array.from(row.querySelectorAll(".lineage-pill"));

      const tr = document.createElement("tr");

      const tdDomain = document.createElement("td");
      tdDomain.textContent = domainName;

      const tdCategory = document.createElement("td");
      tdCategory.textContent = category;

      const tdStack = document.createElement("td");
      tdStack.textContent = stackText;

      const tdLinked = document.createElement("td");
      if (pills.length > 0) {
        const wrap = document.createElement("div");
        wrap.className = "spec-lineage";
        pills.forEach((pill) => wrap.appendChild(pill.cloneNode(true)));
        tdLinked.appendChild(wrap);
      } else {
        const dash = document.createElement("span");
        dash.className = "sql-result-empty";
        dash.textContent = "—";
        tdLinked.appendChild(dash);
      }

      tr.append(tdDomain, tdCategory, tdStack, tdLinked);
      stackSqlTbody.appendChild(tr);
    });
  };

  const syncStackDisplayMode = (visibleCount) => {
    const isTable = activeStackView === "table";
    if (stackSpecTable) {
      stackSpecTable.hidden = isTable && visibleCount > 0;
    }
    if (stackSqlTableWrap) {
      stackSqlTableWrap.hidden = !isTable || visibleCount === 0;
    }
  };

  const applyStackSqlFilter = () => {
    const t0 = typeof performance !== "undefined" ? performance.now() : 0;

    if (sqlDomainVal) sqlDomainVal.textContent = `'${activeSqlDomain}'`;

    const matchedRows = [];

    stackRows.forEach((row) => {
      const domains = (row.dataset.domains || "ALL").split(",").map((d) => d.trim());
      const show = activeSqlDomain === "ALL" || domains.includes(activeSqlDomain);
      row.hidden = !show;
      if (show) matchedRows.push(row);
    });

    let lastVisibleCol = null;
    stackCols.forEach((col) => {
      const visibleInCol = Array.from(col.querySelectorAll(".spec-list__row")).some((r) => !r.hidden);
      col.classList.toggle("is-empty", !visibleInCol);
      col.classList.remove("is-last-visible");
      if (visibleInCol) lastVisibleCol = col;
    });
    if (lastVisibleCol) lastVisibleCol.classList.add("is-last-visible");

    renderStackSqlTable(matchedRows);
    syncStackDisplayMode(matchedRows.length);

    if (stackEmptyEl) stackEmptyEl.hidden = matchedRows.length > 0;

    if (stackQueryTelemetry) {
      const elapsed =
        typeof performance !== "undefined"
          ? Math.max(0.1, performance.now() - t0).toFixed(1)
          : "0.2";
      const noun = matchedRows.length === 1 ? "row" : "rows";
      stackQueryTelemetry.textContent = `${matchedRows.length} ${noun} returned · ${elapsed}ms`;
    }
  };

  sqlDomainChips.forEach((chip) => {
    chip.addEventListener("click", () => {
      activeSqlDomain = chip.dataset.sqlDomain || "ALL";
      sqlDomainChips.forEach((c) => {
        const active = c === chip;
        c.classList.toggle("is-active", active);
        c.setAttribute("aria-pressed", String(active));
      });
      applyStackSqlFilter();
    });
  });

  stackViewBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.stackView === "table" ? "table" : "grid";
      activeStackView = mode;
      stackViewBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      const visibleCount = stackRows.filter((r) => !r.hidden).length;
      syncStackDisplayMode(visibleCount);
    });
  });

  stackResetBtn?.addEventListener("click", () => {
    activeSqlDomain = "ALL";
    sqlDomainChips.forEach((c) => {
      const active = c.dataset.sqlDomain === "ALL";
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-pressed", String(active));
    });
    applyStackSqlFilter();
  });

  // Delegated Lineage Spotlight + Click Navigation (#stack Grid & Table)
  const clearLineageSpotlight = () => {
    if (!stackSection) return;
    stackSection.classList.remove("is-lineage-spotlight");
    stackSection
      .querySelectorAll(".lineage-pill.is-spotlight-match")
      .forEach((pill) => pill.classList.remove("is-spotlight-match"));
  };

  const applyLineageSpotlight = (projectId) => {
    if (!stackSection || !projectId) return;
    stackSection.classList.add("is-lineage-spotlight");
    stackSection.querySelectorAll(".lineage-pill[data-project]").forEach((pill) => {
      pill.classList.toggle("is-spotlight-match", pill.dataset.project === projectId);
    });
  };

  stackSection?.addEventListener("mouseover", (event) => {
    const pill = event.target.closest(".lineage-pill[data-project]");
    if (!pill) return;
    applyLineageSpotlight(pill.dataset.project);
  });

  stackSection?.addEventListener("mouseout", (event) => {
    const fromPill = event.target.closest(".lineage-pill[data-project]");
    if (!fromPill) return;
    const toPill = event.relatedTarget?.closest?.(".lineage-pill[data-project]");
    if (!toPill || toPill.dataset.project !== fromPill.dataset.project) {
      clearLineageSpotlight();
    }
  });

  stackSection?.addEventListener("focusin", (event) => {
    const pill = event.target.closest(".lineage-pill[data-project]");
    if (pill) applyLineageSpotlight(pill.dataset.project);
  });

  stackSection?.addEventListener("focusout", (event) => {
    const fromPill = event.target.closest(".lineage-pill[data-project]");
    if (!fromPill) return;
    const toPill = event.relatedTarget?.closest?.(".lineage-pill[data-project]");
    if (!toPill) clearLineageSpotlight();
  });

  stackSection?.addEventListener("click", (event) => {
    const pill = event.target.closest(".lineage-pill[data-lineage-target]");
    if (!pill) return;
    const targetDrawerId = pill.dataset.lineageTarget;
    if (!targetDrawerId) return;
    clearLineageSpotlight();
    pendingLineageDrawerId = targetDrawerId;
    switchView("systems", { updateHash: true });
  });

  // Column 3 GATE DA Syllabus Focus Toggle
  const gateSyllabusToggle = document.getElementById("gate-syllabus-toggle");
  const gateSyllabusDrawer = document.getElementById("gate-syllabus-drawer");
  gateSyllabusToggle?.addEventListener("click", () => {
    if (!gateSyllabusDrawer) return;
    const nextOpen = gateSyllabusToggle.getAttribute("aria-expanded") !== "true";
    gateSyllabusToggle.setAttribute("aria-expanded", String(nextOpen));
    gateSyllabusDrawer.classList.toggle("is-open", nextOpen);
    gateSyllabusDrawer.setAttribute("aria-hidden", String(!nextOpen));
  });

  // Sync initial telemetry & SQL Table state cleanly
  applyStackSqlFilter();

  // 8. Clipboard Helper, Email Copy, JSON Copy + Global Toast
  const globalToast = document.getElementById("global-toast");
  const globalToastText = document.getElementById("global-toast-text");
  let toastTimerId = null;

  const showToast = (message) => {
    if (!globalToast || !globalToastText) return;
    globalToastText.textContent = message;
    globalToast.hidden = false;
    window.clearTimeout(toastTimerId);
    toastTimerId = window.setTimeout(() => {
      globalToast.hidden = true;
    }, 2200);
  };

  const copyTextToClipboard = async (text, toastMsg) => {
    let copied = false;

    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch {
        copied = false;
      }
    }

    if (!copied) {
      const helper = document.createElement("textarea");
      helper.value = text;
      helper.setAttribute("readonly", "");
      helper.style.position = "fixed";
      helper.style.opacity = "0";
      document.body.appendChild(helper);
      helper.select();
      copied = document.execCommand("copy");
      document.body.removeChild(helper);
    }

    if (copied && toastMsg) {
      showToast(toastMsg);
    }
    return copied;
  };

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const email = "2024ad0172@svce.ac.in";
      copyTextToClipboard(email, `Copied ${email} to clipboard`);
    });
  });

  document.querySelectorAll("[data-copy-json]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const drawerId = btn.dataset.copyJson;
      const payload = drawerId ? systemPayloads[drawerId] : null;
      if (!payload) return;
      copyTextToClipboard(JSON.stringify(payload, null, 2), "Copied project JSON to clipboard");
    });
  });

  // 8b. Contact Intent Chips, Live Subject Preview & Mailto Sync
  const contactIntentSubjects = {
    internship: "Data Engineering Internship Inquiry",
    collab: "Project Collaboration Inquiry",
    general: "General Inquiry — Portfolio",
  };

  const contactIntentChips = Array.from(document.querySelectorAll("[data-contact-intent]"));
  const contactSubjectVal = document.getElementById("contact-subject-val");
  const contactMailtoLink = document.getElementById("contact-mailto-link");

  const updateContactIntent = (key) => {
    const subject = contactIntentSubjects[key] || contactIntentSubjects.internship;
    if (contactSubjectVal) {
      contactSubjectVal.textContent = subject;
    }
    if (contactMailtoLink) {
      contactMailtoLink.setAttribute(
        "href",
        `mailto:2024ad0172@svce.ac.in?subject=${encodeURIComponent(subject)}`
      );
    }
  };

  if (contactIntentChips.length > 0) {
    contactIntentChips.forEach((chip) => {
      chip.addEventListener("click", () => {
        const key = chip.dataset.contactIntent || "internship";
        contactIntentChips.forEach((c) => {
          const active = c === chip;
          c.classList.toggle("is-active", active);
          c.setAttribute("aria-pressed", String(active));
        });
        updateContactIntent(key);
      });
    });

    updateContactIntent("internship");
  }

  // 9. Resume Preview Modal
  const resumeModal = document.getElementById("resume-modal");
  const resumeFrame = document.getElementById("resume-modal-frame");
  const resumeCloseBtn = document.getElementById("resume-modal-close");
  let lastTriggerEl = null;

  const openResumeModal = (triggerEl = null) => {
    if (!resumeModal || !resumeFrame) return;
    lastTriggerEl = triggerEl || document.activeElement;
    const targetSrc = resumeFrame.dataset.src;
    if (targetSrc && resumeFrame.getAttribute("src") !== targetSrc) {
      resumeFrame.setAttribute("src", targetSrc);
    }
    resumeModal.hidden = false;
    document.body.style.overflow = "hidden";
    window.requestAnimationFrame(() => resumeCloseBtn?.focus());
  };

  const closeResumeModal = () => {
    if (!resumeModal || resumeModal.hidden) return;
    resumeModal.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  };

  document.querySelectorAll("[data-resume-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeMoreMenu();
      openResumeModal(btn);
    });
  });

  resumeCloseBtn?.addEventListener("click", closeResumeModal);
  resumeModal?.querySelectorAll("[data-resume-close]").forEach((el) => {
    el.addEventListener("click", closeResumeModal);
  });

  // 10. Global Keyboard Handlers (Escape for overlays + ArrowLeft/ArrowRight + 1-5 view switching)
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (moreMenuDropdown?.classList.contains("is-open")) {
        closeMoreMenu();
        moreMenuBtn?.focus();
      } else if (resumeModal && !resumeModal.hidden) {
        closeResumeModal();
      } else if (workspaceShell?.classList.contains("is-mobile-sidebar-open")) {
        closeMobileSidebar();
      }
      return;
    }

    const activeTag = document.activeElement?.tagName;
    const isTyping =
      activeTag === "INPUT" ||
      activeTag === "TEXTAREA" ||
      activeTag === "SELECT" ||
      document.activeElement?.isContentEditable;

    if (
      !isTyping &&
      !event.metaKey &&
      !event.ctrlKey &&
      !event.altKey &&
      (!resumeModal || resumeModal.hidden)
    ) {
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        const currentIndex = mainViews.findIndex((v) => v.key === activeViewKey);
        if (event.key === "ArrowRight") {
          event.preventDefault();
          if (activeViewKey === "profile") {
            switchView(mainViews[0].key, { updateHash: true });
          } else if (currentIndex >= 0 && currentIndex < mainViews.length - 1) {
            switchView(mainViews[currentIndex + 1].key, { updateHash: true });
          }
        } else {
          event.preventDefault();
          if (currentIndex > 0) {
            switchView(mainViews[currentIndex - 1].key, { updateHash: true });
          }
        }
        return;
      }

      const digitIndex = Number.parseInt(event.key, 10) - 1;
      if (digitIndex >= 0 && digitIndex < mainViews.length && event.key === String(digitIndex + 1)) {
        switchView(mainViews[digitIndex].key, { updateHash: true });
      }
    }
  });

  // 11. Live GitHub Telemetry (10-min sessionStorage cache, silent offline fallback)
  const loadGitHubTelemetry = async () => {
    const CACHE_KEY = "gh_repos_telemetry_v1";
    const CACHE_TTL_MS = 10 * 60 * 1000;
    const API_URL =
      "https://api.github.com/users/agysagyss-glitch/repos?sort=updated&per_page=10";

    const formatRelativeUpdate = (isoDate) => {
      if (!isoDate) return "";
      const updatedMs = Date.parse(isoDate);
      if (Number.isNaN(updatedMs)) return "";
      const diffHours = Math.max(0, Math.floor((Date.now() - updatedMs) / (60 * 60 * 1000)));
      if (diffHours < 1) return "Updated <1h ago";
      if (diffHours < 24) return `Updated ${diffHours}h ago`;
      const diffDays = Math.floor(diffHours / 24);
      return `Updated ${diffDays}d ago`;
    };

    const applyTelemetry = (repos) => {
      if (!Array.isArray(repos) || repos.length === 0) return;

      const repoMap = new Map();
      repos.forEach((repo) => {
        if (repo && typeof repo.name === "string") {
          repoMap.set(repo.name.toLowerCase(), repo);
        }
      });

      document.querySelectorAll(".system-row[data-repo]").forEach((row) => {
        const key = (row.dataset.repo || "").toLowerCase();
        const match = repoMap.get(key);
        const badge = row.querySelector("[data-repo-meta]");
        if (!match || !badge) return;

        const parts = [];
        if (match.language) parts.push(match.language);
        const rel = formatRelativeUpdate(match.pushed_at || match.updated_at);
        if (rel) parts.push(rel);

        if (parts.length > 0) {
          badge.textContent = parts.join(" · ");
          badge.hidden = false;
        }
      });

      const ghDetail = document.getElementById("profile-gh-detail");
      const ghValue = document.getElementById("profile-gh-value");
      if (ghDetail && ghValue) {
        const countLabel =
          repos.length >= 10
            ? "10+ Public Repos · Live via GitHub API"
            : `${repos.length} Public Repos · Live via GitHub API`;
        ghValue.textContent = countLabel;
        ghDetail.hidden = false;
      }
    };

    try {
      const cachedRaw = sessionStorage.getItem(CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (
          parsed &&
          typeof parsed.timestamp === "number" &&
          Date.now() - parsed.timestamp < CACHE_TTL_MS &&
          Array.isArray(parsed.repos)
        ) {
          applyTelemetry(parsed.repos);
          return;
        }
      }
    } catch {
      // Ignore storage read errors
    }

    try {
      const response = await fetch(API_URL, {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!response.ok) return;
      const data = await response.json();
      if (!Array.isArray(data)) return;

      const compact = data.map((repo) => ({
        name: repo.name,
        language: repo.language,
        pushed_at: repo.pushed_at,
        updated_at: repo.updated_at,
      }));

      try {
        sessionStorage.setItem(
          CACHE_KEY,
          JSON.stringify({ timestamp: Date.now(), repos: compact })
        );
      } catch {
        // Ignore storage write errors
      }

      applyTelemetry(compact);
    } catch {
      // Fail silently when offline or rate-limited
    }
  };

  loadGitHubTelemetry();
});
