/* ═══════════════════════════════════════════════════
   THE PAUSE — main.js
   A website designed to stop time.
   ═══════════════════════════════════════════════════ */

const C = {
  gold: [212, 165, 90], rose: [194, 122, 138], lavender: [163, 140, 196],
  peach: [217, 149, 106], teal: [106, 175, 172], white: [240, 236, 230],
};
const CK = Object.keys(C);

/* ═══════════════════════════════════════════════════
   1. STAR FIELD (entry screen)
   ═══════════════════════════════════════════════════ */
function initStars() {
  const cv = document.getElementById('star-canvas');
  if (!cv) return;
  const x = cv.getContext('2d');
  let s = [];
  function sz() { cv.width = innerWidth; cv.height = innerHeight }
  function mk(n = 140) {
    s = [];
    for (let i = 0; i < n; i++) {
      const c = C[CK[~~(Math.random() * CK.length)]];
      s.push({
        x: Math.random() * cv.width, y: Math.random() * cv.height,
        r: Math.random() * 1.5 + .3, c,
        a: Math.random() * .5 + .2, p: Math.random() * .014 + .004,
        ph: Math.random() * Math.PI * 2,
      });
    }
  }
  function draw(t) {
    x.clearRect(0, 0, cv.width, cv.height);
    for (const st of s) {
      const f = Math.sin(t * st.p + st.ph) * .35 + .65;
      x.beginPath(); x.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      x.fillStyle = `rgba(${st.c[0]},${st.c[1]},${st.c[2]},${st.a * f})`;
      x.fill();
      if (st.r > 1.2) {
        x.beginPath(); x.arc(st.x, st.y, st.r * 3, 0, Math.PI * 2);
        x.fillStyle = `rgba(${st.c[0]},${st.c[1]},${st.c[2]},${st.a * f * .06})`;
        x.fill();
      }
    }
    requestAnimationFrame(draw);
  }
  sz(); mk(); draw(0);
  addEventListener('resize', () => { sz(); mk() });
}

/* ═══════════════════════════════════════════════════
   2. TOUCH/CLICK PARTICLES
   ═══════════════════════════════════════════════════ */
