/* ==========================================================================
   Scène 3D de l'accueil (Three.js / WebGL)
   - Sphère "liquide" irisée déformée par un bruit 3D (shader)
   - Anneaux orbitaux, formes flottantes et champ d'étoiles en profondeur
   - Parallaxe à la souris, réaction au défilement
   Si WebGL n'est pas disponible, le dégradé CSS (.scene-fallback) reste affiché.
   ========================================================================== */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas = document.getElementById("scene");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

if (canvas && supportsWebGL()) init();

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06050a, 0.035);
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  /* ---------- Bruit simplex 3D (Ashima Arts, licence MIT) ---------- */
  const NOISE = /* glsl */ `
    vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
    vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
    vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
    float snoise(vec3 v){
      const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
      vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
      vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
      vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
      i=mod289(i);
      vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
      float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
      vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
      vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
      vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
      vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
      vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
      vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
      vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
      p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
      vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
      return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
    }`;

  /* ---------- Sphère liquide ---------- */
  const blobUniforms = {
    uTime: { value: 0 },
    uDistort: { value: 0.22 },
    uHover: { value: 0 },
  };
  const blobMat = new THREE.ShaderMaterial({
    uniforms: blobUniforms,
    vertexShader: /* glsl */ `
      uniform float uTime; uniform float uDistort; uniform float uHover;
      varying vec3 vNormal; varying vec3 vView; varying float vNoise; varying vec3 vPos;
      ${NOISE}
      float field(vec3 p){
        float t = uTime * 0.22;
        return snoise(p * 0.75 + vec3(t, t * 0.6, -t)) * (uDistort + uHover * 0.18)
             + snoise(p * 2.0 - vec3(t * 1.4)) * 0.035;
      }
      vec3 displace(vec3 p){ return p + normalize(p) * field(p); }
      void main(){
        vec3 p = displace(position);
        // normale recalculée par différences finies
        vec3 n = normalize(position);
        vec3 tA = normalize(cross(n, abs(n.y) < 0.99 ? vec3(0.0,1.0,0.0) : vec3(1.0,0.0,0.0)));
        vec3 tB = cross(n, tA);
        float e = 0.02;
        vec3 pA = displace(position + tA * e);
        vec3 pB = displace(position + tB * e);
        vec3 nn = normalize(cross(pA - p, pB - p));
        vNoise = field(position);
        vPos = p;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vView = -mv.xyz;
        vNormal = normalize(normalMatrix * nn);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec3 vNormal; varying vec3 vView; varying float vNoise; varying vec3 vPos;
      void main(){
        vec3 n = normalize(vNormal); vec3 v = normalize(vView);
        float ndv = max(dot(n, v), 0.0);
        float fres = pow(1.0 - ndv, 2.2);

        vec3 deep    = vec3(0.10, 0.03, 0.24);
        vec3 violet  = vec3(0.49, 0.30, 0.96);
        vec3 fuchsia = vec3(0.93, 0.42, 0.98);
        vec3 cyan    = vec3(0.40, 0.86, 1.00);

        float t = clamp(vNoise * 1.6 + 0.5, 0.0, 1.0);
        vec3 base = mix(deep, violet, smoothstep(0.1, 0.9, t + vPos.y * 0.15));

        // irisation (effet "bulle de savon")
        float band = fres * 1.4 + vNoise * 1.2 + vPos.y * 0.25 + uTime * 0.05;
        vec3 irid = 0.5 + 0.5 * cos(6.2831 * (band + vec3(0.0, 0.18, 0.36)));
        irid = mix(fuchsia, cyan, irid.g) * (0.55 + 0.45 * irid.r);

        vec3 col = mix(base, irid, fres * 0.95);

        // deux lumières (clé + contre-jour)
        vec3 L1 = normalize(vec3(-0.6, 0.8, 0.7));
        vec3 L2 = normalize(vec3(0.9, -0.4, -0.3));
        float diff = max(dot(n, L1), 0.0);
        float spec = pow(max(dot(reflect(-L1, n), v), 0.0), 48.0);
        float spec2 = pow(max(dot(reflect(-L2, n), v), 0.0), 18.0);
        col += violet * diff * 0.25;
        col += vec3(1.0) * spec * 0.85 + fuchsia * spec2 * 0.35;
        col += fuchsia * pow(fres, 3.0) * 0.6;

        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const blob = new THREE.Mesh(new THREE.IcosahedronGeometry(1.55, 72), blobMat);

  const hero = new THREE.Group();
  hero.add(blob);
  scene.add(hero);

  /* ---------- Halo lumineux derrière la sphère ---------- */
  const haloTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grd.addColorStop(0, "rgba(168,85,247,0.75)");
    grd.addColorStop(0.35, "rgba(139,92,246,0.25)");
    grd.addColorStop(1, "rgba(139,92,246,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.9 }));
  halo.scale.set(9, 9, 1);
  halo.position.z = -1.5;
  hero.add(halo);

  /* ---------- Anneaux orbitaux ---------- */
  const rings = [];
  const ringDefs = [
    { r: 2.35, tube: 0.008, color: 0xc4b5fd, rot: [1.25, 0.2, 0], speed: 0.25, opacity: 0.55 },
    { r: 2.75, tube: 0.006, color: 0xe879f9, rot: [1.0, -0.6, 0.3], speed: -0.18, opacity: 0.4 },
    { r: 3.2, tube: 0.005, color: 0x67e8f9, rot: [1.6, 0.5, -0.4], speed: 0.12, opacity: 0.28 },
  ];
  ringDefs.forEach((d) => {
    const g = new THREE.Group();
    g.rotation.set(...d.rot);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(d.r, d.tube, 8, 220),
      new THREE.MeshBasicMaterial({ color: d.color, transparent: true, opacity: d.opacity, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    const moon = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshBasicMaterial({ color: d.color }));
    moon.position.x = d.r;
    const moonGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: d.color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    moonGlow.scale.set(0.7, 0.7, 1);
    moon.add(moonGlow);
    const spinner = new THREE.Group();
    spinner.add(moon);
    g.add(ring, spinner);
    hero.add(g);
    rings.push({ g, spinner, speed: d.speed });
  });

  /* ---------- Formes flottantes ---------- */
  const lights = new THREE.Group();
  const key = new THREE.PointLight(0xa78bfa, 40, 30); key.position.set(-4, 4, 5);
  const rim = new THREE.PointLight(0xe879f9, 30, 30); rim.position.set(5, -3, 3);
  const fill = new THREE.PointLight(0x67e8f9, 14, 30); fill.position.set(0, 0, 6);
  lights.add(key, rim, fill, new THREE.AmbientLight(0x2a1f4a, 1.2));
  scene.add(lights);

  const shapes = [];
  const geos = [
    new THREE.OctahedronGeometry(0.32),
    new THREE.TetrahedronGeometry(0.34),
    new THREE.TorusGeometry(0.22, 0.08, 16, 40),
    new THREE.IcosahedronGeometry(0.28, 0),
    new THREE.BoxGeometry(0.38, 0.38, 0.38),
  ];
  const solidMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, metalness: 0.65, roughness: 0.22, emissive: 0x2e1065, emissiveIntensity: 0.6, flatShading: true });
  const wireMat = new THREE.MeshBasicMaterial({ color: 0xc4b5fd, wireframe: true, transparent: true, opacity: 0.45 });
  const spots = [
    [-2.9, 2.7, -2], [3.1, 2.2, -0.5], [-2.0, -2.7, 0.2], [3.4, -1.8, -1.2],
    [-6.5, 2.8, -6], [4.7, 0.4, -2.8], [0.4, 3.1, -2], [1.2, -3.0, -1.6],
  ];
  spots.forEach((p, i) => {
    const m = new THREE.Mesh(geos[i % geos.length], i % 3 === 2 ? wireMat : solidMat);
    m.position.set(...p);
    m.rotation.set(Math.random() * 6, Math.random() * 6, 0);
    const s = 0.7 + Math.random() * 0.6;
    m.scale.setScalar(s);
    m.userData = { base: new THREE.Vector3(...p), phase: Math.random() * 6.28, rs: 0.2 + Math.random() * 0.4 };
    hero.add(m);
    shapes.push(m);
  });

  /* ---------- Champ d'étoiles (tout le site) ---------- */
  const dotTex = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const g = c.getContext("2d");
    const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(255,255,255,1)");
    grd.addColorStop(0.3, "rgba(255,255,255,0.5)");
    grd.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const STAR_COUNT = window.innerWidth < 700 ? 900 : 2200;
  const pos = new Float32Array(STAR_COUNT * 3);
  const col = new Float32Array(STAR_COUNT * 3);
  const palette = [new THREE.Color(0xc4b5fd), new THREE.Color(0xe879f9), new THREE.Color(0x67e8f9), new THREE.Color(0xffffff)];
  for (let i = 0; i < STAR_COUNT; i++) {
    const r = 6 + Math.random() * 22;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = (Math.random() - 0.5) * 40;
    pos[i * 3 + 2] = r * Math.cos(ph) - 6;
    const c = palette[Math.random() < 0.6 ? 0 : (Math.random() * 4) | 0];
    col.set([c.r, c.g, c.b], i * 3);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  starGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({
    size: 0.09, map: dotTex, vertexColors: true, transparent: true, opacity: 0.85,
    blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
  }));
  scene.add(stars);

  /* ---------- Grille "sol" en perspective ---------- */
  const grid = new THREE.GridHelper(60, 60, 0x8b5cf6, 0x3b2a6b);
  grid.material.transparent = true;
  grid.material.opacity = 0.16;
  grid.position.y = -4.2;
  scene.add(grid);

  /* ---------- Mise en page (desktop / mobile) ---------- */
  let layout = { x: 2.6, y: 0.1, s: 1 };
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (w < 600) layout = { x: 1.35, y: 2.6, s: 0.5 };
    else if (w < 900) layout = { x: 2.2, y: 2.2, s: 0.6 };
    else if (w < 1200) layout = { x: 2.2, y: 0.35, s: 0.8 };
    else layout = { x: 2.75, y: 0.35, s: 0.9 };
  }
  resize();
  window.addEventListener("resize", resize);

  /* ---------- Interaction ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener("pointermove", (e) => {
    mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  let scroll = 0;
  const onScroll = () => { scroll = window.scrollY / window.innerHeight; };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Boucle de rendu ---------- */
  const clock = new THREE.Clock();
  let running = true, hover = 0;
  const lerp = (a, b, t) => a + (b - a) * t;
  let smoothScroll = scroll;

  function frame() {
    const t = clock.getElapsedTime();
    mouse.x = lerp(mouse.x, mouse.tx, 0.05);
    mouse.y = lerp(mouse.y, mouse.ty, 0.05);
    smoothScroll = lerp(smoothScroll, scroll, 0.08);
    const p = Math.min(smoothScroll, 3);
    const heroP = Math.min(p, 1);

    // proximité souris ↔ sphère (pour "agiter" le liquide)
    const near = 1 - Math.min(1, Math.hypot(mouse.tx - 0.45, mouse.ty) / 0.8);
    hover = lerp(hover, Math.max(0, near), 0.05);

    blobUniforms.uTime.value = t;
    blobUniforms.uHover.value = hover;

    // la sphère s'éloigne et se réduit en descendant la page
    hero.position.x = layout.x + heroP * 1.2;
    hero.position.y = layout.y + heroP * 2.6 - (p > 1 ? (p - 1) * 0.6 : 0);
    hero.position.z = -heroP * 3.5;
    // au-delà de l'accueil, la sphère disparaît pour laisser le contenu lisible
    const out = Math.min(1, Math.max(0, (p - 0.75) / 0.6));
    const outE = out * out * (3 - 2 * out);
    hero.scale.setScalar(Math.max(0.0001, layout.s * (1 - heroP * 0.25) * (1 - outE)));
    hero.visible = outE < 0.999;

    blob.rotation.y = t * 0.12 + mouse.x * 0.5;
    blob.rotation.x = mouse.y * 0.35 + p * 0.6;

    rings.forEach((r, i) => {
      r.spinner.rotation.z = t * r.speed * 2.2;
      r.g.rotation.z += r.speed * 0.004;
      r.g.rotation.x = ringDefs[i].rot[0] + mouse.y * 0.15;
    });

    shapes.forEach((m) => {
      const d = m.userData;
      m.position.y = d.base.y + Math.sin(t * 0.8 + d.phase) * 0.25;
      m.position.x = d.base.x + Math.cos(t * 0.5 + d.phase) * 0.12;
      m.rotation.x += 0.004 * d.rs * 2;
      m.rotation.y += 0.006 * d.rs * 2;
    });

    stars.rotation.y = t * 0.012 + mouse.x * 0.05;
    stars.position.y = p * 3.2; // les étoiles défilent avec la page (parallaxe)
    grid.position.z = (t * 0.6) % 1;
    grid.material.opacity = 0.16 * (1 - heroP);

    camera.position.x = lerp(camera.position.x, mouse.x * 0.6, 0.06);
    camera.position.y = lerp(camera.position.y, -mouse.y * 0.4, 0.06);
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    if (running && !reduceMotion) requestAnimationFrame(frame);
  }

  canvas.classList.add("is-ready");
  frame();

  document.addEventListener("visibilitychange", () => {
    if (reduceMotion) return;
    if (document.hidden) { running = false; }
    else if (!running) { running = true; requestAnimationFrame(frame); }
  });

}
