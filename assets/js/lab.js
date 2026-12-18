/* ==========================================================================
   Atelier — explications interactives du code
   Chaque sujet = une démo en 3D + le code + des étapes expliquées.
   Pour ajouter un sujet : ajoutez un objet dans TOPICS (en bas de la partie
   "Contenu") et une démo dans DEMOS avec la même clé.
   ========================================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ======================================================================
     Contenu
     - code  : le code affiché. ⟦nom⟧ = valeur mise à jour en direct par la démo
     - steps : explications. lines = [première, dernière] ligne (comptées à partir de 1)
               focus = ce que la démo doit montrer pendant l'étape
     ====================================================================== */
  const TOPICS = [
    {
      key: "couches",
      title: "Les 3 couches d'une page",
      short: "HTML · CSS · JS",
      icon: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
      file: "index.html",
      lang: "html",
      intro: "Une page web, c'est trois couches posées l'une sur l'autre. La démo les écarte en 3D : faites-la tourner à la souris.",
      code: `<!-- 1. HTML : la structure -->
<header class="nav">Eklm</header>
<main>
  <h1>Bonjour !</h1>
  <button id="btn">Me contacter</button>
</main>

<style>
  /* 2. CSS : l'apparence */
  .nav { background: #110e1b; }
  h1 { color: #a78bfa; font-size: 48px; }
  button { border-radius: 999px; }
</style>

<script>
  // 3. JS : le comportement
  btn.addEventListener("click", () => {
    btn.textContent = "Message envoyé !";
  });
</script>`,
      steps: [
        { lines: [1, 6], focus: "html", title: "HTML : le squelette", text: "Le HTML dit ce qu'il y a sur la page : un en-tête, un titre, un bouton. Il ne s'occupe pas du look : sans le reste, on verrait juste du texte noir sur fond blanc." },
        { lines: [8, 13], focus: "css", title: "CSS : la peinture", text: "Le CSS habille la structure : couleurs, tailles, polices, arrondis, ombres. Une même page HTML peut avoir un tout autre style juste en changeant son CSS." },
        { lines: [15, 20], focus: "js", title: "JavaScript : le comportement", text: "Le JavaScript fait réagir la page : ici, au clic sur le bouton, son texte change. C'est aussi lui qui anime la sphère 3D et l'intro de ce site." },
        { lines: [1, 20], focus: "all", title: "Les trois ensemble", text: "Le navigateur lit les trois et les empile : c'est la page finale que vous voyez. Cliquez sur « Assembler » dans la démo pour les remettre l'une sur l'autre." },
      ],
    },
    {
      key: "relief",
      title: "Le relief 3D en CSS",
      short: "perspective · rotate",
      icon: '<path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="m3 7 9 5 9-5"/><path d="M12 12v10"/>',
      file: "carte-3d.html",
      lang: "html",
      intro: "Les cartes de ce site pivotent sous la souris. Passez la souris sur la carte : les chiffres du code changent en direct.",
      code: `<style>
  .scene {
    perspective: ⟦persp⟧px;  /* distance de l'œil */
  }
  .carte {
    transform-style: preserve-3d;
    transform: rotateX(⟦rx⟧deg) rotateY(⟦ry⟧deg);
  }
  .carte .titre {
    transform: translateZ(⟦z⟧px); /* sort de la carte */
  }
</style>

<script>
  carte.addEventListener("pointermove", (e) => {
    const r = carte.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    carte.style.transform =
      \`rotateX(\${-y * 24}deg) rotateY(\${x * 24}deg)\`;
  });
</script>`,
      steps: [
        { lines: [2, 4], focus: "persp", title: "La perspective", text: "La perspective, c'est la distance entre votre œil et l'objet. Petite valeur = effet 3D très fort (comme le nez collé à l'écran). Grande valeur = effet doux. Essayez le curseur." },
        { lines: [5, 8], focus: "rot", title: "Faire pivoter la carte", text: "rotateX penche la carte vers l'avant ou l'arrière, rotateY la tourne à gauche ou à droite. preserve-3d garde les éléments à l'intérieur dans le même espace 3D." },
        { lines: [9, 11], focus: "depth", title: "Faire sortir les éléments", text: "translateZ avance un élément vers vous. Le titre et le bouton « flottent » au-dessus de la carte : c'est ce qui donne l'impression de relief quand elle tourne." },
        { lines: [14, 21], focus: "mouse", title: "Suivre la souris", text: "On mesure où est la souris sur la carte (de -0,5 à +0,5 dans chaque sens), puis on transforme ça en angle. Souris à droite = carte tournée vers la droite." },
      ],
    },
    {
      key: "scroll",
      title: "Animer au défilement",
      short: "IntersectionObserver",
      icon: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7v6M9 10l3 3 3-3"/>',
      file: "apparition.html",
      lang: "html",
      intro: "Sur ce site, les blocs apparaissent quand vous descendez. Faites défiler le téléphone de la démo pour voir le principe.",
      code: `<style>
  .bloc {
    opacity: 0;
    transform: rotateX(50deg) translateY(40px);
    transition: 0.7s ease;
  }
  .bloc.visible {
    opacity: 1;
    transform: none;
  }
</style>

<script>
  const observateur = new IntersectionObserver((entrees) => {
    entrees.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        observateur.unobserve(e.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll(".bloc")
    .forEach((bloc) => observateur.observe(bloc));
</script>`,
      steps: [
        { lines: [2, 6], focus: "hidden", title: "Au départ, caché", text: "Chaque bloc commence invisible et basculé en arrière en 3D. transition dit au navigateur d'animer le changement sur 0,7 seconde au lieu de le faire d'un coup." },
        { lines: [7, 10], focus: "shown", title: "L'état « visible »", text: "Quand on ajoute la classe visible, le bloc retrouve sa place normale. Le navigateur fait toute l'animation entre les deux états tout seul." },
        { lines: [14, 21], focus: "observer", title: "Le guetteur", text: "IntersectionObserver surveille les blocs et prévient dès que 30 % d'un bloc entre à l'écran (threshold: 0.3). On ajoute alors la classe, puis on arrête de le surveiller." },
        { lines: [23, 24], focus: "all", title: "Brancher tous les blocs", text: "On donne chaque bloc à surveiller au guetteur. C'est bien plus léger que de vérifier la position de chaque bloc à chaque pixel de défilement." },
      ],
    },
    {
      key: "maths3d",
      title: "Dessiner en 3D",
      short: "projection · canvas",
      icon: '<path d="m12 2 9 5v10l-9 5-9-5V7z"/><path d="m12 2v20M3 7l18 10M21 7 3 17"/>',
      file: "forme-3d.js",
      lang: "js",
      intro: "Un écran est plat. Pour afficher de la 3D, on calcule où chaque point doit tomber en 2D. Glissez sur la forme pour la tourner.",
      code: `// Les sommets de la forme : des points (x, y, z)
const points = [[-1, -1, -1], [1, -1, -1], /* … */];

function projeter([x, y, z], angle) {
  // 1. tourner le point autour de l'axe vertical
  const rx = x * Math.cos(angle) - z * Math.sin(angle);
  const rz = x * Math.sin(angle) + z * Math.cos(angle);

  // 2. perspective : plus c'est loin, plus c'est petit
  const echelle = 260 / (rz + ⟦dist⟧);
  return [rx * echelle + centreX, y * echelle + centreY];
}

function dessiner() {
  angle += 0.01;
  ctx.clearRect(0, 0, largeur, hauteur);
  aretes.forEach(([a, b]) => {
    const [x1, y1] = projeter(points[a], angle);
    const [x2, y2] = projeter(points[b], angle);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });
  requestAnimationFrame(dessiner); // ⟦fps⟧ images / seconde
}`,
      steps: [
        { lines: [1, 2], focus: "points", title: "Des points dans l'espace", text: "Une forme 3D, c'est juste une liste de sommets avec trois coordonnées : x (gauche-droite), y (haut-bas) et z (profondeur). Les arêtes relient ces sommets deux par deux." },
        { lines: [4, 7], focus: "rotation", title: "La rotation", text: "Un peu de trigonométrie (cos et sin) fait tourner chaque point autour d'un axe. On ne déplace pas la forme : on recalcule ses points à chaque image." },
        { lines: [9, 11], focus: "perspective", title: "La perspective", text: "On divise par la profondeur : un point loin (z grand) est ramené vers le centre, donc il paraît plus petit. Changez la distance avec le curseur pour voir l'effet." },
        { lines: [14, 26], focus: "boucle", title: "La boucle d'animation", text: "requestAnimationFrame relance le dessin environ 60 fois par seconde. La sphère de l'accueil fonctionne pareil avec Three.js, mais c'est la carte graphique (WebGL) qui fait les calculs, pour des milliers de points." },
      ],
    },
    {
      key: "fivem",
      title: "Une interface FiveM",
      short: "Lua ↔ NUI",
      icon: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".6"/><circle cx="18" cy="13.5" r=".6"/>',
      file: "client.lua + ui.js",
      lang: "lua",
      intro: "Mes menus FiveM sont des pages web affichées par-dessus le jeu (la NUI). Appuyez sur F5 dans la démo et regardez les messages passer entre le jeu et l'interface.",
      code: `-- client.lua (côté jeu)
RegisterCommand("menu", function()
  SetNuiFocus(true, true) -- donne la souris à l'interface
  SendNUIMessage({ action = "ouvrir" })
end)
RegisterKeyMapping("menu", "Ouvrir le menu", "keyboard", "F5")

RegisterNUICallback("choisir", function(data, cb)
  print("Choix : " .. data.item)
  SetNuiFocus(false, false)
  cb("ok")
end)

// ui.js (côté interface web)
window.addEventListener("message", (e) => {
  if (e.data.action === "ouvrir") menu.classList.add("ouvert");
});

function choisir(item) {
  fetch(\`https://\${GetParentResourceName()}/choisir\`, {
    method: "POST",
    body: JSON.stringify({ item }),
  });
}`,
      steps: [
        { lines: [1, 6], focus: "touche", title: "Le jeu écoute la touche", text: "Côté jeu, en Lua, on crée une commande « menu » liée à la touche F5. Quand on appuie, le jeu donne la souris à l'interface et lui envoie un message." },
        { lines: [14, 17], focus: "ouvrir", title: "L'interface reçoit le message", text: "L'interface est une vraie page web (HTML, CSS, JS). Elle écoute les messages du jeu et, quand elle reçoit « ouvrir », elle affiche le menu avec son animation." },
        { lines: [19, 24], focus: "choix", title: "L'interface répond au jeu", text: "Quand le joueur clique sur un choix, la page envoie une requête au jeu avec fetch. C'est comme ça que l'interface déclenche des actions dans le jeu." },
        { lines: [8, 12], focus: "retour", title: "Le jeu agit", text: "Côté Lua, RegisterNUICallback reçoit le choix, fait l'action (ici l'afficher), rend la souris au jeu et répond « ok » à l'interface." },
      ],
    },
  ];

  /* ======================================================================
     Coloration syntaxique (simple, faite maison)
     ====================================================================== */
  const LANGS = {
    js: { re: /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(const|let|var|function|return|new|if|else|for|of|async|await|true|false|null|this)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*)(?=\s*\()/g, cls: ["tok-c", "tok-s", "tok-k", "tok-n", "tok-f"] },
    css: { re: /(\/\*.*?\*\/)|("[^"]*")|([a-z-]+)(?=\s*:\s)|(#[0-9a-fA-F]{3,8}\b|\b\d*\.?\d+(?:px|deg|s|ms|%|em|rem)?\b)|([.#]?[a-zA-Z][\w-]*(?:\s[.#]?[\w-]+)*)(?=\s*\{)/g, cls: ["tok-c", "tok-s", "tok-p", "tok-n", "tok-f"] },
    html: { re: /(<!--.*?-->)|(<\/?[a-zA-Z][\w-]*|\/?>)|([a-zA-Z-]+)(?==)|("[^"]*")/g, cls: ["tok-c", "tok-k", "tok-p", "tok-s"] },
    lua: { re: /(--.*$)|("(?:[^"\\]|\\.)*"|'[^']*')|\b(local|function|end|if|then|else|elseif|return|true|false|nil|and|or|not)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][\w]*)(?=\s*\()/g, cls: ["tok-c", "tok-s", "tok-k", "tok-n", "tok-f"] },
  };
  function highlight(line, lang) {
    const { re, cls } = LANGS[lang];
    re.lastIndex = 0;
    let out = "", last = 0, m;
    while ((m = re.exec(line))) {
      if (m[0] === "") { re.lastIndex++; continue; }
      out += esc(line.slice(last, m.index));
      const g = m.slice(1).findIndex((x) => x !== undefined);
      out += `<span class="${cls[g]}">${esc(m[0])}</span>`;
      last = m.index + m[0].length;
    }
    return out + esc(line.slice(last));
  }
  function highlightCode(code, base) {
    let mode = base;
    return code.split("\n").map((line) => {
      const t = line.trim();
      let lm;
      if (/^<style/.test(t)) { lm = "html"; mode = "css"; }
      else if (/^<\/style/.test(t)) { lm = "html"; mode = base; }
      else if (/^<script/.test(t)) { lm = "html"; mode = "js"; }
      else if (/^<\/script/.test(t)) { lm = "html"; mode = base; }
      else if (/^--\s.*\.lua/.test(t)) { mode = "lua"; lm = mode; }
      else if (/^\/\/\s.*\.js/.test(t)) { mode = "js"; lm = mode; }
      else lm = mode;
      return highlight(line, lm).replace(/⟦(\w+)⟧/g, '<span class="lv" data-var="$1">…</span>');
    });
  }

  /* ======================================================================
     Démos
     Chaque démo reçoit (scène, api) et renvoie { focus(clé), destroy() }.
     api.set(nom, valeur) met à jour une valeur ⟦nom⟧ du code
     api.step(i) sélectionne l'étape i
     ====================================================================== */
  const DEMOS = {
    /* ---------- 1. Les couches ---------- */
    couches(stage, api) {
      stage.innerHTML = `
        <div class="d-stackwrap">
          <div class="d-stack">
            <div class="d-layer d-layer--html" data-l="html" style="--z:0">
              <span class="d-tagname">HTML</span>
              <div class="w w-nav">&lt;header&gt;</div>
              <div class="w w-h1">&lt;h1&gt;</div>
              <div class="w w-p">&lt;p&gt;</div>
              <div class="w w-btn">&lt;button&gt;</div>
              <div class="w w-c1">&lt;div&gt;</div><div class="w w-c2">&lt;div&gt;</div><div class="w w-c3">&lt;div&gt;</div>
            </div>
            <div class="d-layer d-layer--css" data-l="css" style="--z:1">
              <span class="d-tagname">CSS</span>
              <div class="s s-nav"><i></i><b></b><b></b><b></b></div>
              <div class="s s-h1">Bonjour !</div>
              <div class="s s-p"></div>
              <div class="s s-btn">Me contacter</div>
              <div class="s s-c1"></div><div class="s s-c2"></div><div class="s s-c3"></div>
            </div>
            <div class="d-layer d-layer--js" data-l="js" style="--z:2">
              <span class="d-tagname">JS</span>
              <div class="j j-btn"></div>
              <svg class="j-cursor" viewBox="0 0 24 24"><path d="M5 3l14 7-6 2-2 6z"/></svg>
              <span class="j-pop">clic !</span>
            </div>
          </div>
        </div>
        <div class="d-controls">
          <button type="button" class="d-btn" data-act="toggle">Assembler</button>
          <span class="d-hint">Glissez pour faire tourner</span>
        </div>`;
      const wrap = $(".d-stackwrap", stage), toggle = $("[data-act=toggle]", stage);
      let exploded = false, rz = -38, rx = 58, drag = null;
      const apply = () => {
        wrap.classList.toggle("is-exploded", exploded);
        wrap.style.setProperty("--rx", exploded ? rx + "deg" : "0deg");
        wrap.style.setProperty("--rz", exploded ? rz + "deg" : "0deg");
        toggle.textContent = exploded ? "Assembler" : "Éclater la page";
      };
      toggle.addEventListener("click", () => { exploded = !exploded; if (!exploded) focus("all"); apply(); });
      wrap.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; wrap.setPointerCapture(e.pointerId); wrap.classList.add("is-drag"); });
      wrap.addEventListener("pointermove", (e) => {
        if (!drag || !exploded) return;
        rz += (e.clientX - drag.x) * 0.4; rx = Math.max(10, Math.min(75, rx - (e.clientY - drag.y) * 0.3));
        drag = { x: e.clientX, y: e.clientY }; apply();
      });
      const end = () => { drag = null; wrap.classList.remove("is-drag"); };
      wrap.addEventListener("pointerup", end); wrap.addEventListener("pointercancel", end);
      const timer = setTimeout(() => { exploded = true; apply(); }, reduceMotion ? 0 : 500);
      apply();
      function focus(k) {
        $$(".d-layer", stage).forEach((l) => l.classList.toggle("is-dim", k !== "all" && l.dataset.l !== k));
        if (k !== "all" && !exploded) { exploded = true; apply(); }
      }
      return { focus, destroy() { clearTimeout(timer); } };
    },

    /* ---------- 2. Le relief ---------- */
    relief(stage, api) {
      stage.innerHTML = `
        <div class="d-tiltscene">
          <div class="d-tiltcard">
            <span class="d-tc-glare"></span>
            <span class="d-tc-avatar"></span>
            <strong class="d-tc-title">Carte 3D</strong>
            <span class="d-tc-sub">Passez la souris</span>
            <span class="d-tc-btn">Voir plus</span>
          </div>
        </div>
        <div class="d-controls d-controls--grid">
          <label class="d-range"><span>Perspective <b data-out="persp"></b></span><input type="range" min="250" max="1600" step="10" value="700" data-in="persp" /></label>
          <label class="d-range"><span>Profondeur <b data-out="z"></b></span><input type="range" min="0" max="90" step="1" value="50" data-in="z" /></label>
        </div>`;
      const scene = $(".d-tiltscene", stage), card = $(".d-tiltcard", stage);
      const st = { persp: 700, z: 50, rx: 0, ry: 0, tx: 0, ty: 0, hover: false };
      let raf;
      const render = () => {
        scene.style.perspective = st.persp + "px";
        card.style.setProperty("--z", st.z + "px");
        card.style.transform = `rotateX(${st.rx.toFixed(1)}deg) rotateY(${st.ry.toFixed(1)}deg)`;
        card.style.setProperty("--gx", (50 + st.ry * 2) + "%");
        card.style.setProperty("--gy", (50 - st.rx * 2) + "%");
        api.set("persp", st.persp); api.set("z", st.z);
        api.set("rx", st.rx.toFixed(0)); api.set("ry", st.ry.toFixed(0));
        $("[data-out=persp]", stage).textContent = st.persp + "px";
        $("[data-out=z]", stage).textContent = st.z + "px";
      };
      $$("[data-in]", stage).forEach((inp) => inp.addEventListener("input", () => { st[inp.dataset.in] = +inp.value; render(); }));
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        st.hover = true; st.tx = -y * 24; st.ty = x * 24;
      });
      card.addEventListener("pointerleave", () => { st.hover = false; });
      const loop = (t) => {
        if (!st.hover) { st.tx = Math.sin(t / 900) * 10; st.ty = Math.cos(t / 1300) * 16; }
        st.rx += (st.tx - st.rx) * 0.12; st.ry += (st.ty - st.ry) * 0.12;
        render();
        raf = requestAnimationFrame(loop);
      };
      if (reduceMotion) render(); else raf = requestAnimationFrame(loop);
      return {
        focus(k) { stage.dataset.focus = k; },
        destroy() { cancelAnimationFrame(raf); },
      };
    },

    /* ---------- 3. Le défilement ---------- */
    scroll(stage, api) {
      const blocks = ["Accueil", "À propos", "Compétences", "Projet 1", "Projet 2", "Projet 3", "Atelier", "Contact"];
      stage.innerHTML = `
        <div class="d-phonewrap">
          <div class="d-phone">
            <div class="d-phone__notch"></div>
            <div class="d-phone__screen">
              <div class="d-phone__pad"><p class="d-phone__hint">↓ Faites défiler</p></div>
              ${blocks.map((b, i) => `<div class="d-bloc" style="--h:${[70, 90, 60, 110, 80, 100, 70, 90][i]}px"><span>${b}</span><i></i><i></i></div>`).join("")}
              <div class="d-phone__pad"></div>
            </div>
          </div>
          <div class="d-counter"><strong data-count>0</strong><span>/ ${blocks.length} blocs révélés</span></div>
        </div>
        <div class="d-controls">
          <button type="button" class="d-btn" data-act="auto">Défiler tout seul</button>
          <button type="button" class="d-btn d-btn--ghost" data-act="reset">Rejouer</button>
        </div>`;
      const screen = $(".d-phone__screen", stage);
      const items = $$(".d-bloc", stage);
      const counter = $("[data-count]", stage);
      let obs;
      const count = () => (counter.textContent = items.filter((i) => i.classList.contains("visible")).length);
      const start = () => {
        if (obs) obs.disconnect();
        obs = new IntersectionObserver((entries) => entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("visible"); obs.unobserve(e.target); count(); }
        }), { root: screen, threshold: 0.3 });
        items.forEach((b) => obs.observe(b));
      };
      start();
      $("[data-act=auto]", stage).addEventListener("click", () => screen.scrollTo({ top: screen.scrollHeight, behavior: reduceMotion ? "auto" : "smooth" }));
      $("[data-act=reset]", stage).addEventListener("click", () => {
        items.forEach((b) => b.classList.remove("visible"));
        screen.scrollTo({ top: 0 }); count();
        setTimeout(start, 50);
      });
      return {
        focus(k) {
          stage.dataset.focus = k;
          if (k === "hidden" || k === "shown") items.forEach((b) => b.classList.toggle("visible", k === "shown")), count();
          if (k === "observer" || k === "all") { items.forEach((b) => b.classList.remove("visible")); screen.scrollTo({ top: 0 }); count(); setTimeout(start, 50); }
        },
        destroy() { if (obs) obs.disconnect(); },
      };
    },

    /* ---------- 4. Dessiner en 3D ---------- */
    maths3d(stage, api) {
      stage.innerHTML = `
        <div class="d-canvaswrap"><canvas class="d-canvas"></canvas><span class="d-canvas__tip">Glissez pour tourner</span></div>
        <div class="d-controls d-controls--grid">
          <div class="d-seg" role="group" aria-label="Forme">
            <button type="button" data-shape="cube" class="is-on">Cube</button>
            <button type="button" data-shape="octa">Diamant</button>
            <button type="button" data-shape="ico">Icosaèdre</button>
          </div>
          <label class="d-range"><span>Distance <b data-out="dist"></b></span><input type="range" min="2.4" max="9" step="0.1" value="4" data-in="dist" /></label>
        </div>`;
      const cv = $(".d-canvas", stage), ctx = cv.getContext("2d");
      const phi = (1 + Math.sqrt(5)) / 2;
      const SHAPES = {
        cube: [[-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]],
        octa: [[1.5, 0, 0], [-1.5, 0, 0], [0, 1.5, 0], [0, -1.5, 0], [0, 0, 1.5], [0, 0, -1.5]],
        ico: [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]].map((p) => p.map((v) => v * 0.85)),
      };
      const edgesOf = (pts) => {
        let min = Infinity; const d = [];
        pts.forEach((a, i) => pts.forEach((b, j) => { if (j > i) { const dd = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); d.push([i, j, dd]); min = Math.min(min, dd); } }));
        return d.filter((e) => e[2] < min * 1.05).map((e) => [e[0], e[1]]);
      };
      let pts = SHAPES.cube, edges = edgesOf(pts);
      let ay = 0.6, ax = -0.4, dist = 4, drag = null, raf, focus = "", fps = 60, lastT = performance.now(), frames = 0, fpsT = lastT, w = 0, h = 0;
      const size = () => {
        const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
        w = r.width; h = r.height; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      const ro = new ResizeObserver(size); ro.observe(cv);
      const project = ([x, y, z]) => {
        const x1 = x * Math.cos(ay) - z * Math.sin(ay), z1 = x * Math.sin(ay) + z * Math.cos(ay);
        const y2 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
        const f = (Math.min(w, h) * 0.95) / (z2 + dist);
        return [x1 * f + w / 2, y2 * f + h / 2, z2];
      };
      const draw = () => {
        ctx.clearRect(0, 0, w, h);
        // axes (étape rotation)
        if (focus === "rotation") {
          ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(103,232,249,.6)"; ctx.lineWidth = 1.5;
          const a = project([0, -2.6, 0]), b = project([0, 2.6, 0]);
          ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
          ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(w / 2, b[1] + 10, 34, 9, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
          ctx.fillStyle = "#67e8f9"; ctx.font = "12px JetBrains Mono, monospace"; ctx.fillText("axe Y", b[0] + 8, b[1] + 4);
          ctx.restore();
        }
        const P = pts.map(project);
        const zs = P.map((p) => p[2]), zmin = Math.min(...zs), zmax = Math.max(...zs);
        edges.map(([a, b]) => [a, b, (P[a][2] + P[b][2]) / 2]).sort((m, n) => n[2] - m[2]).forEach(([a, b, z]) => {
          const t = 1 - (z - zmin) / (zmax - zmin || 1);
          ctx.strokeStyle = focus === "perspective"
            ? `hsla(${200 + t * 100}, 90%, ${45 + t * 25}%, ${0.35 + t * 0.65})`
            : `rgba(196,181,253,${0.25 + t * 0.75})`;
          ctx.lineWidth = 1 + t * 1.8;
          ctx.beginPath(); ctx.moveTo(P[a][0], P[a][1]); ctx.lineTo(P[b][0], P[b][1]); ctx.stroke();
        });
        P.forEach((p, i) => {
          const t = 1 - (p[2] - zmin) / (zmax - zmin || 1);
          const r = focus === "points" ? 4 + t * 4 : 2 + t * 2.5;
          ctx.fillStyle = focus === "points" ? "#f0abfc" : "rgba(232,121,249,.9)";
          ctx.shadowColor = "#e879f9"; ctx.shadowBlur = 12;
          ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); ctx.fill();
          ctx.shadowBlur = 0;
          if (focus === "points" && i < 4) {
            ctx.fillStyle = "rgba(241,238,250,.85)"; ctx.font = "11px JetBrains Mono, monospace";
            ctx.fillText(`(${pts[i].map((v) => +v.toFixed(1)).join(", ")})`, p[0] + 9, p[1] - 8);
          }
        });
        if (focus === "boucle") {
          ctx.fillStyle = "rgba(134,239,172,.95)"; ctx.font = "600 13px JetBrains Mono, monospace";
          ctx.fillText(`${fps} images/s`, 14, 22);
        }
      };
      const loop = (t) => {
        frames++;
        if (t - fpsT > 500) { fps = Math.round((frames * 1000) / (t - fpsT)); frames = 0; fpsT = t; api.set("fps", fps); }
        if (!drag) ay += 0.008;
        draw();
        raf = requestAnimationFrame(loop);
      };
      cv.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY }; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener("pointermove", (e) => {
        if (!drag) return;
        ay += (e.clientX - drag.x) * 0.01; ax = Math.max(-1.3, Math.min(1.3, ax + (e.clientY - drag.y) * 0.01));
        drag = { x: e.clientX, y: e.clientY };
        if (reduceMotion) draw();
      });
      const end = () => (drag = null);
      cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
      $$("[data-shape]", stage).forEach((b) => b.addEventListener("click", () => {
        $$("[data-shape]", stage).forEach((x) => x.classList.toggle("is-on", x === b));
        pts = SHAPES[b.dataset.shape]; edges = edgesOf(pts); if (reduceMotion) draw();
      }));
      const inp = $("[data-in=dist]", stage), out = $("[data-out=dist]", stage);
      const setDist = () => { dist = +inp.value; out.textContent = dist.toFixed(1); api.set("dist", dist.toFixed(1)); if (reduceMotion) draw(); };
      inp.addEventListener("input", setDist);
      setDist(); api.set("fps", 60);
      size();
      if (reduceMotion) draw(); else raf = requestAnimationFrame(loop);
      return { focus(k) { focus = k; if (reduceMotion) draw(); }, destroy() { cancelAnimationFrame(raf); ro.disconnect(); } };
    },

    /* ---------- 5. FiveM ---------- */
    fivem(stage, api) {
      const items = ["Garage", "Vêtements", "Téléphone"];
      stage.innerHTML = `
        <div class="d-game">
          <div class="d-game__sky"></div>
          <div class="d-game__city"></div>
          <div class="d-game__hud"><span>❤ 100</span><span>$ 2 450</span></div>
          <button type="button" class="d-key" data-act="f5"><kbd>F5</kbd><span>Ouvrir le menu</span></button>
          <div class="d-nui" aria-hidden="true">
            <p class="d-nui__title">Menu<span>NUI · page web</span></p>
            ${items.map((it) => `<button type="button" class="d-nui__item" data-item="${it}">${it}<i>›</i></button>`).join("")}
            <button type="button" class="d-nui__item d-nui__item--close" data-item="">Fermer</button>
          </div>
        </div>
        <ol class="d-log" aria-live="polite"><li class="d-log__empty">Les messages entre le jeu et l'interface s'afficheront ici.</li></ol>`;
      const game = $(".d-game", stage), log = $(".d-log", stage);
      const timers = [];
      const later = (ms, fn) => timers.push(setTimeout(fn, reduceMotion ? 0 : ms));
      const write = (who, text) => {
        const e = $(".d-log__empty", log); if (e) e.remove();
        const li = document.createElement("li");
        li.className = "d-log__" + who.toLowerCase();
        li.innerHTML = `<b>${who}</b>${esc(text)}`;
        log.appendChild(li);
        while (log.children.length > 5) log.firstElementChild.remove();
      };
      const open = () => {
        if (game.classList.contains("is-open")) return;
        api.step(0);
        write("Lua", "touche F5 → SendNUIMessage({ action = \"ouvrir\" })");
        later(700, () => { api.step(1); write("JS", "message reçu : ouvrir → affiche le menu"); game.classList.add("is-open"); });
      };
      const pick = (item) => {
        if (!item) { game.classList.remove("is-open"); write("JS", "menu fermé"); return; }
        api.step(2);
        write("JS", `fetch(".../choisir", { item: "${item}" })`);
        later(700, () => { api.step(3); write("Lua", `print("Choix : ${item}") → cb("ok")`); game.classList.remove("is-open"); });
      };
      $("[data-act=f5]", stage).addEventListener("click", open);
      $$("[data-item]", stage).forEach((b) => b.addEventListener("click", () => pick(b.dataset.item)));
      return {
        focus(k) {
          stage.dataset.focus = k;
          if (k === "ouvrir" || k === "choix") game.classList.add("is-open");
          if (k === "touche") game.classList.remove("is-open");
        },
        destroy() { timers.forEach(clearTimeout); },
      };
    },
  };

  /* ======================================================================
     Interface de l'atelier
     ====================================================================== */
  function init() {
    const root = $("#lab");
    if (!root) return;

    root.innerHTML = `
      <div class="lab__tabs" role="tablist" aria-label="Sujets de l'atelier">
        ${TOPICS.map((t, i) => `
          <button class="lab__tab" type="button" role="tab" id="lab-tab-${t.key}" aria-controls="lab-panel" aria-selected="false" data-i="${i}">
            <span class="lab__tab-ico"><svg viewBox="0 0 24 24" aria-hidden="true">${t.icon}</svg></span>
            <span class="lab__tab-txt"><strong>${esc(t.title)}</strong><small>${esc(t.short)}</small></span>
          </button>`).join("")}
      </div>
      <div class="lab__panel" id="lab-panel" role="tabpanel">
        <div class="lab__demo">
          <div class="lab__demo-head"><span class="lab__live"><span class="pulse-dot" aria-hidden="true"></span>Démo en direct</span><p class="lab__intro" id="lab-intro"></p></div>
          <div class="lab__stage" id="lab-stage"></div>
        </div>
        <div class="lab__right">
          <div class="lab__editor">
            <div class="lab__bar">
              <span class="dot dot--r"></span><span class="dot dot--y"></span><span class="dot dot--g"></span>
              <span class="lab__file" id="lab-file"></span>
              <button type="button" class="lab__copy" id="lab-copy">Copier</button>
            </div>
            <div class="lab__code" id="lab-code" tabindex="0" aria-label="Code d'exemple"></div>
          </div>
          <div class="lab__explain" aria-live="polite">
            <div class="lab__steps" id="lab-steps" role="group" aria-label="Étapes"></div>
            <h3 class="lab__step-title" id="lab-step-title"></h3>
            <p class="lab__step-text" id="lab-step-text"></p>
            <div class="lab__nav">
              <button type="button" class="lab__navbtn" id="lab-prev" aria-label="Étape précédente">‹</button>
              <span id="lab-step-count"></span>
              <button type="button" class="lab__navbtn" id="lab-next" aria-label="Étape suivante">›</button>
            </div>
          </div>
        </div>
      </div>`;

    const panel = $("#lab-panel"), stage = $("#lab-stage"), codeBox = $("#lab-code");
    const vars = {};
    let topic = null, demo = null, stepIdx = 0, switching = false;

    const api = {
      set(name, value) {
        if (vars[name] === String(value)) return;
        vars[name] = String(value);
        $$(`.lv[data-var="${name}"]`, codeBox).forEach((el) => {
          el.textContent = value;
          el.classList.remove("is-pulse"); void el.offsetWidth; el.classList.add("is-pulse");
        });
      },
      step(i) { selectStep(i, false); },
    };

    function selectStep(i, fromUser) {
      const steps = topic.steps;
      stepIdx = (i + steps.length) % steps.length;
      const s = steps[stepIdx];
      const [a, b] = s.lines;
      $$(".lab__ln", codeBox).forEach((ln, k) => {
        const n = k + 1, inRange = n >= a && n <= b;
        ln.classList.toggle("is-hl", inRange);
        ln.classList.toggle("is-dim", !inRange);
      });
      $$(".lab__hs", codeBox).forEach((h) => h.classList.toggle("is-on", +h.dataset.step === stepIdx));
      $$(".lab__stepbtn").forEach((h, k) => { h.classList.toggle("is-on", k === stepIdx); h.setAttribute("aria-pressed", String(k === stepIdx)); });
      $("#lab-step-title").textContent = s.title;
      $("#lab-step-text").textContent = s.text;
      $("#lab-step-count").textContent = `Étape ${stepIdx + 1} / ${steps.length}`;
      // fait défiler le code jusqu'aux lignes concernées (sans bouger la page)
      const first = $$(".lab__ln", codeBox)[a - 1];
      if (first) codeBox.scrollTo({ top: Math.max(0, first.offsetTop - 40), behavior: reduceMotion ? "auto" : "smooth" });
      if (fromUser && demo && demo.focus) demo.focus(s.focus);
    }

    function show(i, first) {
      if (switching || (topic && topic === TOPICS[i])) return;
      const t = TOPICS[i];
      const run = () => {
        if (demo && demo.destroy) demo.destroy();
        topic = t;
        $$(".lab__tab").forEach((b, k) => { b.classList.toggle("is-active", k === i); b.setAttribute("aria-selected", String(k === i)); });
        // sur mobile, garde l'onglet actif visible dans la rangée (sans bouger la page)
        const row = $(".lab__tabs"), tab = $$(".lab__tab")[i];
        if (row.scrollWidth > row.clientWidth) row.scrollTo({ left: tab.offsetLeft - 8, behavior: reduceMotion ? "auto" : "smooth" });
        $("#lab-intro").textContent = t.intro;
        $("#lab-file").textContent = t.file;

        // code : une ligne par div, + pastilles d'étapes
        const lines = highlightCode(t.code, t.lang);
        const hsAt = {};
        t.steps.forEach((s, k) => { (hsAt[s.lines[0]] = hsAt[s.lines[0]] || []).push(k); });
        codeBox.innerHTML = `<pre>${lines.map((l, k) => `<div class="lab__ln" style="--d:${Math.min(k, 30) * 18}ms"><span class="lab__no">${k + 1}</span><code>${l || " "}</code>${(hsAt[k + 1] || []).map((s, n) => `<button type="button" class="lab__hs" style="--n:${n}" data-step="${s}" aria-label="Explication ${s + 1}">${s + 1}</button>`).join("")}</div>`).join("")}</pre>`;
        $$(".lab__hs", codeBox).forEach((h) => h.addEventListener("click", () => selectStep(+h.dataset.step, true)));
        $("#lab-steps").innerHTML = t.steps.map((s, k) => `<button type="button" class="lab__stepbtn" aria-pressed="false" data-k="${k}"><span>${k + 1}</span>${esc(s.title)}</button>`).join("");
        $$(".lab__stepbtn").forEach((b) => b.addEventListener("click", () => selectStep(+b.dataset.k, true)));
        Object.keys(vars).forEach((k) => delete vars[k]);

        stage.dataset.topic = t.key;
        stage.removeAttribute("data-focus");
        demo = DEMOS[t.key](stage, api);
        codeBox.scrollTop = 0;
        selectStep(0, false);
      };

      if (first || reduceMotion) { run(); return; }
      switching = true;
      panel.classList.add("is-out");
      setTimeout(() => {
        run();
        panel.classList.remove("is-out");
        panel.classList.add("is-in");
        setTimeout(() => { panel.classList.remove("is-in"); switching = false; }, 650);
      }, 380);
    }

    $$(".lab__tab").forEach((b) => b.addEventListener("click", () => show(+b.dataset.i)));
    // flèches gauche/droite entre les onglets
    $(".lab__tabs").addEventListener("keydown", (e) => {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const i = TOPICS.indexOf(topic) + (e.key === "ArrowRight" ? 1 : -1);
      const n = (i + TOPICS.length) % TOPICS.length;
      show(n); $$(".lab__tab")[n].focus();
    });
    $("#lab-prev").addEventListener("click", () => selectStep(stepIdx - 1, true));
    $("#lab-next").addEventListener("click", () => selectStep(stepIdx + 1, true));
    $("#lab-copy").addEventListener("click", async () => {
      const text = topic.code.replace(/⟦(\w+)⟧/g, (_, k) => vars[k] ?? "");
      const btn = $("#lab-copy");
      try { await navigator.clipboard.writeText(text); btn.textContent = "Copié ✓"; }
      catch { btn.textContent = "Copie impossible"; }
      setTimeout(() => (btn.textContent = "Copier"), 1600);
    });

    show(0, true);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
