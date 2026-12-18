/* ==========================================================================
   GUN TRAINING GROUP // STUDIO MOTION GRAPHICS & BALLISTIC HUD ENGINE
   - Lenis smooth inertia scroll + GSAP ScrollTrigger choreography
   - Live Central Time 4-hub telemetry clock
   - 60fps HTML5 Canvas Optical Stadia Reticle, Acoustic Oscilloscope &
     Interactive 5-Plate Steel Challenge / Laser Shot-Timer Drill
   - Interactive Track Dossier Switcher & Magnetic Hardware Controls
   ========================================================================== */

(function () {
  'use strict';

  // --------------------------------------------------------------------------
  // 1. Live Central Time Range Telemetry Clock
  // --------------------------------------------------------------------------
  function initTelemetryClock() {
    const clockEls = document.querySelectorAll('[data-live-clock]');
    if (!clockEls.length) return;

    function tick() {
      const now = new Date();
      let timeStr = '';
      try {
        timeStr = now.toLocaleTimeString('en-US', {
          hour12: false,
          timeZone: 'America/Chicago',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit'
        }) + ' CT';
      } catch (e) {
        timeStr = now.toTimeString().slice(0, 8);
      }
      clockEls.forEach(function (el) {
        el.textContent = timeStr;
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  // --------------------------------------------------------------------------
  // 2. Lenis Smooth Scroll + GSAP ScrollTrigger Choreography
  // --------------------------------------------------------------------------
  function initScrollAndChoreography() {
    const hasGsap = typeof window.gsap !== 'undefined';
    const hasScrollTrigger = hasGsap && typeof window.ScrollTrigger !== 'undefined';
    const hasLenis = typeof window.Lenis !== 'undefined';

    if (hasScrollTrigger) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    if (hasLenis) {
      try {
        const lenis = new window.Lenis({
          duration: 1.05,
          easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
          smoothWheel: true
        });
        window.__gtgLenis = lenis;

        if (hasScrollTrigger) {
          lenis.on('scroll', window.ScrollTrigger.update);
          window.gsap.ticker.add(function (time) {
            lenis.raf(time * 1000);
          });
          window.gsap.ticker.lagSmoothing(0);
        } else {
          function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
          }
          requestAnimationFrame(raf);
        }
      } catch (err) {
        // Fallback to native browser scroll silently
      }
    }

    if (!hasGsap) return;
    const gsap = window.gsap;

    // Hero masked kinetic line reveals
    const heroLines = document.querySelectorAll('[data-hero-reveal]');
    if (heroLines.length) {
      gsap.from(heroLines, {
        yPercent: 105,
        opacity: 0,
        duration: 0.9,
        stagger: 0.08,
        ease: 'power4.out',
        clearProps: 'transform'
      });
    }

    const hudConsole = document.querySelector('.hud-console');
    if (hudConsole) {
      gsap.from(hudConsole, {
        y: 24,
        opacity: 0,
        duration: 0.95,
        delay: 0.18,
        ease: 'power3.out'
      });
    }

    if (hasScrollTrigger) {
      // Section header reveals
      gsap.utils.toArray('.section-header').forEach(function (hdr) {
        gsap.from(hdr.children, {
          y: 22,
          opacity: 0,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: hdr,
            start: 'top 86%',
            once: true
          }
        });
      });

      // Subtle scrubbed media parallax inside split frames
      gsap.utils.toArray('.split-block__media img').forEach(function (img) {
        gsap.fromTo(
          img,
          { scale: 1.07, yPercent: -4 },
          {
            scale: 1.07,
            yPercent: 4,
            ease: 'none',
            scrollTrigger: {
              trigger: img.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true
            }
          }
        );
      });
    }

    // Subtle Magnetic Hardware Buttons on Desktop
    if (window.matchMedia('(pointer: fine)').matches) {
      document.querySelectorAll('[data-magnetic]').forEach(function (btn) {
        btn.addEventListener('mousemove', function (e) {
          const rect = btn.getBoundingClientRect();
          const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.18;
          const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
          gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
        });
        btn.addEventListener('mouseleave', function () {
          gsap.to(btn, { x: 0, y: 0, duration: 0.45, ease: 'elastic.out(1, 0.5)' });
        });
      });
    }
  }

  // --------------------------------------------------------------------------
  // 3. Interactive Editorial Track Dossier Switcher (index.html)
  // --------------------------------------------------------------------------
  function initTrackDossier() {
    const navBtns = document.querySelectorAll('[data-dossier-idx]');
    const stageEl = document.getElementById('dossier-stage');
    if (!navBtns.length || !stageEl) return;

    const DOSSIER_DATA = [
      {
        tag: 'TRACK 01 // 06 COURSES · 03 HOURS',
        title: 'Beginners, First-Time Shooters & Ladies-Only',
        desc: 'Cold-range bench mechanics before live fire. Learn chamber verification, grip leverage, slide manipulation, sight alignment, and smooth trigger prep with a 1-on-1 certified coach right beside you.',
        img: 'assets/images/track-beginners.jpg',
        alt: 'Beginner firearm safety classroom instruction with inert training aids',
        specs: [
          { k: 'Duration', v: '03 Hours' },
          { k: 'Bay Distance', v: '3 to 15 Yds' },
          { k: 'Coach Ratio', v: '1:1 or Small Group' },
          { k: 'Tuition', v: '$75 - $125' }
        ],
        bullets: [
          'Pistol, Shotgun & Rifle dedicated 3-hour foundations',
          'Ladies-Only Intro to Pistol ($75) tailored to hand fit',
          'Intro to Holster Use & four-step draw cadence ($75)',
          'Rental and loaner guidance before buying your first gun'
        ],
        pageHref: 'beginners-youth.html',
        pageLabel: 'Explore Beginner Syllabus',
        bookId: 'beg-pistol-safety',
        bookLabel: 'Reserve Intro Pistol ($99.99)'
      },
      {
        tag: 'TRACK 02 // STATUTORY LICENSING & RENEWAL',
        title: 'State Concealed Carry & Permit Renewals',
        desc: 'Classroom statutory law instruction and scored live-fire qualification engineered to satisfy state Concealed Carry License requirements across Illinois, Texas, and Wisconsin.',
        img: 'assets/images/track-tactical.jpg',
        alt: 'Concealed carry live-fire qualification range training',
        specs: [
          { k: 'Full Permit', v: '08 Hrs / $150' },
          { k: 'Renewal', v: '04 Hrs / $65' },
          { k: 'Qualification', v: 'Scored Live-Fire' },
          { k: 'Jurisdictions', v: 'IL · TX · WI' }
        ],
        bullets: [
          'Lawful use-of-force thresholds & prohibited locations',
          'IWB/OWB holster geometry and garment clearing',
          'Diagnostic warm-up strings prior to scored qualification',
          'Fast-track $65 permit renewal requalification'
        ],
        pageHref: 'concealed-carry-tactical.html',
        pageLabel: 'View Carry Requirements',
        bookId: 'ccw-full',
        bookLabel: 'Reserve Concealed Carry ($150)'
      },
      {
        tag: 'TRACK 03 // 100% PARENT OR GUARDIAN SUPERVISED',
        title: 'Youth Firearm Safety & Junior Sports Entry',
        desc: 'Replace curiosity with disciplined knowledge. Conducted strictly with a parent or legal guardian present alongside our youth mentor, building safe handling habits and junior competition readiness.',
        img: 'assets/images/track-beginners.jpg',
        alt: 'Parent-supervised youth safety training session',
        specs: [
          { k: 'Supervision', v: 'Guardian Mandatory' },
          { k: 'Platform', v: 'Inert + .22LR / 9mm' },
          { k: 'Format', v: 'Full Structured Day' },
          { k: 'Tuition', v: '$75' }
        ],
        bullets: [
          'Parent or legal guardian participates on line all day',
          'Four safety rules, range commands & stop-and-tell habits',
          'Low-recoil marksmanship progression paced to maturity',
          'Direct bridge into Rimfire Steel Challenge & clay sports'
        ],
        pageHref: 'beginners-youth.html#youth',
        pageLabel: 'Read Youth Safety Protocol',
        bookId: 'youth-safety-pistol',
        bookLabel: 'Reserve Youth Session ($75)'
      },
      {
        tag: 'TRACK 04 // ZERO LIVE AMMO · MOBILE OR STUDIO',
        title: 'On-Site Optical Laser Firearm Training',
        desc: 'Dedicated laser training pistols and electronic targets with zero live ammunition, zero recoil, and zero gunfire noise. Train at any of our 4 hubs or bring our mobile bay to your home or corporate office.',
        img: 'assets/images/hero-academy.jpg',
        alt: 'Optical laser firearm training in clean indoor studio',
        specs: [
          { k: 'Ammunition', v: '0 Live Rounds' },
          { k: 'Telemetry', v: '0.01s Optical Hit' },
          { k: 'Location', v: 'Your Site or Hub' },
          { k: 'Tuition', v: '$99' }
        ],
        bullets: [
          'All laser handguns and electronic targets provided by GTG',
          'Instant optical hit diagnostics expose trigger flinch fast',
          'Zero noise or concussion: ideal stepping stone to live fire',
          'Booked by families, executives, teachers & business teams'
        ],
        pageHref: 'concealed-carry-tactical.html#laser',
        pageLabel: 'On-Site & Corporate Details',
        bookId: 'laser-onsite',
        bookLabel: 'Reserve Laser Session ($99)'
      },
      {
        tag: 'TRACK 05 // DEFENSIVE PISTOL & CQB MODULES',
        title: 'Tactical Shooting & Close Quarters Battle (CQB)',
        desc: 'High-accountability defensive modules progressing from dry-fire barricade geometry, reloads, and stoppages into Close Quarters Pistol (CP), Carbine (CR), and Shotgun (CS) live-fire runs.',
        img: 'assets/images/track-tactical.jpg',
        alt: 'Shooter working barricade angles in tactical training bay',
        specs: [
          { k: 'Modules', v: 'BDP · CP · CR · CS' },
          { k: 'Duration', v: '08 Hours Each' },
          { k: 'Round Count', v: '250 - 400 Rds' },
          { k: 'Tuition', v: '$125 - $225' }
        ],
        bullets: [
          'Basic Defensive Pistol (BDP) full-day progression ($125)',
          'CQB Pistol: retention workspaces & threshold angles ($225)',
          'CQB Carbine: 2.6" mechanical offset & sling transitions ($225)',
          'CQB Shotgun: proactive tube loading & select-slug drills ($225)'
        ],
        pageHref: 'concealed-carry-tactical.html#tactical',
        pageLabel: 'Inspect CQB Curriculum',
        bookId: 'tac-cqb-pistol',
        bookLabel: 'Reserve CQB Pistol ($225)'
      },
      {
        tag: 'TRACK 06 // 06 DISCIPLINES · 18 PROGRESSION COURSES',
        title: 'Competitive Shooting Sports Academy',
        desc: 'Three structured tiers (Intro, Skills & Drills, Advanced) across USPSA, IDPA, MultiGun (3-Gun), Steel Challenge, Shotgun Sports, and Cowboy Action, tuned to your individual biomechanics.',
        img: 'assets/images/track-sports.jpg',
        alt: 'Competitive shooter engaging white steel plates under Range Officer timer',
        specs: [
          { k: 'Disciplines', v: '06 Sanctioned Sports' },
          { k: 'Syllabus', v: '18 Tiered Courses' },
          { k: 'Diagnostics', v: 'Live Shot Timer' },
          { k: 'Tuition', v: '$99 - $250' }
        ],
        bullets: [
          'USPSA & IDPA: 180° stage safety, entries/exits & hit factor',
          'Steel Challenge: 5-plate eye-sprint speed (.22LR or 9mm)',
          'MultiGun (3-Gun): quad-loads, rifle props & dump-box safety',
          'Shotgun Clays & Cowboy Action: lead geometry & clean stages'
        ],
        pageHref: 'shooting-sports.html',
        pageLabel: 'Open 6-Sport Academy',
        bookId: 'sport-uspsa-intro',
        bookLabel: 'Reserve Intro to USPSA ($99)'
      }
    ];

    const imgEl = document.getElementById('dossier-img');
    const tagEl = document.getElementById('dossier-tag');
    const specsEl = document.getElementById('dossier-specs');
    const titleEl = document.getElementById('dossier-title');
    const descEl = document.getElementById('dossier-desc');
    const bulletsEl = document.getElementById('dossier-bullets');
    const linkEl = document.getElementById('dossier-page-link');
    const bookEl = document.getElementById('dossier-book-btn');

    function renderDossier(idx) {
      const d = DOSSIER_DATA[idx] || DOSSIER_DATA[0];
      navBtns.forEach(function (b, i) {
        const active = i === idx;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });

      const applyContent = function () {
        if (imgEl) {
          imgEl.src = d.img;
          imgEl.alt = d.alt;
        }
        if (tagEl) tagEl.textContent = d.tag;
        if (titleEl) titleEl.textContent = d.title;
        if (descEl) descEl.textContent = d.desc;
        if (specsEl) {
          specsEl.innerHTML = d.specs
            .map(function (s) {
              return '<div class="dossier-spec"><span>' + s.k + '</span><strong>' + s.v + '</strong></div>';
            })
            .join('');
        }
        if (bulletsEl) {
          bulletsEl.innerHTML = d.bullets
            .map(function (item) { return '<li>' + item + '</li>'; })
            .join('');
        }
        if (linkEl) {
          linkEl.href = d.pageHref;
          linkEl.textContent = d.pageLabel + ' ->';
        }
        if (bookEl) {
          bookEl.setAttribute('data-book-course', d.bookId);
          bookEl.textContent = d.bookLabel;
        }
      };

      if (typeof window.gsap !== 'undefined') {
        window.gsap.to(stageEl, {
          opacity: 0.35,
          duration: 0.12,
          onComplete: function () {
            applyContent();
            window.gsap.to(stageEl, { opacity: 1, duration: 0.28, ease: 'power2.out' });
          }
        });
      } else {
        applyContent();
      }
    }

    navBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const idx = Number(btn.getAttribute('data-dossier-idx')) || 0;
        renderDossier(idx);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 4. 60fps HTML5 Canvas Ballistic HUD & 5-Plate Shot-Timer Dry-Fire Lab
  // --------------------------------------------------------------------------
  function initBallisticHudCanvas() {
    const canvas = document.getElementById('gtg-ballistic-canvas');
    const viewport = document.getElementById('gtg-hud-viewport');
    if (!canvas || !viewport) return;

    const ctx = canvas.getContext('2d');
    const elTimer = document.getElementById('hud-val-timer');
    const elSplit = document.getElementById('hud-val-split');
    const elPlates = document.getElementById('hud-val-plates');
    const elFactor = document.getElementById('hud-val-factor');
    const elStatusText = document.getElementById('hud-status-text');
    const elStatusLed = document.getElementById('hud-status-led');
    const elHint = document.getElementById('hud-drill-hint');
    const btnStartDrill = document.getElementById('hud-start-drill');

    let width = 640;
    let height = 420;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // 5 Steel Challenge Plates (Normalized 0..1 coordinates — Smoke & Hope layout)
    const plates = [
      { id: 'P1', nx: 0.18, ny: 0.44, r: 23, isStop: false, hit: false, flash: 0 },
      { id: 'P2', nx: 0.34, ny: 0.36, r: 21, isStop: false, hit: false, flash: 0 },
      { id: 'STOP', nx: 0.50, ny: 0.48, r: 19, isStop: true, hit: false, flash: 0 },
      { id: 'P3', nx: 0.66, ny: 0.36, r: 21, isStop: false, hit: false, flash: 0 },
      { id: 'P4', nx: 0.82, ny: 0.44, r: 23, isStop: false, hit: false, flash: 0 }
    ];

    const pointer = { x: 0.5, y: 0.48, tx: 0.5, ty: 0.48, active: false };
    const ripples = [];
    const waveHistory = new Array(96).fill(0);
    let acousticEnergy = 0;

    // Drill state: 'ambient' | 'standby' | 'live' | 'complete'
    const drill = {
      mode: 'ambient',
      beepTime: 0,
      lastHitTime: 0,
      bestSplit: null,
      hitsCount: 0,
      standbyTimer: null
    };

    function playTimerBeep(freq, durMs) {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        if (!window.__gtgAudioCtx) window.__gtgAudioCtx = new AudioCtx();
        const actx = window.__gtgAudioCtx;
        if (actx.state === 'suspended') actx.resume();
        const osc = actx.createOscillator();
        const gain = actx.createGain();
        osc.type = 'square';
        osc.frequency.value = freq || 2750;
        gain.gain.setValueAtTime(0.055, actx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + (durMs || 140) / 1000);
        osc.connect(gain);
        gain.connect(actx.destination);
        osc.start();
        osc.stop(actx.currentTime + (durMs || 140) / 1000);
      } catch (e) {
        // Silent if browser blocks audio
      }
    }

    function resize() {
      const rect = viewport.getBoundingClientRect();
      width = Math.max(300, rect.width);
      height = Math.max(200, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    function startDrill() {
      if (drill.standbyTimer) clearTimeout(drill.standbyTimer);
      plates.forEach(function (p) { p.hit = false; p.flash = 0; });
      drill.mode = 'standby';
      drill.hitsCount = 0;
      drill.bestSplit = null;
      viewport.classList.add('drill-active');

      if (elStatusText) elStatusText.textContent = 'RO: SHOOTER MAKE READY... STANDBY';
      if (elStatusLed) elStatusLed.classList.remove('ready');
      if (elTimer) elTimer.textContent = '0.00s';
      if (elSplit) elSplit.textContent = '--';
      if (elPlates) elPlates.textContent = '0 / 5';
      if (elFactor) elFactor.textContent = 'WAIT';
      if (elHint) elHint.textContent = 'Hold steady for the shot-timer signal, then hit P1-P4 and finish on the orange STOP plate.';
      if (btnStartDrill) btnStartDrill.textContent = 'Reset Drill';

      const delay = 850 + Math.random() * 550;
      drill.standbyTimer = setTimeout(function () {
        drill.mode = 'live';
        drill.beepTime = performance.now();
        drill.lastHitTime = drill.beepTime;
        acousticEnergy = 1.0;
        playTimerBeep(2800, 160);
        if (elStatusText) elStatusText.textContent = 'BEEP // ENGAGE 4 WHITE + ORANGE STOP';
        if (elStatusLed) elStatusLed.classList.add('ready');
      }, delay);
    }

    if (btnStartDrill) {
      btnStartDrill.addEventListener('click', startDrill);
    }

    viewport.addEventListener('mousemove', function (e) {
      const r = viewport.getBoundingClientRect();
      pointer.tx = Math.max(0.04, Math.min(0.96, (e.clientX - r.left) / r.width));
      pointer.ty = Math.max(0.05, Math.min(0.90, (e.clientY - r.top) / r.height));
      pointer.active = true;
    });

    viewport.addEventListener('mouseleave', function () {
      pointer.active = false;
    });

    viewport.addEventListener('click', function (e) {
      const r = viewport.getBoundingClientRect();
      const cx = e.clientX - r.left;
      const cy = e.clientY - r.top;
      pointer.tx = cx / width;
      pointer.ty = cy / height;

      // Recoil kick & acoustic spike
      acousticEnergy = 0.95;
      ripples.push({ x: cx, y: cy, rad: 4, alpha: 1, hit: false });

      if (drill.mode === 'standby') {
        if (elHint) elHint.textContent = 'False start before buzzer! Click Reset Drill to re-stage.';
        return;
      }

      const now = performance.now();

      // Check plate hit
      let hitPlate = null;
      for (let i = 0; i < plates.length; i++) {
        const p = plates[i];
        const px = p.nx * width;
        const py = p.ny * height;
        const dist = Math.hypot(cx - px, cy - py);
        if (dist <= p.r + 10) {
          hitPlate = p;
          break;
        }
      }

      if (!hitPlate) {
        playTimerBeep(420, 45);
        return;
      }

      hitPlate.flash = 1.0;
      ripples[ripples.length - 1].hit = true;
      playTimerBeep(1680, 55);

      // If user clicks a plate in ambient mode, automatically track casual split telemetry!
      if (drill.mode === 'ambient') {
        if (drill.lastHitTime > 0) {
          const splitSec = (now - drill.lastHitTime) / 1000;
          if (splitSec < 4.0 && elSplit) elSplit.textContent = splitSec.toFixed(2) + 's';
        }
        drill.lastHitTime = now;
        hitPlate.hit = !hitPlate.hit;
        const count = plates.filter(function (p) { return p.hit; }).length;
        if (elPlates) elPlates.textContent = count + ' / 5';
        if (elHint) elHint.textContent = 'Steel impact registered (' + hitPlate.id + '). Click "Run 5-Plate Drill" for timed SCSA scoring.';
        return;
      }

      if (drill.mode === 'live') {
        const elapsed = (now - drill.beepTime) / 1000;
        const split = (now - drill.lastHitTime) / 1000;
        drill.lastHitTime = now;

        if (!hitPlate.hit) {
          hitPlate.hit = true;
          drill.hitsCount += 1;
        }

        if (drill.hitsCount > 1 && (drill.bestSplit === null || split < drill.bestSplit)) {
          drill.bestSplit = split;
        }

        if (elTimer) elTimer.textContent = elapsed.toFixed(2) + 's';
        if (elSplit) elSplit.textContent = (drill.bestSplit || split).toFixed(2) + 's';
        if (elPlates) elPlates.textContent = drill.hitsCount + ' / 5';

        // Finish condition: STOP plate hit after the 4 white plates, or all 5 plates hit
        if (hitPlate.isStop && drill.hitsCount < 5) {
          // Stop plate hit early -> 3.0s miss penalty per unhit plate (authentic SCSA rule!)
          const missed = 5 - drill.hitsCount;
          const totalWithPen = elapsed + missed * 3.0;
          drill.mode = 'complete';
          viewport.classList.remove('drill-active');
          if (elTimer) elTimer.textContent = totalWithPen.toFixed(2) + 's';
          if (elFactor) elFactor.textContent = '+' + (missed * 3) + 's PEN';
          if (elStatusText) elStatusText.textContent = 'STOP PLATE EARLY // +' + (missed * 3) + '.00s SCSA PENALTY';
          if (elHint) elHint.textContent = 'Hit all 4 white plates BEFORE the orange Stop Plate! Book STL-101 ($99) to master plate sequences.';
        } else if (drill.hitsCount === 5) {
          drill.mode = 'complete';
          viewport.classList.remove('drill-active');
          const hf = (25 / Math.max(elapsed, 0.8)).toFixed(2);
          if (elFactor) elFactor.textContent = hf + ' HF';
          if (elStatusText) elStatusText.textContent = 'CLEAN STRING // ' + elapsed.toFixed(2) + 's (' + hf + ' HF)';
          if (elHint) {
            elHint.textContent = elapsed < 2.6
              ? 'Master-pace eye speed! Check out Steel Challenge Skills & Drills ($125) or USPSA ($99).'
              : 'Clean 5-for-5 run! Try our zero-ammo Laser Lab ($99) or Intro to Steel Challenge ($99).';
          }
        }
      }
    });

    // 60fps Render Loop
    let t = 0;
    function renderFrame() {
      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Update live timer readout during active string
      if (drill.mode === 'live' && elTimer) {
        const cur = (performance.now() - drill.beepTime) / 1000;
        elTimer.textContent = cur.toFixed(2) + 's';
      }

      // Auto gentle patrol motion when cursor isn't inside viewport
      if (!pointer.active && drill.mode === 'ambient') {
        pointer.tx = 0.5 + Math.sin(t * 0.65) * 0.24;
        pointer.ty = 0.43 + Math.cos(t * 0.9) * 0.08;
      }
      pointer.x += (pointer.tx - pointer.x) * 0.14;
      pointer.y += (pointer.ty - pointer.y) * 0.14;

      // 1. Subtle Optical Stadia Framing Grid
      ctx.strokeStyle = 'rgba(244, 243, 239, 0.10)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.5);
      ctx.lineTo(width, height * 0.5);
      ctx.moveTo(width * 0.5, 0);
      ctx.lineTo(width * 0.5, height - 42);
      ctx.stroke();

      // 2. Render 5 SCSA Steel Challenge Target Plates
      plates.forEach(function (p) {
        const px = p.nx * width;
        const py = p.ny * height;
        if (p.flash > 0) p.flash = Math.max(0, p.flash - 0.045);

        // Post stand
        ctx.strokeStyle = 'rgba(244, 243, 239, 0.24)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py + p.r);
        ctx.lineTo(px, py + p.r + 36);
        ctx.stroke();

        // Plate disc
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        if (p.isStop) {
          ctx.fillStyle = p.hit ? 'rgba(255, 77, 0, 0.32)' : 'rgba(255, 77, 0, 0.86)';
          ctx.strokeStyle = '#FF4D00';
        } else {
          ctx.fillStyle = p.hit ? 'rgba(34, 197, 94, 0.25)' : 'rgba(244, 243, 239, 0.85)';
          ctx.strokeStyle = p.hit ? '#22C55E' : '#FFFFFF';
        }
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();

        // Impact flash halo
        if (p.flash > 0) {
          ctx.beginPath();
          ctx.arc(px, py, p.r + (1 - p.flash) * 20, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 77, 0, ' + p.flash.toFixed(2) + ')';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        // Plate ID micro-label
        ctx.font = '600 9px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = p.hit ? '#F4F3EF' : (p.isStop ? '#FFFFFF' : '#090A0C');
        ctx.fillText(p.hit ? 'HIT' : p.id, px, py);
      });

      // 3. Impact Shockwave Ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.rad += 2.2;
        rp.alpha -= 0.045;
        if (rp.alpha <= 0) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.rad, 0, Math.PI * 2);
        ctx.strokeStyle = rp.hit
          ? 'rgba(34, 197, 94, ' + rp.alpha.toFixed(2) + ')'
          : 'rgba(255, 77, 0, ' + rp.alpha.toFixed(2) + ')';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // 4. Precision Tracking Optical Reticle
      const rx = pointer.x * width;
      const ry = pointer.y * height;

      ctx.strokeStyle = 'rgba(244, 243, 239, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      // Stadia ticks around reticle
      ctx.moveTo(rx - 26, ry);
      ctx.lineTo(rx - 9, ry);
      ctx.moveTo(rx + 9, ry);
      ctx.lineTo(rx + 26, ry);
      ctx.moveTo(rx, ry - 26);
      ctx.lineTo(rx, ry - 9);
      ctx.moveTo(rx, ry + 9);
      ctx.lineTo(rx, ry + 26);
      ctx.stroke();

      // Center vermilion emitter dot
      ctx.fillStyle = '#FF4D00';
      ctx.fillRect(rx - 2, ry - 2, 4, 4);

      // Live mil-radian coordinate tag beside reticle
      const milX = ((pointer.x - 0.5) * 10).toFixed(1);
      const milY = ((0.5 - pointer.y) * 6).toFixed(1);
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(244, 243, 239, 0.82)';
      ctx.fillText((milX >= 0 ? '+' : '') + milX + ' / ' + (milY >= 0 ? '+' : '') + milY + ' MIL', rx + 14, ry - 12);

      // 5. Bottom Acoustic / Shot-Timer Oscilloscope Strip
      acousticEnergy *= 0.88;
      const sample = (Math.sin(t * 24) * 0.3 + (Math.random() - 0.5) * 0.5) * (2.5 + acousticEnergy * 24);
      waveHistory.push(sample);
      if (waveHistory.length > 96) waveHistory.shift();

      const stripTop = height - 40;
      ctx.fillStyle = 'rgba(9, 10, 12, 0.78)';
      ctx.fillRect(0, stripTop, width, 40);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.beginPath();
      ctx.moveTo(0, stripTop);
      ctx.lineTo(width, stripTop);
      ctx.stroke();

      ctx.font = '500 9px "IBM Plex Mono", monospace';
      ctx.fillStyle = '#9CA3AF';
      ctx.fillText('ACOUSTIC // SHOT-TIMER TRACE', 12, stripTop + 13);

      ctx.beginPath();
      const waveLeft = 190;
      const waveW = Math.max(80, width - waveLeft - 16);
      for (let i = 0; i < waveHistory.length; i++) {
        const wx = waveLeft + (i / (waveHistory.length - 1)) * waveW;
        const wy = stripTop + 21 + waveHistory[i];
        if (i === 0) ctx.moveTo(wx, wy);
        else ctx.lineTo(wx, wy);
      }
      ctx.strokeStyle = acousticEnergy > 0.15 ? '#FF4D00' : 'rgba(244, 243, 239, 0.55)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      requestAnimationFrame(renderFrame);
    }

    requestAnimationFrame(renderFrame);
  }

  // --------------------------------------------------------------------------
  // 5. Subtle Neutral Hero Range-Arc & Registration Crosshair Backdrop Canvas
  // --------------------------------------------------------------------------
  function initNeutralAmbientCanvas() {
    const canvas = document.getElementById('gtg-ambient-canvas');
    if (!canvas || !canvas.parentElement) return;
    const hero = canvas.parentElement;
    const ctx = canvas.getContext('2d');
    let w = 1200;
    let h = 720;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    const mouse = { x: 0.65, y: 0.45, tx: 0.65, ty: 0.45 };

    function resize() {
      const r = hero.getBoundingClientRect();
      w = Math.max(320, r.width);
      h = Math.max(320, r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);

    hero.addEventListener('mousemove', function (e) {
      const r = hero.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / w;
      mouse.ty = (e.clientY - r.top) / h;
    });

    let phase = 0;
    function draw() {
      phase += 0.008;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;

      ctx.clearRect(0, 0, w, h);

      // Subtle architectural range elevation arcs anchored right-center
      const cx = w * 0.74 + (mouse.x - 0.5) * 26;
      const cy = h * 0.52 + (mouse.y - 0.5) * 18;
      const radii = [170, 290, 420, 560];

      ctx.strokeStyle = 'rgba(20, 21, 23, 0.055)';
      ctx.lineWidth = 1;
      radii.forEach(function (rad, idx) {
        ctx.beginPath();
        const drift = Math.sin(phase + idx * 0.7) * 0.04;
        ctx.arc(cx, cy, rad, -Math.PI * 0.72 + drift, Math.PI * 0.72 + drift);
        ctx.stroke();
      });

      // Delicate blueprint registration '+' ticks across neutral field
      ctx.strokeStyle = 'rgba(20, 21, 23, 0.11)';
      const stepX = Math.max(180, Math.floor(w / 6));
      const stepY = 180;
      for (let gx = stepX; gx < w; gx += stepX) {
        for (let gy = 140; gy < h; gy += stepY) {
          const ox = gx + (mouse.x - 0.5) * 8;
          const oy = gy + (mouse.y - 0.5) * 6;
          ctx.beginPath();
          ctx.moveTo(ox - 4, oy);
          ctx.lineTo(ox + 4, oy);
          ctx.moveTo(ox, oy - 4);
          ctx.lineTo(ox, oy + 4);
          ctx.stroke();
        }
      }

      requestAnimationFrame(draw);
    }

    requestAnimationFrame(draw);
  }

  document.addEventListener('DOMContentLoaded', function () {
    initTelemetryClock();
    initScrollAndChoreography();
    initTrackDossier();
    initBallisticHudCanvas();
    initNeutralAmbientCanvas();
  });
})();
