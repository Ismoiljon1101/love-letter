(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ============================================================
     Config & letter rendering (edit config.js to personalize)
     ============================================================ */
  const DEFAULT_CFG = {
    title: "For You",
    eyebrow: "Sealed with care",
    dateLine: "For you, always",
    hint: "Press the seal to open",
    peek: [],
    recipient: "My Dearest,",
    sender: "Your Name",
    paragraphs: [],
    closing: "Yours, in every quiet and loud way,",
    ps: ""
  };
  const CFG = Object.assign({}, DEFAULT_CFG, window.LETTER_CONFIG || {});

  function setText(id, text) {
    const node = document.getElementById(id);
    if (node && typeof text === "string") node.textContent = text;
  }

  function buildSignature(name) {
    const NS = "http://www.w3.org/2000/svg";
    const wrap = document.createElement("div");
    wrap.className = "signature-wrap";
    wrap.id = "signatureWrap";

    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "signature-svg");
    svg.setAttribute("viewBox", "0 0 640 180");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", name);

    const defs = document.createElementNS(NS, "defs");
    const mask = document.createElementNS(NS, "mask");
    mask.setAttribute("id", "sigMask");
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    mask.setAttribute("x", "-60");
    mask.setAttribute("y", "-80");
    mask.setAttribute("width", "840");
    mask.setAttribute("height", "360");

    const path = document.createElementNS(NS, "path");
    path.setAttribute("class", "sig-mask-path");
    path.setAttribute("d", "M -40 100 C 80 62, 170 122, 280 96 S 440 66, 540 100 S 680 108, 760 84");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "#fff");
    path.setAttribute("stroke-width", "210");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("pathLength", "100");

    mask.appendChild(path);
    defs.appendChild(mask);
    svg.appendChild(defs);

    const text = document.createElementNS(NS, "text");
    text.setAttribute("class", "sig-text");
    text.setAttribute("x", "10");
    text.setAttribute("y", "124");
    text.setAttribute("mask", "url(#sigMask)");
    text.textContent = name;

    svg.appendChild(text);
    wrap.appendChild(svg);
    return wrap;
  }

  function renderLetter() {
    setText("title", CFG.title);
    setText("eyebrow", CFG.eyebrow);
    setText("dateLine", CFG.dateLine);
    setText("hintMain", CFG.hint);
    setText("paperDate", CFG.dateLine);
    setText("peekScript", CFG.recipient);
    if (CFG.title) document.title = CFG.title;

    const peekLines = Array.from(document.querySelectorAll(".peek-line"));
    if (CFG.peek && CFG.peek.length) {
      peekLines.forEach((node, i) => {
        node.textContent = CFG.peek[i] || "";
        node.style.display = CFG.peek[i] ? "" : "none";
      });
    }

    const body = document.getElementById("letterBody");
    body.innerHTML = "";

    const sal = document.createElement("p");
    sal.className = "salutation";
    sal.textContent = CFG.recipient;
    body.appendChild(sal);

    (CFG.paragraphs || []).forEach((text) => {
      const p = document.createElement("p");
      p.textContent = text;
      body.appendChild(p);
    });

    const closing = document.createElement("p");
    closing.className = "closing";
    closing.textContent = CFG.closing;
    body.appendChild(closing);

    body.appendChild(buildSignature(CFG.sender));

    if (CFG.ps) {
      const ps = document.createElement("p");
      ps.className = "ps";
      const tag = document.createElement("span");
      tag.textContent = "P.S.";
      ps.appendChild(tag);
      ps.appendChild(document.createTextNode(CFG.ps));
      body.appendChild(ps);
    }
  }

  renderLetter();

  /* ============================================================
     Ambient canvas: dust, petals, hearts, bursts, wax, rings
     ============================================================ */
  const canvas = document.getElementById("ambient");
  const ctx2d = canvas.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  let particles = [], bursts = [], sparkles = [], shards = [], rings = [];
  let lastTrail = 0;

  function makeSprite(size, draw) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const x = c.getContext("2d");
    draw(x, size);
    return c;
  }

  function heartPath(x, r) {
    x.beginPath();
    x.moveTo(0, r * 0.92);
    x.bezierCurveTo(-r * 1.32, r * 0.12, -r * 1.1, -r * 0.92, -r * 0.45, -r * 0.92);
    x.bezierCurveTo(-r * 0.16, -r * 0.92, 0, -r * 0.66, 0, -r * 0.44);
    x.bezierCurveTo(0, -r * 0.66, r * 0.16, -r * 0.92, r * 0.45, -r * 0.92);
    x.bezierCurveTo(r * 1.1, -r * 0.92, r * 1.32, r * 0.12, 0, r * 0.92);
    x.closePath();
  }

  const SPR = {
    gold: makeSprite(64, (x, s) => {
      const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,246,218,1)");
      g.addColorStop(.22, "rgba(246,208,144,.78)");
      g.addColorStop(.55, "rgba(232,172,102,.2)");
      g.addColorStop(1, "rgba(232,172,102,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, s, s);
    }),
    rose: makeSprite(64, (x, s) => {
      const g = x.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,214,222,1)");
      g.addColorStop(.22, "rgba(228,120,142,.72)");
      g.addColorStop(.58, "rgba(190,70,102,.18)");
      g.addColorStop(1, "rgba(190,70,102,0)");
      x.fillStyle = g;
      x.fillRect(0, 0, s, s);
    }),
    heart: makeSprite(96, (x, s) => {
      x.translate(s / 2, s / 2);
      const g = x.createLinearGradient(0, -s * .4, 0, s * .4);
      g.addColorStop(0, "#ffc0cd");
      g.addColorStop(.45, "#e8617f");
      g.addColorStop(1, "#b02a4c");
      x.shadowColor = "rgba(255,120,150,.85)";
      x.shadowBlur = 14;
      x.fillStyle = g;
      heartPath(x, s * 0.3);
      x.fill();
      x.shadowBlur = 0;
      x.globalAlpha = .55;
      x.fillStyle = "rgba(255,240,235,.9)";
      x.beginPath();
      x.ellipse(-s * .1, -s * .13, s * .05, s * .028, -.6, 0, Math.PI * 2);
      x.fill();
    }),
    petal: makeSprite(96, (x, s) => {
      x.translate(s / 2, s / 2);
      const g = x.createLinearGradient(-s * .26, -s * .36, s * .22, s * .38);
      g.addColorStop(0, "#ffd3dd");
      g.addColorStop(.42, "#f27d9b");
      g.addColorStop(1, "#bf3560");
      x.shadowColor = "rgba(255,140,170,.6)";
      x.shadowBlur = 10;
      x.fillStyle = g;
      x.beginPath();
      x.moveTo(0, -s * .36);
      x.bezierCurveTo(s * .34, -s * .24, s * .34, s * .14, 0, s * .38);
      x.bezierCurveTo(-s * .34, s * .14, -s * .34, -s * .24, 0, -s * .36);
      x.closePath();
      x.fill();
      x.shadowBlur = 0;
      x.globalAlpha = .45;
      x.strokeStyle = "rgba(255,240,240,.85)";
      x.lineWidth = 1.2;
      x.beginPath();
      x.moveTo(0, -s * .27);
      x.quadraticCurveTo(s * .07, 0, 0, s * .31);
      x.stroke();
    })
  };

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx2d.setTransform(DPR, 0, 0, DPR, 0, 0);
  }

  function spawnAmbient(anywhere) {
    const roll = Math.random();
    if (roll < 0.11) {
      return {
        kind: "heart",
        x: Math.random() * W,
        y: anywhere ? Math.random() * H : H + 30,
        size: 10 + Math.random() * 15,
        vy: -(5 + Math.random() * 11),
        drift: (Math.random() - .5) * 8,
        phase: Math.random() * Math.PI * 2,
        sway: .25 + Math.random() * .7,
        alpha: .2 + Math.random() * .22,
        sprite: "heart",
        twinkle: .6 + Math.random() * 1.2
      };
    }
    if (roll < 0.19) {
      return {
        kind: "petal",
        x: Math.random() * W,
        y: anywhere ? Math.random() * H - 20 : -30,
        size: 9 + Math.random() * 12,
        vy: 12 + Math.random() * 18,
        drift: (Math.random() - .5) * 16,
        phase: Math.random() * Math.PI * 2,
        sway: .8 + Math.random() * 1.2,
        rot: (Math.random() - .5) * 1.2,
        vr: (Math.random() - .5) * .7,
        alpha: .24 + Math.random() * .32,
        sprite: "petal",
        twinkle: 1
      };
    }
    return {
      kind: "dust",
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 30,
      size: 3 + Math.random() * 8,
      vy: -(6 + Math.random() * 16),
      drift: (Math.random() - .5) * 8,
      phase: Math.random() * Math.PI * 2,
      sway: .25 + Math.random() * .8,
      alpha: .22 + Math.random() * .5,
      sprite: Math.random() < .26 ? "rose" : "gold",
      twinkle: .6 + Math.random() * 1.6
    };
  }

  function initParticles() {
    const count = reduced ? 20 : (W < 700 ? 38 : 74);
    particles = Array.from({ length: count }, () => spawnAmbient(true));
  }

  function burstHearts(x, y, count, speed, sizeScale) {
    count = count || 16;
    speed = speed || 180;
    sizeScale = sizeScale || 1;
    const n = reduced ? Math.ceil(count / 2.2) : count;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = speed * (0.28 + Math.random() * 0.95);
      const pick = Math.random();
      const sprite = pick < .42 ? "heart" : (pick < .62 ? "petal" : (pick < .86 ? "gold" : "rose"));
      bursts.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 50,
        life: 0,
        max: 1.0 + Math.random() * 1.0,
        size: (10 + Math.random() * 18) * sizeScale,
        rot: Math.random() * 6.28,
        vr: (Math.random() - .5) * 5,
        sprite
      });
    }
  }

  function spawnSparkle(x, y) {
    if (sparkles.length > 140) return;
    sparkles.push({
      x: x + (Math.random() - .5) * 10,
      y: y + (Math.random() - .5) * 10,
      vx: (Math.random() - .5) * 22,
      vy: -8 - Math.random() * 22,
      life: 0,
      max: .5 + Math.random() * .6,
      size: 2 + Math.random() * 4.5,
      sprite: Math.random() < .3 ? "rose" : "gold"
    });
  }

  function spawnWax(x, y, count) {
    const n = reduced ? 6 : (count || 16);
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 200;
      shards.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 90,
        rot: Math.random() * 6.28,
        vr: (Math.random() - .5) * 14,
        size: 3.5 + Math.random() * 6,
        seed: Math.random() * 10,
        life: 0,
        max: .7 + Math.random() * .5
      });
    }
  }

  function spawnRing(x, y, maxR, color) {
    rings.push({
      x, y,
      maxR: maxR || 190,
      color: color || "246,210,155",
      life: 0,
      max: reduced ? .5 : .8
    });
  }

  const pointer = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    gx: window.innerWidth / 2,
    gy: window.innerHeight / 2,
    active: false
  };
  const cursorGlow = document.getElementById("cursorGlow");

  let lastT = performance.now();
  function tick(now) {
    const dt = Math.min((now - lastT) / 1000, 0.05);
    lastT = now;
    const t = now / 1000;
    ctx2d.clearRect(0, 0, W, H);

    // cursor glow
    if (cursorGlow) {
      pointer.gx += (pointer.x - pointer.gx) * Math.min(1, dt * 7);
      pointer.gy += (pointer.y - pointer.gy) * Math.min(1, dt * 7);
      cursorGlow.style.transform = "translate3d(" + (pointer.gx - 170).toFixed(1) + "px," + (pointer.gy - 170).toFixed(1) + "px,0)";
    }

    // ambient dust, petals, hearts
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const tw = 0.72 + 0.28 * Math.sin(t * p.twinkle + p.phase);
      ctx2d.globalAlpha = p.alpha * tw;

      if (p.kind === "petal") {
        p.y += p.vy * dt;
        p.x += (p.drift + Math.sin(t * p.sway + p.phase) * 24) * dt;
        p.rot += p.vr * dt;
        if (p.y > H + 40) { particles[i] = spawnAmbient(false); continue; }
        if (p.x < -40) p.x = W + 30;
        if (p.x > W + 40) p.x = -30;
        const s = p.size * 2.2;
        const flip = 0.42 + 0.58 * Math.abs(Math.sin(t * p.sway * 1.25 + p.phase));
        ctx2d.save();
        ctx2d.translate(p.x, p.y);
        ctx2d.rotate(Math.sin(t * p.sway + p.phase) * .9 + p.rot);
        ctx2d.scale(flip, 1);
        ctx2d.drawImage(SPR.petal, -s / 2, -s / 2, s, s);
        ctx2d.restore();
        continue;
      }

      p.y += p.vy * dt;
      p.x += (p.drift + Math.sin(t * p.sway + p.phase) * 7) * dt;
      if (p.y < -40) { particles[i] = spawnAmbient(false); continue; }
      if (p.x < -40) p.x = W + 30;
      if (p.x > W + 40) p.x = -30;

      if (p.kind === "heart") {
        ctx2d.save();
        ctx2d.translate(p.x, p.y);
        ctx2d.rotate(Math.sin(t * p.sway + p.phase) * .28);
        const s = p.size * 2.1;
        ctx2d.drawImage(SPR.heart, -s / 2, -s / 2, s, s);
        ctx2d.restore();
      } else {
        const s = p.size * 2.3;
        ctx2d.drawImage(SPR[p.sprite], p.x - s / 2, p.y - s / 2, s, s);
      }
    }

    // rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.life += dt;
      if (r.life >= r.max) { rings.splice(i, 1); continue; }
      const k = r.life / r.max;
      const rad = 10 + (r.maxR - 10) * (1 - Math.pow(1 - k, 2.4));
      ctx2d.globalAlpha = (1 - k) * .7;
      ctx2d.strokeStyle = "rgba(" + r.color + ",1)";
      ctx2d.lineWidth = 2.2 * (1 - k) + .5;
      ctx2d.beginPath();
      ctx2d.arc(r.x, r.y, rad, 0, Math.PI * 2);
      ctx2d.stroke();
    }

    // bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.life += dt;
      if (b.life >= b.max) { bursts.splice(i, 1); continue; }
      b.vx *= (1 - 1.5 * dt);
      b.vy = b.vy * (1 - 1.2 * dt) - 24 * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vr * dt;
      const k = b.life / b.max;
      const pop = k < .14 ? (k / .14) : 1;
      const alpha = Math.pow(1 - k, 1.25);
      const s = b.size * 2.2 * (0.65 + 0.35 * pop);
      ctx2d.globalAlpha = alpha;
      if (b.sprite === "heart" || b.sprite === "petal") {
        ctx2d.save();
        ctx2d.translate(b.x, b.y);
        ctx2d.rotate(b.rot);
        if (b.sprite === "petal") ctx2d.scale(0.55 + 0.45 * Math.abs(Math.sin(b.rot * 1.6 + k * 4)), 1);
        ctx2d.drawImage(SPR[b.sprite], -s / 2, -s / 2, s, s);
        ctx2d.restore();
      } else {
        ctx2d.drawImage(SPR[b.sprite], b.x - s / 2, b.y - s / 2, s, s);
      }
    }

    // wax shards
    for (let i = shards.length - 1; i >= 0; i--) {
      const s = shards[i];
      s.life += dt;
      if (s.life >= s.max) { shards.splice(i, 1); continue; }
      s.vy += 540 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vr * dt;
      const k = s.life / s.max;
      ctx2d.save();
      ctx2d.translate(s.x, s.y);
      ctx2d.rotate(s.rot);
      ctx2d.globalAlpha = Math.pow(1 - k, 1.15);
      ctx2d.beginPath();
      for (let j = 0; j < 5; j++) {
        const a = (j / 5) * Math.PI * 2 + s.seed;
        const rr = s.size * (0.62 + 0.5 * Math.abs(Math.sin(j * 2.1 + s.seed * 3)));
        const px = Math.cos(a) * rr;
        const py = Math.sin(a) * rr * 0.82;
        if (j === 0) ctx2d.moveTo(px, py); else ctx2d.lineTo(px, py);
      }
      ctx2d.closePath();
      ctx2d.fillStyle = s.life < s.max * 0.4 ? "#c33351" : "#8c1830";
      ctx2d.fill();
      ctx2d.restore();
    }

    // pointer sparkles
    for (let i = sparkles.length - 1; i >= 0; i--) {
      const sp = sparkles[i];
      sp.life += dt;
      if (sp.life >= sp.max) { sparkles.splice(i, 1); continue; }
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      const k = sp.life / sp.max;
      const s = sp.size * 2.6 * (1 - k * .5);
      ctx2d.globalAlpha = Math.pow(1 - k, 1.6) * .85;
      ctx2d.drawImage(SPR[sp.sprite], sp.x - s / 2, sp.y - s / 2, s, s);
    }

    ctx2d.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", () => { resize(); initParticles(); });
  resize();
  initParticles();
  requestAnimationFrame(tick);

  if (finePointer && !reduced) {
    window.addEventListener("pointermove", (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      if (!pointer.active) {
        pointer.active = true;
        pointer.gx = e.clientX;
        pointer.gy = e.clientY;
        if (cursorGlow) cursorGlow.classList.add("on");
      }
      const now = performance.now();
      if (now - lastTrail < 34) return;
      lastTrail = now;
      spawnSparkle(e.clientX, e.clientY);
      if (Math.random() < .35) spawnSparkle(e.clientX, e.clientY);
    }, { passive: true });
    document.addEventListener("pointerleave", () => {
      pointer.active = false;
      if (cursorGlow) cursorGlow.classList.remove("on");
    });
  }

  /* ============================================================
     Sound: music box, warm pad, melody, reverb, echo, crackle
     ============================================================ */
  const Sound = (() => {
    let ctx = null, master = null, musicBus = null, echoBus = null, noiseBuf = null;
    let delay = null, crackleSrc = null;
    let started = false, muted = false, timer = null, nextTime = 0, step = 0;
    const BEAT = 60 / 62;

    const CHORDS = [
      { pad: [174.61, 220.00, 261.63, 329.63], arp: [349.23, 523.25, 440.00, 659.25, 523.25, 440.00, 329.63, 523.25], mel: { 0: 1046.50, 2: 880.00, 4: 1318.51, 6: 1174.66 } },
      { pad: [146.83, 220.00, 261.63, 349.23], arp: [293.66, 440.00, 349.23, 523.25, 440.00, 349.23, 293.66, 440.00], mel: { 0: 880.00, 2: 698.46, 4: 1046.50, 6: 880.00 } },
      { pad: [116.54, 174.61, 220.00, 293.66], arp: [233.08, 349.23, 293.66, 440.00, 349.23, 293.66, 233.08, 349.23], mel: { 0: 932.33, 2: 1174.66, 4: 880.00, 6: 698.46 } },
      { pad: [130.81, 196.00, 261.63, 329.63], arp: [261.63, 392.00, 329.63, 392.00, 523.25, 392.00, 329.63, 293.66], mel: { 0: 783.99, 2: 659.25, 4: 1046.50, 6: 783.99 } }
    ];

    function makeImpulse(seconds, decay) {
      const rate = ctx.sampleRate;
      const len = Math.floor(rate * seconds);
      const buf = ctx.createBuffer(2, len, rate);
      for (let ch = 0; ch < 2; ch++) {
        const d = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const k = 1 - i / len;
          d[i] = (Math.random() * 2 - 1) * Math.pow(k, decay) * (i < rate * 0.012 ? i / (rate * 0.012) : 1);
        }
      }
      return buf;
    }

    function ensure() {
      if (ctx) return true;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      try {
        ctx = new AC();
      } catch (err) {
        return false;
      }

      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.knee.value = 24;
      comp.ratio.value = 3.2;
      comp.attack.value = 0.006;
      comp.release.value = 0.25;
      master.connect(comp);
      comp.connect(ctx.destination);

      const conv = ctx.createConvolver();
      conv.buffer = makeImpulse(3.4, 2.7);
      const wet = ctx.createGain();
      wet.gain.value = 0.46;
      conv.connect(wet).connect(master);

      const dry = ctx.createGain();
      dry.gain.value = 0.84;
      dry.connect(master);

      musicBus = ctx.createGain();
      musicBus.gain.value = 1;
      musicBus.connect(dry);
      musicBus.connect(conv);

      delay = ctx.createDelay(1.0);
      delay.delayTime.value = 0.43;
      const damp = ctx.createBiquadFilter();
      damp.type = "lowpass";
      damp.frequency.value = 2400;
      const fb = ctx.createGain();
      fb.gain.value = 0.3;
      delay.connect(damp);
      damp.connect(fb);
      fb.connect(delay);
      const echoOut = ctx.createGain();
      echoOut.gain.value = 0.26;
      delay.connect(echoOut);
      echoOut.connect(master);

      echoBus = ctx.createGain();
      echoBus.gain.value = 1;
      echoBus.connect(delay);

      const len = Math.floor(ctx.sampleRate * 1.3);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const nd = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) nd[i] = Math.random() * 2 - 1;
      return true;
    }

    function startCrackle() {
      if (!ctx || crackleSrc) return;
      const len = Math.floor(ctx.sampleRate * 7);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      let click = 0;
      let next = 0.05;
      for (let i = 0; i < len; i++) {
        const tt = i / ctx.sampleRate;
        if (tt > next) {
          click = (Math.random() * 2 - 1) * (0.25 + Math.random() * 0.75);
          next = tt + 0.04 + Math.random() * 0.32;
        }
        click *= 0.9992;
        d[i] = (Math.random() * 2 - 1) * 0.012 + click * 0.55;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 650;
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.value = 0.02;
      src.connect(hp);
      hp.connect(lp);
      lp.connect(g);
      g.connect(musicBus);
      src.start();
      crackleSrc = src;
    }

    function musicBox(freq, t, vel, dur, opts) {
      if (!ctx) return;
      vel = vel || 0.075;
      dur = dur || 2.4;
      opts = opts || {};
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vel, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      const o1 = ctx.createOscillator();
      o1.type = "sine";
      o1.frequency.value = freq;

      const o2 = ctx.createOscillator();
      o2.type = "sine";
      o2.frequency.value = freq * 2.004;
      const g2 = ctx.createGain();
      g2.gain.value = 0.16;

      const o3 = ctx.createOscillator();
      o3.type = "triangle";
      o3.frequency.value = freq * 3.01;
      const g3 = ctx.createGain();
      g3.gain.setValueAtTime(0.09, t);
      g3.gain.exponentialRampToValueAtTime(0.0008, t + 0.16);

      o1.connect(g);
      o2.connect(g2).connect(g);
      o3.connect(g3).connect(g);

      let out = g;
      if (ctx.createStereoPanner) {
        const pan = ctx.createStereoPanner();
        pan.pan.value = opts.pan || 0;
        g.connect(pan);
        out = pan;
      }
      out.connect(musicBus);
      if (!opts.noEcho) out.connect(echoBus);

      o1.start(t); o2.start(t); o3.start(t);
      o1.stop(t + dur + 0.06); o2.stop(t + dur + 0.06); o3.stop(t + 0.22);
    }

    function padChord(freqs, t, dur) {
      if (!ctx) return;
      freqs.forEach((f, i) => {
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(0.03 / (1 + i * 0.28), t + dur * 0.36);
        g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.4);

        const lp = ctx.createBiquadFilter();
        lp.type = "lowpass";
        lp.frequency.setValueAtTime(440, t);
        lp.frequency.linearRampToValueAtTime(900, t + dur * 0.5);
        lp.frequency.linearRampToValueAtTime(420, t + dur);

        [-7, 7].forEach((det) => {
          const o = ctx.createOscillator();
          o.type = "triangle";
          o.frequency.value = f;
          o.detune.value = det;
          o.connect(lp);
          o.start(t);
          o.stop(t + dur + 1.55);
        });
        lp.connect(g).connect(musicBus);
      });
    }

    function bass(freq, t, dur) {
      if (!ctx) return;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.5);
      g.gain.setValueAtTime(0.07, t + dur * 0.55);
      g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.6);
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.value = freq;
      o.connect(g).connect(musicBus);
      o.start(t);
      o.stop(t + dur + 0.7);
    }

    function noiseSweep(t, dur, f0, f1, gain, q) {
      if (!ctx || !noiseBuf) return;
      const src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.Q.value = q || 1.1;
      bp.frequency.setValueAtTime(f0, t);
      bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + dur * 0.3);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp);
      bp.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + dur + 0.05);
    }

    function thump(t, gain) {
      if (!ctx) return;
      gain = gain || 0.16;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
      const o = ctx.createOscillator();
      o.type = "sine";
      o.frequency.setValueAtTime(130, t);
      o.frequency.exponentialRampToValueAtTime(52, t + 0.32);
      o.connect(g);
      g.connect(master);
      o.start(t);
      o.stop(t + 0.45);
    }

    function schedule() {
      if (!ctx || !started) return;
      if (nextTime < ctx.currentTime - 1.5) nextTime = ctx.currentTime + 0.12;
      while (nextTime < ctx.currentTime + 0.55) {
        const chordIdx = Math.floor(step / 8) % CHORDS.length;
        const pos = step % 8;
        const chord = CHORDS[chordIdx];
        const t = nextTime;

        if (pos === 0) {
          padChord(chord.pad, t, 4 * BEAT);
          bass(chord.pad[0] / 2, t, 4 * BEAT);
        }

        const jitter = (Math.random() - .5) * 0.018;
        const pan = (pos % 2 === 0 ? -1 : 1) * (0.18 + Math.random() * 0.16);
        musicBox(chord.arp[pos], t + jitter, (pos === 0 || pos === 4) ? 0.068 : 0.045, 2.6, { pan });

        if (chord.mel[pos]) {
          musicBox(chord.mel[pos], t + 0.012, 0.026, 3.8, { pan: 0.08 });
        }
        if (step % 16 === 10) musicBox(chord.arp[3] * 2, t + BEAT * 0.25, 0.022, 3.6, { pan: -0.4 });
        if (step % 32 === 26) musicBox(chord.arp[1] * 2, t + BEAT * 0.5, 0.018, 3.4, { pan: 0.4 });

        nextTime += BEAT / 2;
        step++;
      }
    }

    function updateButton() {
      const btn = document.getElementById("soundToggle");
      if (!btn) return;
      const on = started && !muted;
      btn.classList.toggle("is-on", on);
      btn.setAttribute("aria-checked", String(on));
      btn.setAttribute("aria-label", on ? "Mute sound" : "Turn sound on");
    }

    return {
      unlock() {
        if (!ensure()) return;
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        if (!started) {
          started = true;
          step = 0;
          nextTime = ctx.currentTime + 0.18;
          schedule();
          timer = setInterval(schedule, 90);
          startCrackle();
        }
        updateButton();
      },
      toggle() {
        if (!ensure()) return;
        if (!started) {
          this.unlock();
          return;
        }
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        muted = !muted;
        const target = muted ? 0 : 0.8;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(target, ctx.currentTime, 0.06);
        updateButton();
      },
      openFx() {
        if (!ctx) return;
        const t = ctx.currentTime + 0.02;
        thump(t);
        noiseSweep(t + 0.32, 1.15, 260, 1650, 0.042, 1.1);
        noiseSweep(t + 0.9, 1.3, 2000, 3200, 0.012, 4);
        [698.46, 880.00, 1046.50, 1318.51, 1567.98].forEach((f, i) => {
          musicBox(f, t + 0.4 + i * 0.085, 0.045, 3.2, { pan: i % 2 ? 0.38 : -0.38 });
        });
      },
      chime() {
        if (!ctx) return;
        const t = ctx.currentTime + 0.01;
        const notes = [1046.50, 1174.66, 1396.91, 1567.98, 1760.00, 2093.00];
        for (let i = 0; i < 5; i++) {
          const f = notes[(Math.random() * notes.length) | 0];
          musicBox(f, t + i * 0.07, 0.042, 2.1, { pan: (Math.random() * 1.6 - 0.8) });
        }
        musicBox(notes[0] / 2, t, 0.034, 2.4, { pan: 0 });
        thump(t, 0.06);
      },
      page() {
        if (!ctx) return;
        const t = ctx.currentTime + 0.01;
        noiseSweep(t, 0.26, 1500, 2800, 0.01, 1.6);
      },
      updateButton
    };
  })();

  /* ============================================================
     Scene orchestration
     ============================================================ */
  const envScene = document.getElementById("envScene");
  const seal = document.getElementById("seal");
  const letterScene = document.getElementById("letterScene");
  const paper = document.getElementById("paper");
  const letterActions = document.getElementById("letterActions");
  const heartBtn = document.getElementById("heartBtn");
  const replayBtn = document.getElementById("replayBtn");
  const soundToggle = document.getElementById("soundToggle");
  const letterBody = document.getElementById("letterBody");
  const signatureWrap = document.getElementById("signatureWrap");
  const paragraphs = Array.from(letterBody.querySelectorAll(":scope > p"));
  const allWords = [];

  paragraphs.forEach((p) => {
    if (p.classList.contains("ps")) return;
    const words = p.textContent.trim().split(/\s+/);
    p.textContent = "";
    words.forEach((word, i) => {
      const span = document.createElement("span");
      span.className = "w";
      span.textContent = word;
      span.style.setProperty("--tilt", ((Math.random() - .5) * 1.5).toFixed(2) + "deg");
      p.appendChild(span);
      if (i < words.length - 1) p.appendChild(document.createTextNode(" "));
      allWords.push(span);
    });
  });

  let opened = false;
  let runId = 0;
  const timers = new Set();

  function later(fn, ms) {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  }

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }

  function revealLetter(myRun) {
    if (reduced) {
      allWords.forEach((w) => w.classList.add("on"));
      paragraphs.forEach((p) => p.classList.add("is-in"));
      if (signatureWrap) signatureWrap.classList.add("is-in");
      letterActions.classList.add("is-visible");
      return;
    }

    let t = 80;

    Array.from(letterBody.children).forEach((node) => {
      if (node === signatureWrap) {
        const at = t;
        later(() => {
          if (myRun !== runId) return;
          Sound.page();
          signatureWrap.classList.add("is-in");
        }, at);
        t += 1000;
        return;
      }

      if (node.classList && node.classList.contains("ps")) {
        const at = t;
        later(() => {
          if (myRun !== runId) return;
          Sound.page();
          node.classList.add("is-in");
        }, at);
        t += 280;
        return;
      }

      const words = Array.from(node.querySelectorAll(".w"));
      if (!words.length) return;
      const sal = node.classList.contains("salutation");
      const start = t;
      const span = sal ? 320 : Math.min(words.length * 13, 420);

      later(() => {
        if (myRun === runId) Sound.page();
      }, start);

      words.forEach((w, i) => {
        const delay = sal
          ? start + i * 110
          : start + (i / Math.max(1, words.length - 1)) * span + Math.random() * 16;
        later(() => {
          if (myRun !== runId) return;
          w.classList.add("on");
        }, delay);
      });

      t = start + span + 170;
    });

    const total = t;
    later(() => {
      if (myRun !== runId) return;
      letterActions.classList.add("is-visible");
    }, total + 100);
  }

  function openLetter() {
    if (opened) return;
    opened = true;
    runId++;
    const myRun = runId;

    Sound.unlock();
    Sound.openFx();
    envScene.classList.add("opening");

    const rect = seal.getBoundingClientRect();
    const sx = rect.left + rect.width / 2;
    const sy = rect.top + rect.height / 2;
    burstHearts(sx, sy, 26, 220, 1);
    spawnWax(sx, sy, 14);
    spawnRing(sx, sy, 210);

    const switchDelay = reduced ? 700 : 1950;
    later(() => {
      if (myRun !== runId) return;
      envScene.classList.add("is-leaving");
      envScene.setAttribute("aria-hidden", "true");
      document.body.classList.remove("locked");
      letterScene.classList.add("is-visible");
      letterScene.setAttribute("aria-hidden", "false");
      window.scrollTo(0, 0);
      paper.focus({ preventScroll: true });
      revealLetter(myRun);
    }, switchDelay);
  }

  function resetLetter() {
    if (!opened) return;
    opened = false;
    runId++;
    clearTimers();

    envScene.classList.remove("opening", "is-leaving");
    envScene.removeAttribute("aria-hidden");
    letterScene.classList.remove("is-visible");
    letterScene.setAttribute("aria-hidden", "true");
    letterActions.classList.remove("is-visible");
    paragraphs.forEach((p) => p.classList.remove("is-in"));
    allWords.forEach((w) => w.classList.remove("on"));
    if (signatureWrap) signatureWrap.classList.remove("is-in");
    document.body.classList.add("locked");
    window.scrollTo(0, 0);
    later(() => seal.focus({ preventScroll: true }), 120);
  }

  seal.addEventListener("click", openLetter);

  heartBtn.addEventListener("click", () => {
    const r = heartBtn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    burstHearts(x, y, 34, 260, 1.1);
    burstHearts(W * 0.16, H * 0.82, 10, 150, 0.85);
    burstHearts(W * 0.84, H * 0.82, 10, 150, 0.85);
    spawnRing(x, y, 240, "255,170,190");
    Sound.chime();
    heartBtn.classList.remove("pop");
    void heartBtn.offsetWidth;
    heartBtn.classList.add("pop");
  });

  replayBtn.addEventListener("click", resetLetter);
  soundToggle.addEventListener("click", () => Sound.toggle());

  let lastPaperPop = 0;
  paper.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    const sel = window.getSelection && window.getSelection().toString();
    if (sel) return;
    const now = performance.now();
    if (now - lastPaperPop < 320) return;
    lastPaperPop = now;
    burstHearts(e.clientX, e.clientY, 5, 90, 0.55);
    Sound.chime();
  });

  Sound.updateButton();

  /* ============================================================
     Fonts: hold the intro until display fonts settle (max 1.2s)
     ============================================================ */
  let fontsDone = false;
  function markFontsReady() {
    if (fontsDone) return;
    fontsDone = true;
    document.body.classList.add("fonts-ready");
  }
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === "function") {
    document.fonts.ready.then(markFontsReady).catch(markFontsReady);
  }
  setTimeout(markFontsReady, 1200);
})();