function initParticles() {
  const cv = document.getElementById('particles-canvas');
  if (!cv) return;
  const x = cv.getContext('2d');
  let pts = [], mx = -900, my = -900;
  const AR = 110;
  function sz() { cv.width = innerWidth; cv.height = innerHeight }
  function mk(n = 30) {
    pts = [];
    const o = [C.gold, C.rose, C.lavender, C.peach];
    for (let i = 0; i < n; i++) {
      const c = o[~~(Math.random() * o.length)];
      pts.push({
        x: Math.random() * cv.width, y: Math.random() * cv.height,
        r: Math.random() * 2 + .5, c,
        a: Math.random() * .12 + .03,
        vx: (Math.random() - .5) * .08,
        vy: -Math.random() * .15 - .02,
        p: Math.random() * .006 + .002,
        ph: Math.random() * Math.PI * 2,
      });
    }
  }
  function draw(t) {
    x.clearRect(0, 0, cv.width, cv.height);
    for (const p of pts) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -10) p.y = cv.height + 10;
      if (p.x < -10) p.x = cv.width + 10;
      if (p.x > cv.width + 10) p.x = -10;
      const dx = mx - p.x, dy = my - p.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < AR && d > 0) { const f = (AR - d) / AR * .4; p.x += dx / d * f; p.y += dy / d * f }
      const fl = Math.sin(t * p.p + p.ph) * .4 + .6;
      const g = x.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 5);
      g.addColorStop(0, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a * fl * 1.5})`);
      g.addColorStop(1, `rgba(${p.c[0]},${p.c[1]},${p.c[2]},0)`);
      x.beginPath(); x.arc(p.x, p.y, p.r * 5, 0, Math.PI * 2);
      x.fillStyle = g; x.fill();
      x.beginPath(); x.arc(p.x, p.y, p.r * .5, 0, Math.PI * 2);
      x.fillStyle = `rgba(${p.c[0]},${p.c[1]},${p.c[2]},${p.a * fl * 3})`;
      x.fill();
    }
    requestAnimationFrame(draw);
  }
  const mv = (px, py) => { mx = px; my = py };
  document.addEventListener('touchmove', e => { mv(e.touches[0].clientX, e.touches[0].clientY) }, { passive: true });
  document.addEventListener('mousemove', e => { mv(e.clientX, e.clientY) });
  document.addEventListener('touchstart', e => { const t = e.touches[0]; mv(t.clientX, t.clientY); burst(t.clientX, t.clientY) }, { passive: true });
  document.addEventListener('click', e => { burst(e.clientX, e.clientY) });
  function burst(bx, by) {
    const o = [C.gold, C.rose, C.lavender];
    for (let i = 0; i < 4; i++) {
      const c = o[~~(Math.random() * o.length)];
      pts.push({
        x: bx, y: by, r: Math.random() * 2 + 1, c, a: .2,
        vx: (Math.random() - .5) * 1.6, vy: (Math.random() - .5) * 1.6 - .3, p: .01, ph: 0
      });
    }
    if (pts.length > 60) pts.splice(0, pts.length - 40);
  }
  sz(); mk(); draw(0);
  addEventListener('resize', () => { sz(); mk() });
}

/* ═══════════════════════════════════════════════════
   3. TYPEWRITER (Hero — with click-to-advance)
   Tapping/clicking anywhere advances to the next line.
   She controls the pace.
   ═══════════════════════════════════════════════════ */
function playTypewriter(onDone) {
  const lines = [
    { el: document.getElementById('tw-1'), delay: 400 },
    { el: document.getElementById('tw-2'), delay: 2800 },
    { el: document.getElementById('tw-3'), delay: 5500 },
    { el: document.getElementById('tw-4'), delay: 8000 },
    { el: document.getElementById('tw-5'), delay: 11000 },
  ];

  let currentLine = 0;
  let currentInterval = null;
  let timeouts = [];
  let finished = false;

  // Start all lines on their scheduled delays
  lines.forEach(({ el, delay }, idx) => {
    if (!el) return;
    const text = el.getAttribute('data-text') || '';
    const tid = setTimeout(() => {
      el.classList.add('typing');
      currentLine = idx;
      currentInterval = typeChar(el, text, 55, () => {
        currentInterval = null;
        if (el.id === 'tw-4') {
          setTimeout(sparkBurst, 400);
          vib([30, 50, 30, 50, 60]);
        }
        // If this is the last line
        if (idx === lines.length - 1) {
          finished = true;
          setTimeout(() => { if (onDone) onDone() }, 1800);
        }
      });
    }, delay);
    timeouts.push(tid);
  });

  // Click/tap to advance — skip current line, show instantly
  function advance() {
    if (finished) return;
    // Clear all pending timeouts
    timeouts.forEach(t => clearTimeout(t));
    timeouts = [];
    // Complete current line instantly
    if (currentInterval) {
      clearInterval(currentInterval);
      currentInterval = null;
    }
    // Fill all lines up to and including current+1
    const next = Math.min(currentLine + 1, lines.length - 1);
    for (let i = 0; i <= next; i++) {
      const { el } = lines[i];
      if (!el) continue;
      const text = el.getAttribute('data-text') || '';
      el.classList.add('typing');
      // Clear existing content and fill instantly
      const existing = el.querySelector('.typed');
      if (existing) {
        existing.textContent = text;
      } else {
        const sp = document.createElement('span');
        sp.className = 'typed';
        sp.textContent = text;
        el.appendChild(sp);
      }
      // Remove cursor
      const cur = el.querySelector('.cursor');
      if (cur) cur.remove();
      if (el.id === 'tw-4' && i === next) {
        sparkBurst();
        vib([30, 50, 30, 50, 60]);
      }
    }
    currentLine = next;
    // If we're at the last line, start typing it
    if (next === lines.length - 1) {
      const lastEl = lines[next].el;
      const lastText = lastEl.getAttribute('data-text') || '';
      const existingSp = lastEl.querySelector('.typed');
      if (existingSp && existingSp.textContent.length < lastText.length) {
        existingSp.textContent = lastText;
      }
      finished = true;
      setTimeout(() => { if (onDone) onDone() }, 1200);
    } else {
      // Start typing the next line
      const nextLine = lines[next + 1];
      if (nextLine && nextLine.el) {
        const tid = setTimeout(() => {
          nextLine.el.classList.add('typing');
          currentLine = next + 1;
          currentInterval = typeChar(nextLine.el, nextLine.el.getAttribute('data-text') || '', 55, () => {
            currentInterval = null;
            if (nextLine.el.id === 'tw-4') {
              setTimeout(sparkBurst, 400);
              vib([30, 50, 30, 50, 60]);
            }
            if (next + 1 === lines.length - 1) {
              finished = true;
              setTimeout(() => { if (onDone) onDone() }, 1800);
            }
          });
        }, 300);
        timeouts.push(tid);
      }
    }
  }

  document.addEventListener('click', advance);
  document.addEventListener('touchstart', advance, { passive: true });

  // Cleanup listeners when done
  const cleanup = () => {
    document.removeEventListener('click', advance);
    document.removeEventListener('touchstart', advance);
  };
  // Auto-cleanup after max possible time
  setTimeout(cleanup, 30000);
}

function typeChar(el, text, spd, done) {
  let i = 0;
  const sp = document.createElement('span');
  sp.className = 'typed';
  const cur = document.createElement('span');
  cur.className = 'cursor';
  el.appendChild(sp); el.appendChild(cur);
  const iv = setInterval(() => {
    sp.textContent += text[i]; i++;
    if (i >= text.length) {
      clearInterval(iv);
      setTimeout(() => cur.remove(), 1500);
      if (done) done();
    }
  }, spd);
  return iv;  // Return interval ID so it can be cleared
}

/* ═══════════════════════════════════════════════════
   4. SPARKLE BURST
   ═══════════════════════════════════════════════════ */
function sparkBurst() {
  const c = document.getElementById('sparkle-container');
  if (!c) return;
  const cx = innerWidth / 2, cy = innerHeight / 2;
  const cols = ['#d4a55a', '#c27a8a', '#a38cc4', '#d9956a', '#ede9e3', '#6aafac'];
  for (let i = 0; i < 45; i++) {
    const s = document.createElement('div');
    s.className = 'sparkle';
    const a = Math.random() * Math.PI * 2;
    const d = 60 + Math.random() * 180;
    const tx = Math.cos(a) * d, ty = Math.sin(a) * d - 40;
    const sz = 2 + Math.random() * 5;
    s.style.cssText = `width:${sz}px;height:${sz}px;left:${cx}px;top:${cy}px;
      background:${cols[~~(Math.random() * cols.length)]};
      --tx:${tx}px;--ty:${ty}px;
      animation-duration:${1 + Math.random() * .8}s;animation-delay:${Math.random() * .25}s;
      box-shadow:0 0 ${sz * 2}px ${cols[~~(Math.random() * cols.length)]};`;
    c.appendChild(s);
    setTimeout(() => s.remove(), 2200);
  }
}

/* ═══════════════════════════════════════════════════
   5. SECTION REVEALS (GSAP ScrollTrigger)
   Regular sections: NO pin. Content fades in smoothly
   as you scroll through — long sections scroll naturally.
   Only .sec--pause gets pinned (handled separately).
   ═══════════════════════════════════════════════════ */
function initGroupReveals() {
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('[data-group]').forEach(sec => {
    // Skip pause sections – they get their own pinning
    if (sec.classList.contains('sec--pause')) return;

    const children = sec.querySelectorAll('.wrap > *, .card, .note, .silent-text, .micro');

    // Section container — fade in when it enters viewport
    gsap.to(sec, {
      opacity: 1, y: 0, duration: 1.8,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: sec,
        start: 'top 85%',
        toggleActions: 'play none none none',
      }
    });

    // Children — each child reveals as it enters the viewport individually
    // This way long sections scroll naturally, elements animate in as they appear
    if (children.length > 0) {
      children.forEach(child => {
        gsap.fromTo(child,
          { opacity: 0, y: 20 },
          {
            opacity: 1, y: 0, duration: 1.4,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: child,
              start: 'top 90%',
              toggleActions: 'play none none none',
            }
          }
        );
      });
    }
  });
}

/* ═══════════════════════════════════════════════════
   6. FLOATING PARALLAX ON CARDS
   Cards drift on Y-axis while scrolling — old letters
   floating in water. Scrub 2 = extra dreamy lag.
   ═══════════════════════════════════════════════════ */
function initCardParallax() {
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('.card').forEach(card => {
    gsap.fromTo(card,
      { y: 50 },
      {
        y: -35,
        ease: 'none',
        scrollTrigger: {
          trigger: card,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 2,
        }
      }
    );
  });
}


/* ═══════════════════════════════════════════════════
   7. EMOTIONAL BACKGROUND GRADIENT
   Background color shifts subtly as user scrolls
   Black → Midnight Blue → Dark Purple → Grey
   ═══════════════════════════════════════════════════ */
function initEmotionalBackground() {
  const colors = [
    { pos: 0, r: 0, g: 0, b: 0 },      // Pitch Black — the shock
    { pos: 0.2, r: 0, g: 0, b: 0 },      // Still black...
    { pos: 0.35, r: 10, g: 10, b: 35 },     // Deep Midnight Blue — memories
    { pos: 0.55, r: 18, g: 14, b: 22 },     // Dark Charcoal + Purple — the pain
    { pos: 0.75, r: 16, g: 12, b: 20 },     // Lingering
    { pos: 0.9, r: 22, g: 22, b: 22 },     // Soft Grey — letting go
    { pos: 1.0, r: 20, g: 20, b: 20 },     // Fade
  ];

  function lerp(a, b, t) { return a + (b - a) * t }

  function getColor(pct) {
    let lo = colors[0], hi = colors[colors.length - 1];
    for (let i = 0; i < colors.length - 1; i++) {
      if (pct >= colors[i].pos && pct <= colors[i + 1].pos) {
        lo = colors[i]; hi = colors[i + 1]; break;
      }
    }
    const range = hi.pos - lo.pos;
    const t = range > 0 ? (pct - lo.pos) / range : 0;
    return `rgb(${~~lerp(lo.r, hi.r, t)},${~~lerp(lo.g, hi.g, t)},${~~lerp(lo.b, hi.b, t)})`;
  }

  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    const pct = h > 0 ? scrollY / h : 0;
    document.body.style.backgroundColor = getColor(pct);
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════
   8. CARD INTERACTIONS (click-expand + tilt + glow)
   ═══════════════════════════════════════════════════ */
function initCards() {
  document.querySelectorAll('[data-interactive]').forEach(card => {
    card.addEventListener('click', () => {
      card.classList.toggle('expanded');
      vib(15);
    });
    card.addEventListener('touchmove', e => {
      const r = card.getBoundingClientRect();
      const t = e.touches[0];
      const px = (t.clientX - r.left) / r.width - .5;
      const py = (t.clientY - r.top) / r.height - .5;
      card.style.transform = `perspective(600px) rotateY(${px * 6}deg) rotateX(${-py * 6}deg) scale(1.01)`;
    }, { passive: true });
    card.addEventListener('touchend', () => {
      card.style.transform = '';
      card.style.transition = 'transform .5s ease';
      setTimeout(() => card.style.transition = '', 500);
    });
  });

  // Touch glow for mobile
  document.querySelectorAll('.card').forEach(card => {
    const glow = card.querySelector('.card-glow');
    if (!glow) return;
    card.addEventListener('touchstart', () => {
      glow.style.opacity = '0.85';
      glow.style.filter = 'brightness(1.4)';
      glow.style.transition = 'opacity 0.3s, filter 0.3s';
    }, { passive: true });
    card.addEventListener('touchend', () => {
      glow.style.opacity = '';
      glow.style.filter = '';
      setTimeout(() => { glow.style.transition = '' }, 400);
    });
  });
}

/* ═══════════════════════════════════════════════════
   9. SCROLL PROGRESS (top bar + side bar)
   ═══════════════════════════════════════════════════ */
function initScrollProgress() {
  const bar = document.getElementById('scroll-progress');
  const sideProg = document.getElementById('side-progress');
  const sideFill = document.getElementById('side-progress-fill');
  let lastSec = 0;

  window.addEventListener('scroll', () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    const pct = h > 0 ? (scrollY / h) * 100 : 0;
    if (bar) bar.style.width = pct + '%';
    if (sideFill) sideFill.style.height = pct + '%';
    if (sideProg && scrollY > innerHeight * 0.5) {
      sideProg.classList.add('visible');
    } else if (sideProg) {
      sideProg.classList.remove('visible');
    }
    const cur = ~~(scrollY / (innerHeight * .55));
    if (cur !== lastSec) { lastSec = cur; vib(8) }
  }, { passive: true });
}

/* ═══════════════════════════════════════════════════
   10. PAUSE SECTIONS — magnetic scroll-pinned reveals
   Section pins in place. Each scroll action reveals one
   line. Section only releases when all lines are shown.
   Scrub 2 = same magnetic feel as regular sections.
   ═══════════════════════════════════════════════════ */
function initPauseSections() {
  gsap.registerPlugin(ScrollTrigger);

  document.querySelectorAll('.sec--pause').forEach(sec => {
    const lines = sec.querySelectorAll('.pause-line');
    if (!lines.length) return;

    // More scroll distance per line = harder to accidentally skip
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: sec,
        start: 'top top',
        end: `+=${lines.length * 120}%`,
        pin: true,
        scrub: 2,
        anticipatePin: 1,
      }
    });

    // Make section visible immediately when pinned
    tl.set(sec, { opacity: 1, y: 0 });

    // Each line: fade in, hold briefly, then next line
    lines.forEach((line, i) => {
      const pos = i / lines.length;
      tl.fromTo(line,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.2, ease: 'power2.out' },
        pos
      );
      // Small hold after each line appears
      tl.to({}, { duration: 0.08 });
    });

    // Hold the fully-revealed state before unpinning
    tl.to({}, { duration: 0.2 });
  });
}

/* ═══════════════════════════════════════════════════
   11. HANDWRITING EFFECT (ending section)
   Typewriter that looks like someone writing with a pen
   ═══════════════════════════════════════════════════ */
function initEndingWriting() {
  const writes = document.querySelectorAll('[data-write]');
  if (!writes.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const text = el.getAttribute('data-write') || '';
        const sp = document.createElement('span');
        sp.className = 'typed';
        const cur = document.createElement('span');
        cur.className = 'cursor';
        el.appendChild(sp); el.appendChild(cur);

        // Determine delay based on which element
        const delay = el.id === 'end-write-2' ? 3500 : 0;

        setTimeout(() => {
          let i = 0;
          const iv = setInterval(() => {
            sp.textContent += text[i]; i++;
            if (i >= text.length) {
              clearInterval(iv);
              setTimeout(() => cur.remove(), 2000);
            }
          }, 75);  // Slow, deliberate writing pace
        }, delay);

        observer.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  writes.forEach(el => observer.observe(el));
}

/* ═══════════════════════════════════════════════════
   12. WISH MACHINE
   ═══════════════════════════════════════════════════ */
function initWish() {
  const wishes = [
    "May every morning feel a little gentler for you.",
    "May you always find the right words when you need them.",
    "May someone make you laugh until your stomach hurts.",
    "May your heart feel lighter this year.",
    "May the people around you see you the way you deserve to be seen.",
    "May you wake up and realize — you're exactly where you need to be.",
    "May you find comfort in the quiet moments.",
    "May this year bring you something unexpected and beautiful.",
    "May you never stop being the person you are.",
    "May peace find you, even in the chaos.",
    "May you feel proud of yourself, more often.",
    "May someone remember you at just the right moment.",
    "May the things that hurt eventually make sense.",
    "May you always have music that moves you.",
    "May kindness come back to you tenfold.",
    "May you laugh more than you cry.",
    "May you find people who understand your silence.",
    "May your birthday feel warm, even from a distance.",
    "May you trust yourself a little more this year.",
    "May life surprise you in the best way possible.",
  ];
  let last = -1;
  const txt = document.getElementById('wish-text');
  const btn = document.getElementById('wish-btn');
  if (!txt || !btn) return;
  btn.addEventListener('click', () => {
    let idx;
    do { idx = ~~(Math.random() * wishes.length) } while (idx === last && wishes.length > 1);
    last = idx;
    txt.style.opacity = '0';
    vib(20);
    setTimeout(() => { txt.textContent = wishes[idx]; txt.style.opacity = '1' }, 500);
  });
}

/* ═══════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════ */
function vib(p) { if (navigator.vibrate) navigator.vibrate(p) }

function initAudio() {
  const a = document.getElementById('ambient-audio');
  if (!a) return; a.volume = .1;
  const p = a.play(); if (p) p.catch(() => { });
}

/* ═══════════════════════════════════════════════════
   FLOW: ENTRY → HERO → JOURNEY
   Yes button → full experience.
   No button → gentle birthday message, then fade.
   ═══════════════════════════════════════════════════ */
function initEntry() {
  const scr = document.getElementById('entry-screen');
  const btnYes = document.getElementById('entry-btn');
  const btnNo = document.getElementById('entry-btn-no');
  const noScreen = document.getElementById('no-screen');
  const main = document.getElementById('main-content');
  const cue = document.getElementById('scroll-cue');
  const journey = document.getElementById('journey');
  if (!scr || !btnYes || !main) return;

  // ── YES PATH ──
  btnYes.addEventListener('click', () => {
    vib(30);
    initAudio();
    scr.classList.add('fade-out');
    main.classList.remove('hidden');
    document.body.style.overflow = 'hidden';  // Lock during typewriter
    setTimeout(() => scr.remove(), 2200);

    // Start typewriter after entry fades
    setTimeout(() => {
      initParticles();
      playTypewriter(() => {
        // Typewriter done — unlock everything
        document.body.style.overflow = '';  // UNLOCK scroll
        if (journey) journey.classList.remove('hidden');

        // Show scroll cue
        if (cue) {
          cue.classList.remove('hidden');
          vib([15, 30, 15]);
        }

        // Initialize all scroll-driven features
        setTimeout(() => {
          initGroupReveals();
          initCards();
          initScrollProgress();
          initPauseSections();
          initEmotionalBackground();
          initAutoAdvance();
        }, 300);

        // Fade out scroll cue when user starts scrolling
        let scrolled = false;
        window.addEventListener('scroll', () => {
          if (!scrolled && cue) {
            scrolled = true;
            cue.style.opacity = '0';
            setTimeout(() => cue.remove(), 1200);
          }
        }, { passive: true });
      });
    }, 1000);
  });

  // ── NO PATH ──
  if (btnNo && noScreen) {
    btnNo.addEventListener('click', () => {
      vib(15);
      scr.classList.add('fade-out');
      setTimeout(() => scr.remove(), 2000);

      // Show the no-screen with staggered line reveals
      setTimeout(() => {
        noScreen.classList.remove('hidden');
        const lines = noScreen.querySelectorAll('.no-line');
        lines.forEach((line, i) => {
          setTimeout(() => {
            line.classList.add('revealed');
            if (i === 2) vib([20, 40, 20]); // Vibrate on "Happy Birthday"
          }, 1200 * (i + 1));
        });

        // Fade to black after all lines shown
        const totalTime = 1200 * (lines.length + 1) + 5000;
        setTimeout(() => {
          noScreen.classList.add('fade-out');
        }, totalTime);
      }, 1800);
    });
  }
}

/* ═══════════════════════════════════════════════════
   AUTO-ADVANCE (Story Mode)
   If she doesn't scroll for 10 seconds, the page
   gently scrolls to the next section. Like a story
   reading itself. Any manual scroll resets the timer.
   ═══════════════════════════════════════════════════ */
function initAutoAdvance() {
  let idleTimer = null;
  let lastScroll = Date.now();
  const IDLE_DELAY = 10000;  // 10 seconds

  function findNextSection() {
    const sections = document.querySelectorAll('[data-group]');
    const viewMid = window.scrollY + window.innerHeight * 0.5;
    for (const sec of sections) {
      const top = sec.getBoundingClientRect().top + window.scrollY;
      if (top > viewMid + 50) return sec;  // First section below middle
    }
    return null;
  }

  function autoScroll() {
    const next = findNextSection();
    if (next) {
      next.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetTimer() {
    lastScroll = Date.now();
    clearTimeout(idleTimer);
    idleTimer = setTimeout(autoScroll, IDLE_DELAY);
  }

  // Start the timer
  resetTimer();

  // Reset on any scroll activity
  window.addEventListener('scroll', resetTimer, { passive: true });
  window.addEventListener('touchstart', resetTimer, { passive: true });
  window.addEventListener('wheel', resetTimer, { passive: true });
}

/* ═══════════════════════════════════════════════════
   INIT
   ═══════════════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
  initStars();
  initEntry();
  initWish();
});
