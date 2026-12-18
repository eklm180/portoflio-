/* ==========================================================================
   Portfolio — script principal (version 3D)
   Lit window.PORTFOLIO_CONFIG (config.js) et construit les sections.
   La scène WebGL de l'accueil est dans scene.js.
   ========================================================================== */
(function () {
  "use strict";

  const CONFIG = window.PORTFOLIO_CONFIG || {};
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  /* ---------- Outils ---------- */
  const isFilled = (v) => typeof v === "string" && v.trim() !== "" && !/^\[.*\]$/.test(v.trim());
  const escapeHTML = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const ICONS = {
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
    braces: '<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5a2 2 0 0 0 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5a2 2 0 0 1 2-2 2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
    type: '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    server: '<rect x="2" y="3" width="20" height="8" rx="2"/><rect x="2" y="13" width="20" height="8" rx="2"/><line x1="6" y1="7" x2="6.01" y2="7"/><line x1="6" y1="17" x2="6.01" y2="17"/>',
    devices: '<rect x="2" y="4" width="14" height="11" rx="2"/><path d="M6 19h6"/><path d="M9 15v4"/><rect x="17.5" y="8" width="4.5" height="11" rx="1"/>',
    git: '<circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 7.5v9"/><path d="M18 11.5c0 3.5-3 4.5-9.5 6"/>',
    message: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    arrow: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
    copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    zoom: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3M11 8v6M8 11h6"/>',
    star: '<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
    gamepad: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".6"/><circle cx="18" cy="13.5" r=".6"/>',
    cart: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M2 3h3l2.6 12.4a2 2 0 0 0 2 1.6h8.2a2 2 0 0 0 2-1.5L22 8H6"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.code}</svg>`;
  const LEVELS = { debutant: "Débutant", intermediaire: "Intermédiaire", avance: "Avancé" };

  function toast(message) {
    const el = $("#toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  /* ---------- Identité & SEO ---------- */
  function applyIdentity() {
    const pseudo = CONFIG.pseudo || "[TON PSEUDO]";
    const role = CONFIG.role || "Web Developer";
    $$("[data-pseudo]").forEach((el) => (el.textContent = pseudo));
    $$("[data-role]").forEach((el) => (el.textContent = role));
    if (CONFIG.tagline) $$("[data-tagline]").forEach((el) => (el.textContent = CONFIG.tagline));

    const mark = $("[data-initials]");
    if (isFilled(CONFIG.avatar)) {
      mark.classList.add("nav__logo-mark--img");
      mark.innerHTML = `<img src="${escapeHTML(CONFIG.avatar)}" alt="" width="38" height="38" />`;
    } else if (isFilled(pseudo)) {
      const initials = pseudo.replace(/[^\p{L}\p{N}]/gu, "").slice(0, 2).toUpperCase();
      if (initials) mark.textContent = initials;
    }

    document.title = `${pseudo} — ${role} | Portfolio`;
    const setMeta = (sel, val) => { const m = $(sel); if (m) m.setAttribute("content", val); };
    setMeta('meta[name="author"]', pseudo);
    setMeta('meta[property="og:title"]', `${pseudo} — ${role}`);
  }

  /* ---------- Accueil : mini-chiffres + bandeau ---------- */
  function renderHeroExtras() {
    const mini = (CONFIG.stats || []).slice(0, 3);
    $("#hero-mini").innerHTML = mini
      .map((s) => `<li><strong class="gradient-text">${escapeHTML(s.value)}</strong><span>${escapeHTML(s.label)}</span></li>`)
      .join("");

    const words = [...new Set([
      ...(CONFIG.skills || []).map((s) => s.name),
      ...(CONFIG.works || []).flatMap((w) => w.tech || []),
    ])];
    const row = words.map((w) => `<span>${escapeHTML(w)}</span>`).join("");
    $("#marquee").innerHTML = row + row; // doublé pour une boucle continue
  }

  /* ---------- À propos ---------- */
  function renderAbout() {
    const about = CONFIG.about || {};
    const pseudo = CONFIG.pseudo || "";
    const sub = [CONFIG.age ? `${CONFIG.age} ans` : "", "Développeur web & FiveM"].filter(Boolean).join(" · ");
    const idTags = (CONFIG.skills || []).filter((s) => !s.featured).slice(0, 5)
      .map((s) => `<span class="tag">${escapeHTML(s.name)}</span>`).join("");

    $("#profile").innerHTML = `
      ${isFilled(CONFIG.avatar) ? `
        <div class="idcard__avatar-wrap">
          <span class="idcard__ring"></span>
          <img class="idcard__avatar" src="${escapeHTML(CONFIG.avatar)}" alt="Photo de profil de ${escapeHTML(pseudo)}" width="150" height="150" />
        </div>` : ""}
      <strong class="idcard__name">${escapeHTML(pseudo)}</strong>
      <span class="idcard__sub">${escapeHTML(sub)}</span>
      <div class="idcard__tags">${idTags}</div>
      <p class="idcard__foot"><span class="pulse-dot" aria-hidden="true"></span>${escapeHTML(CONFIG.role || "Web Developer")}</p>`;

    $("#about-text").innerHTML = (about.paragraphs || []).map((p) => `<p>${escapeHTML(p)}</p>`).join("");
    $("#about-values").innerHTML = (about.values || [])
      .map((v, i) => `
        <li class="card value reveal" style="--delay:${i * 0.08}s" data-tilt>
          <span class="value__num">0${i + 1}</span>
          <h3>${escapeHTML(v.title)}</h3><p>${escapeHTML(v.text)}</p>
        </li>`)
      .join("");

    $("#about-stats").innerHTML = (CONFIG.stats || [])
      .map((st, i) => `<li class="stat reveal" style="--delay:${i * 0.07}s"><strong class="gradient-text" data-count="${escapeHTML(st.value)}">${escapeHTML(st.value)}</strong><span>${escapeHTML(st.label)}</span></li>`)
      .join("");

    $("#experience").innerHTML = (CONFIG.experience || [])
      .map((x) => `
        <article class="card xp reveal">
          <div class="xp__side">
            <span class="xp__period">${escapeHTML(x.period)}</span>
            <p class="xp__org">${escapeHTML(x.org)}</p>
            <h3 class="xp__role">${escapeHTML(x.role)}</h3>
          </div>
          <div>
            <p class="xp__text">${escapeHTML(x.text)}</p>
            <ul class="xp__list">${(x.deliverables || []).map((d) => `<li>${icon("check")}${escapeHTML(d)}</li>`).join("")}</ul>
          </div>
        </article>`)
      .join("");
  }

  /* ---------- Compétences ---------- */
  function renderSkills() {
    $("#skills-grid").innerHTML = (CONFIG.skills || [])
      .map((s, i) => {
        const lvl = LEVELS[s.level];
        const badge = lvl ? `<span class="level level--${s.level}">${lvl}</span>` : "";
        return `
        <li class="card skill${s.featured ? " skill--featured" : ""} reveal" style="--delay:${(i % 4) * 0.07}s" data-tilt>
          <div class="skill__top"><span class="skill__icon">${icon(s.icon)}</span>${badge}</div>
          <h3 class="skill__name">${escapeHTML(s.name)}</h3>
          ${s.note ? `<span class="skill__note">${escapeHTML(s.note)}</span>` : ""}
          <p class="skill__desc">${escapeHTML(s.description || "")}</p>
        </li>`;
      })
      .join("");
  }

  /* ---------- Sphère 3D de compétences ---------- */
  function initTagSphere() {
    const box = $("#tagsphere");
    if (!box) return;
    const skills = CONFIG.skills || [];
    const extra = [...new Set((CONFIG.works || []).flatMap((w) => w.tech || []))];
    const words = [...skills.map((s) => ({ t: s.name, hot: !!s.featured })), ...extra.map((t) => ({ t, hot: false }))];
    box.innerHTML = words.map((w) => `<span class="tagsphere__item${w.hot ? " tagsphere__item--hot" : ""}">${escapeHTML(w.t)}</span>`).join("");
    const els = $$(".tagsphere__item", box);
    const n = els.length;
    // Répartition régulière sur une sphère (spirale de Fibonacci)
    const pts = els.map((_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      return [Math.cos(a) * r, y, Math.sin(a) * r];
    });
    let ax = 0.3, ay = 0, vx = 0.0016, vy = 0.004, drag = null, visible = false;

    const draw = () => {
      const R = Math.min(box.clientWidth, box.clientHeight) * 0.42;
      const RX = Math.min(R * 1.35, box.clientWidth / 2 - 70);
      const cx = Math.cos(ax), sx = Math.sin(ax), cy = Math.cos(ay), sy = Math.sin(ay);
      pts.forEach(([x, y, z], i) => {
        const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
        const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const s = 0.62 + (z2 + 1) * 0.3;
        const el = els[i];
        el.style.transform = `translate(-50%,-50%) translate3d(${x1 * RX}px,${y2 * R}px,0) scale(${s})`;
        el.style.opacity = (0.25 + (z2 + 1) * 0.375).toFixed(2);
        el.style.zIndex = String(Math.round((z2 + 1) * 100));
      });
    };
    const loop = () => {
      if (!drag) { ay += vy; ax += vx; vy += (0.004 - vy) * 0.02; vx += (0.0016 - vx) * 0.02; }
      draw();
      if (visible) requestAnimationFrame(loop);
    };
    draw();
    if (reduceMotion) return;

    box.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; box.setPointerCapture(e.pointerId); });
    box.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      ay += dx * 0.008; ax -= dy * 0.008; vy = dx * 0.002; vx = -dy * 0.002;
      drag = { x: e.clientX, y: e.clientY };
      draw();
    });
    const end = () => (drag = null);
    box.addEventListener("pointerup", end);
    box.addEventListener("pointercancel", end);
    const sphereObs = new IntersectionObserver(([en]) => {
      const was = visible; visible = en.isIntersecting;
      if (visible && !was) requestAnimationFrame(loop);
    });
    sphereObs.observe(box);
  }

  /* ---------- Réalisations ---------- */
  function renderWorks() {
    const works = CONFIG.works || [];
    let featuredCount = 0;
    $("#works-grid").innerHTML = works
      .map((w, i) => {
        const imgs = w.images || [];
        const hasVideo = isFilled(w.video);
        const preview = w.preview || w.poster || (imgs[0] && imgs[0].src) || "";
        const canOpen = hasVideo || imgs.length > 0;
        const tags = (w.tech || []).map((t) => `<span class="tag">${escapeHTML(t)}</span>`).join("");
        const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>';
        const galleryBtn = hasVideo
          ? `<button class="btn btn--${isFilled(w.url) ? "ghost" : "primary"} btn--sm" type="button" data-gallery="${i}">${playIcon}Regarder la vidéo</button>`
          : imgs.length
          ? `<button class="btn btn--${isFilled(w.url) ? "ghost" : "primary"} btn--sm" type="button" data-gallery="${i}">
               ${imgs.length > 1 ? `Voir les captures (${imgs.length})` : "Voir la capture"}
             </button>`
          : "";
        const siteBtn = isFilled(w.url)
          ? `<a class="btn btn--primary btn--sm" href="${escapeHTML(w.url)}" target="_blank" rel="noopener">Voir le site ${icon("arrow")}</a>`
          : "";
        const media = hasVideo
          ? `<video class="work__video" src="${escapeHTML(w.video)}" ${w.poster ? `poster="${escapeHTML(w.poster)}"` : ""} muted loop playsinline preload="metadata" aria-hidden="true"></video>
             <span class="work__live"><span class="pulse-dot" aria-hidden="true"></span>Vidéo</span>
             <span class="work__play">${playIcon}</span>`
          : `<img src="${escapeHTML(preview)}" alt="Capture du projet ${escapeHTML(w.title)}" loading="lazy" />
             ${imgs.length > 1 ? `<span class="work__count">${imgs.length} captures</span>` : ""}
             <span class="work__zoom">${icon("zoom").replace("<svg", '<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"')}Agrandir</span>`;
        const previewBtn = `
          <button class="work__preview${hasVideo ? " work__preview--video" : ""}" type="button" ${canOpen ? `data-gallery="${i}"` : "disabled"} aria-label="${hasVideo ? "Regarder la vidéo de" : "Agrandir les captures de"} ${escapeHTML(w.title)}">
            ${hasVideo ? `<span class="work__browser" aria-hidden="true"><i></i><i></i><i></i></span>` : ""}
            ${media}
          </button>`;
        const reverse = w.featured && featuredCount++ % 2 === 1;
        return `
        <article class="card work${w.featured ? " work--featured" : ""}${reverse ? " work--reverse" : ""} reveal" style="--delay:${(i % 2) * 0.1}s" ${w.featured ? "" : "data-tilt"}>
          ${w.featured ? `<div class="work__stage">${previewBtn}</div>` : previewBtn}
          <div class="work__body">
            ${w.featured ? `<span class="work__badge">${icon("star").replace("<svg", '<svg width="12" height="12" fill="currentColor"')}Projet phare</span>` : ""}
            <p class="work__cat">${escapeHTML(w.category || "")}</p>
            <h3 class="work__title">${escapeHTML(w.title)}</h3>
            <p class="work__desc">${escapeHTML(w.description)}</p>
            <div class="tags" aria-label="Technologies et type">${tags}</div>
            <div class="work__actions">${siteBtn}${galleryBtn}</div>
          </div>
        </article>`;
      })
      .join("");

    $$("[data-gallery]").forEach((el) => el.addEventListener("click", () => openViewer(works[+el.dataset.gallery], 0, el)));

    // Les vidéos des cartes ne jouent que lorsqu'elles sont visibles (économie CPU/batterie)
    const vids = $$(".work__video");
    if (!vids.length || reduceMotion) return;
    const vidObs = new IntersectionObserver((entries) => entries.forEach((e) => {
      if (e.isIntersecting) { const p = e.target.play(); if (p && p.catch) p.catch(() => {}); }
      else e.target.pause();
    }), { threshold: 0.25 });
    vids.forEach((v) => vidObs.observe(v));
  }

  /* ---------- Visionneuse (captures ou vidéo) ---------- */
  const viewer = { work: null, index: 0, opener: null };
  function openViewer(work, index, opener) {
    viewer.work = work; viewer.opener = opener;
    $("#viewer-title").textContent = work.title;
    const box = $("#viewer");
    box.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => box.classList.add("is-open"));
    const vid = $("#viewer-video"), img = $("#viewer-img");
    if (isFilled(work.video)) {
      img.hidden = true; vid.hidden = false;
      if (work.poster) vid.poster = work.poster;
      vid.src = work.video;
      const p = vid.play(); if (p && p.catch) p.catch(() => {});
      $("#viewer-caption").textContent = "Démo vidéo du site";
      $("#viewer-count").textContent = "";
      $("#viewer-prev").hidden = $("#viewer-next").hidden = true;
    } else {
      vid.hidden = true; img.hidden = false;
      showSlide(index);
    }
    $("#viewer .viewer__btn").focus();
  }
  function showSlide(i) {
    const imgs = viewer.work.images || [];
    if (!imgs.length) return;
    viewer.index = (i + imgs.length) % imgs.length;
    const cur = imgs[viewer.index];
    const img = $("#viewer-img");
    img.src = cur.src;
    img.alt = cur.caption || viewer.work.title;
    $("#viewer-caption").textContent = cur.caption || "";
    $("#viewer-count").textContent = imgs.length > 1 ? `${viewer.index + 1} / ${imgs.length}` : "";
    const multi = imgs.length > 1;
    $("#viewer-prev").hidden = !multi;
    $("#viewer-next").hidden = !multi;
  }
  function closeViewer() {
    const box = $("#viewer");
    if (box.hidden) return;
    box.classList.remove("is-open");
    document.body.style.overflow = "";
    const vid = $("#viewer-video");
    vid.pause(); vid.removeAttribute("src"); vid.load();
    setTimeout(() => (box.hidden = true), 300);
    if (viewer.opener) viewer.opener.focus();
  }
  function initViewer() {
    $$("#viewer [data-close]").forEach((b) => b.addEventListener("click", closeViewer));
    $("#viewer-prev").addEventListener("click", () => showSlide(viewer.index - 1));
    $("#viewer-next").addEventListener("click", () => showSlide(viewer.index + 1));
    document.addEventListener("keydown", (e) => {
      if ($("#viewer").hidden) return;
      if (e.key === "Escape") closeViewer();
      if (e.key === "ArrowLeft") showSlide(viewer.index - 1);
      if (e.key === "ArrowRight") showSlide(viewer.index + 1);
    });
  }

  /* ---------- Contact ---------- */
  function contactCard(ico, label, valueHTML, action = "") {
    return `<li class="card contact-item" data-tilt>
      <span class="contact-item__icon">${icon(ico)}</span>
      <span class="contact-item__info"><span class="contact-item__label">${label}</span>${valueHTML}</span>
      ${action}
    </li>`;
  }
  const emptyValue = `<span class="contact-item__value contact-item__value--empty">À renseigner dans config.js</span>`;
  const copyBtn = (v, label) => `<button class="contact-item__action" type="button" data-copy="${escapeHTML(v)}" aria-label="${label}">${icon("copy")}</button>`;

  function renderContact() {
    const c = CONFIG.contact || {};
    const items = [];

    // Discord : pas d'URL publique fiable à partir d'un pseudo → bouton "copier"
    items.push(isFilled(c.discord)
      ? contactCard("message", "Discord", `<span class="contact-item__value">${escapeHTML(c.discord)}</span>`, copyBtn(c.discord, "Copier le pseudo Discord"))
      : contactCard("message", "Discord", emptyValue));

    if (c.github !== undefined) {
      const gh = isFilled(c.github) ? c.github.replace(/^@/, "") : "";
      items.push(gh
        ? contactCard("git", "GitHub",
            `<a class="contact-item__value stretched" href="https://github.com/${encodeURIComponent(gh)}" target="_blank" rel="noopener me">github.com/${escapeHTML(gh)}</a>`,
            `<span class="contact-item__action" aria-hidden="true">${icon("arrow")}</span>`)
        : contactCard("git", "GitHub", emptyValue));
    }

    items.push(isFilled(c.email)
      ? contactCard("mail", "Email", `<a class="contact-item__value" href="mailto:${escapeHTML(c.email)}">${escapeHTML(c.email)}</a>`, copyBtn(c.email, "Copier l'adresse email"))
      : contactCard("mail", "Email", emptyValue));

    $("#contact-list").innerHTML = items.join("");

    $$("[data-copy]").forEach((btn) =>
      btn.addEventListener("click", async () => {
        const value = btn.getAttribute("data-copy");
        try {
          await navigator.clipboard.writeText(value);
        } catch {
          const ta = Object.assign(document.createElement("textarea"), { value });
          document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove();
        }
        btn.innerHTML = icon("check");
        toast(`« ${value} » copié dans le presse-papiers`);
        setTimeout(() => (btn.innerHTML = icon("copy")), 1800);
      })
    );
  }

  /* ---------- Navigation ---------- */
  function initNav() {
    const nav = $("#nav");
    const toggle = $("#nav-toggle");
    const links = $("#nav-links");
    const progress = $(".scroll-progress");

    const closeMenu = () => {
      links.classList.remove("is-open");
      nav.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
    };
    toggle.addEventListener("click", () => {
      const open = !links.classList.contains("is-open");
      links.classList.toggle("is-open", open);
      nav.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    $$(".nav__link").forEach((a) => a.addEventListener("click", closeMenu));
    document.addEventListener("keydown", (e) => e.key === "Escape" && closeMenu());

    let ticking = false;
    const onScroll = () => {
      const y = window.scrollY;
      nav.classList.toggle("is-scrolled", y > 20);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      ticking = false;
    };
    window.addEventListener("scroll", () => { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
    onScroll();

    const map = new Map($$(".nav__link").map((a) => [a.getAttribute("href").slice(1), a]));
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (e.isIntersecting) {
          map.forEach((a) => a.classList.remove("is-active"));
          const a = map.get(e.target.id);
          if (a) a.classList.add("is-active");
        }
      }),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    $$("main section[id]").forEach((s) => spy.observe(s));
  }

  /* ---------- Apparition au défilement + compteurs ---------- */
  function countUp(el) {
    const raw = el.dataset.count || "";
    const m = raw.match(/^(\d+(?:[.,]\d+)?)(.*)$/);
    if (!m || reduceMotion) return;
    const decimals = (m[1].split(/[.,]/)[1] || "").length;
    const sep = m[1].includes(",") ? "," : ".";
    const target = parseFloat(m[1].replace(",", "."));
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const v = target * (1 - Math.pow(1 - p, 4));
      el.textContent = v.toFixed(decimals).replace(".", sep) + m[2];
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  function initReveal() {
    const els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const revealObs = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-visible");
        $$("[data-count]", e.target).forEach(countUp);
        revealObs.unobserve(e.target);
      }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    els.forEach((el) => revealObs.observe(el));
  }

  /* ---------- Relief 3D des cartes (tilt) + lueur ---------- */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    $$("[data-tilt]").forEach((el) => {
      const glare = document.createElement("span");
      glare.className = "tilt-glare";
      el.appendChild(glare);
      const max = el.classList.contains("idcard") ? 14 : el.classList.contains("skill--featured") ? 6 : 9;
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        const base = el.classList.contains("code-window") ? "rotateY(-14deg) rotateX(6deg) " : "";
        el.classList.add("is-tilting");
        el.style.transform = `perspective(1000px) ${base}rotateX(${(0.5 - py) * max}deg) rotateY(${(px - 0.5) * max}deg) translateZ(0)`;
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.style.setProperty("--ga", `${Math.atan2(py - 0.5, px - 0.5) * (180 / Math.PI) + 90}deg`);
      });
      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-tilting");
        el.style.transform = "";
      });
    });
    // Lueur sur les cartes sans tilt
    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest && e.target.closest(".card:not([data-tilt])");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- Boutons magnétiques ---------- */
  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      b.addEventListener("pointerleave", () => (b.style.transform = ""));
    });
  }

  /* ---------- Fenêtre de code : frappe animée ---------- */
  function initCodeTyping() {
    const target = $("#code-typing");
    if (!target) return;
    const pseudo = CONFIG.pseudo || "[TON PSEUDO]";
    const tokens = [
      ["tok-c", "// Profil du développeur\n"],
      ["tok-k", "const "], ["", "developer = {\n"],
      ["tok-p", "  pseudo"], ["", ": "], ["tok-s", `"${pseudo}"`], ["", ",\n"],
      ["tok-p", "  role"], ["", ": "], ["tok-s", `"${CONFIG.role || "Web Developer"}"`], ["", ",\n"],
      ["tok-p", "  experience"], ["", ": "], ["tok-s", '"2,5 ans"'], ["", ",\n"],
      ["tok-p", "  stack"], ["", ": ["], ["tok-s", '"FiveM"'], ["", ", "], ["tok-s", '"web"'], ["", ", "], ["tok-s", '"boutiques"'], ["", "],\n"],
      ["tok-p", "  disponible"], ["", ": "], ["tok-n", "true"], ["", ",\n};\n\n"],
      ["tok-k", "function "], ["tok-f", "rejoindre"], ["", "(equipe) {\n"],
      ["", "  "], ["tok-k", "return "], ["", "equipe."], ["tok-f", "ajouter"], ["", "(developer);\n}\n"],
    ];
    if (reduceMotion) {
      target.innerHTML = tokens.map(([c, t]) => `<span class="${c}">${escapeHTML(t)}</span>`).join("");
      return;
    }
    let ti = 0, ci = 0, span = null;
    const step = () => {
      if (ti >= tokens.length) return;
      const [cls, text] = tokens[ti];
      if (!span) { span = document.createElement("span"); span.className = cls; target.appendChild(span); }
      const ch = text[ci++];
      span.textContent += ch;
      if (ci >= text.length) { ti++; ci = 0; span = null; }
      setTimeout(step, ch === "\n" ? 120 : 18 + Math.random() * 26);
    };
    setTimeout(step, 1200);
  }

  /* ---------- Écran d'intro ---------- */
  function initLoader() {
    const loader = $("#loader");
    const finish = () => {
      document.body.classList.remove("is-loading");
      if (!loader) return;
      loader.classList.add("is-done");
      setTimeout(() => loader.remove(), 1000);
    };
    if (!loader || reduceMotion) { finish(); return; }

    // Texte découpé lettre par lettre
    const p2 = $("[data-pseudo-letters]");
    if (p2 && CONFIG.pseudo) p2.dataset.letters = CONFIG.pseudo;
    $$("[data-letters]", loader).forEach((el) => {
      el.innerHTML = [...el.dataset.letters].map((ch, i) => `<span class="ch" style="--c:${i}">${escapeHTML(ch)}</span>`).join("");
    });

    // Barre de progression + statut
    const fill = $("#loader-fill"), pct = $("#loader-pct"), status = $("#loader-status");
    const steps = [[0, "chargement"], [35, "conception"], [70, "scène 3D"], [96, "prêt"]];
    const DURATION = 2900;
    const t0 = performance.now();
    let done = false;

    // Petite étincelle qui flotte (et suit la souris si elle bouge)
    const spark = $(".loader__spark", loader);
    let mx = null, my = null, sx = innerWidth / 2, sy = innerHeight * 0.3;
    loader.addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; });

    const tick = (now) => {
      if (done) return;
      const p = Math.min(1, (now - t0) / DURATION);
      const v = Math.round((1 - Math.pow(1 - p, 3)) * 100);
      fill.style.width = v + "%";
      pct.textContent = v + "%";
      status.textContent = steps.filter((s) => v >= s[0]).pop()[1];
      const t = now / 1000;
      const tx = mx ?? innerWidth / 2 + Math.cos(t * 0.9) * innerWidth * 0.28;
      const ty = my ?? innerHeight * 0.45 + Math.sin(t * 1.3) * innerHeight * 0.25;
      sx += (tx - sx) * 0.06; sy += (ty - sy) * 0.06;
      spark.style.transform = `translate(${sx}px,${sy}px)`;
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(end, 350);
    };
    const end = () => { if (done) return; done = true; finish(); };
    requestAnimationFrame(tick);
    loader.addEventListener("click", end); // un clic passe l'intro
    setTimeout(end, 6000); // sécurité
  }

  /* ---------- Initialisation ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    applyIdentity();
    initLoader();
    renderHeroExtras();
    renderAbout();
    renderSkills();
    renderWorks();
    initViewer();
    renderContact();
    initNav();
    initReveal();
    initTilt();
    initMagnetic();
    initTagSphere();
    initCodeTyping();
    // Une fois l'animation d'entrée finie, on libère l'élément (pour que le relief 3D puisse agir)
    $$(".intro").forEach((el) => el.addEventListener("animationend", () => el.classList.remove("intro"), { once: true }));
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
  });
})();
