/* ==========================================================================
   GUN TRAINING GROUP // SWISS LEDGER CATALOG & RANGE PASS DRAWER CONTROLLER
   ========================================================================== */

(function () {
  'use strict';

  const courses = window.GTG_COURSES || [];
  const hubs = window.GTG_HUBS || [];

  const state = {
    city: 'all',
    track: 'all',
    sport: 'all',
    level: 'all',
    search: '',
    sort: 'featured',
    viewMode: 'ledger', // 'ledger' | 'grid'
    bookingCourseId: courses[0] ? courses[0].id : '',
    bookingCity: 'chicago',
    bookingStep: 1
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatCurrency(num) {
    const val = Number(num) || 0;
    return Number.isInteger(val) ? '$' + val : '$' + val.toFixed(2);
  }

  function getHubById(id) {
    return hubs.find(function (h) { return h.id === id; }) || hubs[0];
  }

  function getCourseById(id) {
    return courses.find(function (c) { return c.id === id; }) || courses[0];
  }

  function getDefaultDateString(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + (daysAhead || 3));
    return d.toISOString().split('T')[0];
  }

  // --------------------------------------------------------------------------
  // 1. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  function initMobileNav() {
    const toggle = document.querySelector('[data-mobile-toggle]');
    const drawer = document.querySelector('[data-mobile-drawer]');
    if (!toggle || !drawer) return;

    toggle.addEventListener('click', function () {
      const isOpen = drawer.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  // --------------------------------------------------------------------------
  // 2. Renderers: Swiss Ledger Row & Shared 1px Spec Card
  // --------------------------------------------------------------------------
  function renderLedgerRow(course) {
    const discipline =
      course.track === 'shooting-sports'
        ? 'SPORTS // ' + course.subCategory
        : course.trackLabel.toUpperCase();

    const highlightsHtml = (course.highlights || [])
      .map(function (h) {
        return '<li style="font-size:0.84rem;margin-bottom:0.3rem;"><strong style="color:var(--signal);font-family:var(--font-mono);">+</strong> ' + escapeHtml(h) + '</li>';
      })
      .join('');

    return (
      '<article class="ledger-row" data-ledger-row="' + escapeHtml(course.id) + '">' +
        '<div class="ledger-row__main" data-toggle-ledger="' + escapeHtml(course.id) + '">' +
          '<div class="ledger-code">' + escapeHtml(course.code) + '</div>' +
          '<div class="ledger-title">' +
            '<span>' + escapeHtml(course.title) + '</span>' +
            '<span class="ledger-expand-hint">[+ BRIEF]</span>' +
          '</div>' +
          '<div class="ledger-meta">' + escapeHtml(discipline) + '</div>' +
          '<div class="ledger-meta">' + escapeHtml(course.rangeSpec || 'LIVE BAY') + ' &middot; ' + escapeHtml(course.ammoSpec || 'STD') + '</div>' +
          '<div class="ledger-meta">' + escapeHtml(course.durationText) + '</div>' +
          '<div class="ledger-price">' + escapeHtml(course.priceDisplay) + '</div>' +
          '<div style="text-align:right;">' +
            '<button type="button" class="btn btn-primary btn-sm" data-book-course="' + escapeHtml(course.id) + '">Reserve &rarr;</button>' +
          '</div>' +
        '</div>' +
        '<div class="ledger-row__drawer">' +
          '<div>' +
            '<p style="font-size:0.9rem;color:var(--text-body);margin-bottom:0.65rem;">' + escapeHtml(course.summary) + '</p>' +
            '<div style="font-family:var(--font-mono);font-size:0.74rem;color:var(--text-muted);">GEAR / PREREQUISITE: <strong style="color:var(--text-strong);">' + escapeHtml(course.requirements) + '</strong></div>' +
          '</div>' +
          '<ul style="list-style:none;padding:0;margin:0;">' + highlightsHtml + '</ul>' +
        '</div>' +
      '</article>'
    );
  }

  function renderCourseCard(course) {
    const levelClass =
      course.level === 'intro'
        ? 'badge--intro'
        : course.level === 'advanced'
        ? 'badge--advanced'
        : 'badge--intermediate';

    const badgeTitle =
      course.track === 'shooting-sports'
        ? course.subCategory
        : course.trackLabel;

    const highlightsHtml = (course.highlights || [])
      .map(function (h) {
        return '<li><span>+</span> ' + escapeHtml(h) + '</li>';
      })
      .join('');

    return (
      '<article class="course-card" data-course-id="' + escapeHtml(course.id) + '">' +
        '<div class="course-card__top">' +
          '<span class="badge">' + escapeHtml(course.code) + ' // ' + escapeHtml(badgeTitle) + '</span>' +
          '<span class="badge ' + levelClass + '">' + escapeHtml(course.levelLabel) + '</span>' +
        '</div>' +
        '<h3 class="course-card__title">' + escapeHtml(course.title) + '</h3>' +
        '<p class="course-card__desc">' + escapeHtml(course.summary) + '</p>' +
        '<div class="course-card__meta">' +
          '<span>' + escapeHtml(course.durationText) + '</span>' +
          '<span>' + escapeHtml(course.rangeSpec || '1:1 BAY') + '</span>' +
          '<span>' + escapeHtml(course.ammoSpec || '4 HUBS') + '</span>' +
        '</div>' +
        '<ul class="course-card__highlights">' + highlightsHtml + '</ul>' +
        '<div class="course-card__bottom">' +
          '<div class="course-price">' +
            escapeHtml(course.priceDisplay) +
            '<small>per shooter // 1:1 or group</small>' +
          '</div>' +
          '<button type="button" class="btn btn-primary btn-sm" data-book-course="' + escapeHtml(course.id) + '">' +
            'Reserve &rarr;' +
          '</button>' +
        '</div>' +
      '</article>'
    );
  }

  // --------------------------------------------------------------------------
  // 3. Master Interactive Course Explorer (Ledger + Spec Grid)
  // --------------------------------------------------------------------------
  function initMasterCatalog() {
    const container = document.getElementById('courses-catalog-grid');
    if (!container) return;

    if (container.getAttribute('data-default-view') === 'grid') {
      state.viewMode = 'grid';
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('city')) state.city = params.get('city');
    if (params.get('track')) state.track = params.get('track');
    if (params.get('sport')) {
      state.track = 'shooting-sports';
      state.sport = params.get('sport');
    }
    if (params.get('level')) state.level = params.get('level');
    if (params.get('q')) state.search = params.get('q');

    const cityTabs = document.querySelectorAll('[data-city-filter]');
    const catPills = document.querySelectorAll('[data-track-filter]');
    const sportBar = document.getElementById('sub-sports-bar');
    const sportChips = document.querySelectorAll('[data-sport-filter]');
    const searchInput = document.getElementById('catalog-search');
    const levelSelect = document.getElementById('catalog-level');
    const sortSelect = document.getElementById('catalog-sort');
    const viewBtns = document.querySelectorAll('[data-view-mode]');
    const countEl = document.getElementById('catalog-count');
    const hoursBanner = document.getElementById('active-hub-hours');

    if (searchInput && state.search) searchInput.value = state.search;
    if (levelSelect && state.level !== 'all') levelSelect.value = state.level;

    function syncControlsUI() {
      cityTabs.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-city-filter') === state.city);
      });
      catPills.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-track-filter') === state.track);
      });
      viewBtns.forEach(function (btn) {
        btn.classList.toggle('active', btn.getAttribute('data-view-mode') === state.viewMode);
      });
      if (sportBar) {
        sportBar.classList.toggle('visible', state.track === 'shooting-sports');
      }
      sportChips.forEach(function (chip) {
        chip.classList.toggle('active', chip.getAttribute('data-sport-filter') === state.sport);
      });

      if (hoursBanner) {
        if (state.city === 'all') {
          hoursBanner.textContent = 'BAYS ONLINE // CHI · DAL · MKE · HOU';
        } else {
          const hub = getHubById(state.city);
          hoursBanner.textContent = hub.code + ' // ' + hub.name.toUpperCase() + ' · ' + hub.hoursShort;
          state.bookingCity = hub.id;
        }
      }
    }

    function applyFiltersAndRender() {
      syncControlsUI();

      const q = state.search.trim().toLowerCase();
      let filtered = courses.filter(function (c) {
        if (state.track !== 'all' && c.track !== state.track) return false;
        if (state.track === 'shooting-sports' && state.sport !== 'all' && c.subCategory !== state.sport) return false;
        if (state.level !== 'all' && c.level !== state.level) return false;
        if (q) {
          const hay = (c.title + ' ' + c.summary + ' ' + c.subCategory + ' ' + c.trackLabel + ' ' + c.code).toLowerCase();
          if (hay.indexOf(q) === -1) return false;
        }
        return true;
      });

      if (state.sort === 'price-asc') {
        filtered.sort(function (a, b) { return a.price - b.price; });
      } else if (state.sort === 'price-desc') {
        filtered.sort(function (a, b) { return b.price - a.price; });
      } else if (state.sort === 'duration-asc') {
        filtered.sort(function (a, b) { return a.durationHours - b.durationHours || a.price - b.price; });
      } else {
        filtered.sort(function (a, b) {
          if (a.featured !== b.featured) return a.featured ? -1 : 1;
          return 0;
        });
      }

      const isPreviewOnly = container.getAttribute('data-preview-limit') &&
        state.track === 'all' &&
        state.level === 'all' &&
        !q &&
        !container.hasAttribute('data-expanded');

      const totalMatches = filtered.length;
      const displayList = isPreviewOnly
        ? filtered.slice(0, Number(container.getAttribute('data-preview-limit')) || 10)
        : filtered;

      if (countEl) {
        countEl.textContent = displayList.length + ' / ' + totalMatches + ' COURSES';
      }

      const expandWrap = document.getElementById('catalog-expand-wrap');
      if (expandWrap) {
        expandWrap.style.display = isPreviewOnly && totalMatches > displayList.length ? 'flex' : 'none';
      }

      if (displayList.length === 0) {
        container.className = '';
        container.innerHTML =
          '<div class="empty-catalog">' +
            '<h3>Zero courses match current filter</h3>' +
            '<p>Clear your keyword filter or switch training discipline.</p>' +
            '<button type="button" class="btn btn-outline btn-sm" id="reset-catalog-btn">Reset Ledger Filters</button>' +
          '</div>';
        const resetBtn = document.getElementById('reset-catalog-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            state.track = 'all';
            state.sport = 'all';
            state.level = 'all';
            state.search = '';
            if (searchInput) searchInput.value = '';
            if (levelSelect) levelSelect.value = 'all';
            applyFiltersAndRender();
          });
        }
        return;
      }

      if (state.viewMode === 'ledger') {
        container.className = 'ledger-container';
        const headerHtml =
          '<div class="ledger-header">' +
            '<div>CODE</div>' +
            '<div>COURSE &amp; SYLLABUS</div>' +
            '<div>DISCIPLINE</div>' +
            '<div>BAY &amp; ROUND SPEC</div>' +
            '<div>TIME</div>' +
            '<div>TUITION</div>' +
            '<div style="text-align:right;">ACTION</div>' +
          '</div>';
        container.innerHTML = headerHtml + displayList.map(renderLedgerRow).join('');
      } else {
        container.className = 'courses-grid';
        container.innerHTML = displayList.map(renderCourseCard).join('');
      }

      if (typeof window.gsap !== 'undefined') {
        const items = container.querySelectorAll('.ledger-row, .course-card');
        window.gsap.fromTo(
          items,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.26, stagger: 0.018, ease: 'power2.out', clearProps: 'transform' }
        );
      }
      if (typeof window.ScrollTrigger !== 'undefined') {
        window.ScrollTrigger.refresh();
      }
    }

    // Inline row expand handler in Ledger View
    container.addEventListener('click', function (e) {
      if (e.target.closest('[data-book-course]')) return;
      const mainRow = e.target.closest('[data-toggle-ledger]');
      if (!mainRow) return;
      const article = mainRow.closest('.ledger-row');
      if (article) {
        const open = article.classList.toggle('expanded');
        const hint = article.querySelector('.ledger-expand-hint');
        if (hint) hint.textContent = open ? '[- CLOSE]' : '[+ BRIEF]';
      }
    });

    cityTabs.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.city = btn.getAttribute('data-city-filter');
        applyFiltersAndRender();
      });
    });

    catPills.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.track = btn.getAttribute('data-track-filter');
        if (state.track !== 'shooting-sports') state.sport = 'all';
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();
      });
    });

    sportChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        state.sport = chip.getAttribute('data-sport-filter');
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();
      });
    });

    viewBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.viewMode = btn.getAttribute('data-view-mode');
        applyFiltersAndRender();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', function () {
        state.search = searchInput.value;
        applyFiltersAndRender();
      });
    }

    if (levelSelect) {
      levelSelect.addEventListener('change', function () {
        state.level = levelSelect.value;
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', function () {
        state.sort = sortSelect.value;
        applyFiltersAndRender();
      });
    }

    const expandBtn = document.getElementById('expand-all-courses-btn');
    if (expandBtn) {
      expandBtn.addEventListener('click', function () {
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();
      });
    }

    const finderForm = document.getElementById('hero-quick-finder');
    if (finderForm) {
      finderForm.addEventListener('submit', function (e) {
        e.preventDefault();
        const cityVal = document.getElementById('finder-city').value;
        const trackVal = document.getElementById('finder-track').value;
        const levelVal = document.getElementById('finder-level').value;

        state.city = cityVal;
        state.track = trackVal;
        state.level = levelVal;
        state.sport = 'all';
        if (levelSelect) levelSelect.value = levelVal;
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();

        const catSection = document.getElementById('catalog');
        if (catSection) catSection.scrollIntoView({ behavior: 'smooth' });
      });
    }

    document.querySelectorAll('[data-select-hub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const hubId = btn.getAttribute('data-select-hub');
        state.city = hubId;
        state.bookingCity = hubId;
        container.setAttribute('data-expanded', 'true');
        applyFiltersAndRender();
        const catSection = document.getElementById('catalog');
        if (catSection) catSection.scrollIntoView({ behavior: 'smooth' });
      });
    });

    applyFiltersAndRender();
  }

  // --------------------------------------------------------------------------
  // 4. Subpage Dedicated Track Grids ([data-track-grid])
  // --------------------------------------------------------------------------
  function initTrackSubpageGrids() {
    document.querySelectorAll('[data-track-grid]').forEach(function (el) {
      const tracksAttr = el.getAttribute('data-track-grid') || '';
      const sportAttr = el.getAttribute('data-sport-subset') || '';
      const allowedTracks = tracksAttr.split(',').map(function (s) { return s.trim(); });

      const subset = courses.filter(function (c) {
        if (allowedTracks.indexOf(c.track) === -1) return false;
        if (sportAttr && c.subCategory !== sportAttr) return false;
        return true;
      });

      el.innerHTML = subset.map(renderCourseCard).join('');
    });
  }

  // --------------------------------------------------------------------------
  // 5. Slide-Over Range Pass Command Drawer (3-Step Reservation)
  // --------------------------------------------------------------------------
  function buildBookingDrawer() {
    if (document.getElementById('gtg-booking-backdrop')) return;

    const courseOptionsHtml = courses
      .map(function (c) {
        return (
          '<option value="' + escapeHtml(c.id) + '">' +
            escapeHtml(c.code) + ' // ' + escapeHtml(c.title) + ' (' + escapeHtml(c.priceDisplay) + ' · ' + escapeHtml(c.durationText) + ')' +
          '</option>'
        );
      })
      .join('');

    const hubOptionsHtml = hubs
      .map(function (h) {
        return '<option value="' + escapeHtml(h.id) + '">' + escapeHtml(h.code) + ' // ' + escapeHtml(h.name) + ' (' + escapeHtml(h.hoursShort) + ')</option>';
      })
      .join('');

    const wrapper = document.createElement('div');
    wrapper.className = 'drawer-backdrop';
    wrapper.id = 'gtg-booking-backdrop';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-labelledby', 'booking-modal-title');

    wrapper.innerHTML =
      '<div class="booking-drawer">' +
        '<div class="booking-drawer__header">' +
          '<div>' +
            '<span class="spec-kicker" style="color:var(--ink-600);margin-bottom:0.45rem;">RANGE DISPATCH // SESSION RESERVATION</span>' +
            '<h3 id="booking-modal-title">Assign Bay &amp; Instructor</h3>' +
            '<div id="booking-modal-subtitle" style="font-family:var(--font-mono);font-size:0.75rem;color:var(--ink-500);">1:1 OR PRIVATE SQUAD</div>' +
          '</div>' +
          '<button type="button" class="modal-close-btn" id="booking-close-btn" aria-label="Close booking drawer">&times;</button>' +
        '</div>' +
        '<div class="booking-steps-bar">' +
          '<div class="booking-step-indicator active" data-step-ind="1">01 // BAY &amp; DATE</div>' +
          '<div class="booking-step-indicator" data-step-ind="2">02 // ROSTER</div>' +
          '<div class="booking-step-indicator" data-step-ind="3">03 // RANGE PASS</div>' +
        '</div>' +
        '<div class="booking-drawer__body">' +
          '<form id="gtg-booking-form" novalidate>' +
            '<div class="booking-step-pane active" data-step-pane="1">' +
              '<div class="form-grid">' +
                '<div class="form-group form-group--full">' +
                  '<label for="bk-course">Course Syllabus *</label>' +
                  '<select id="bk-course" required>' + courseOptionsHtml + '</select>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-city">Regional Hub *</label>' +
                  '<select id="bk-city" required>' + hubOptionsHtml + '</select>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-guests">Roster Size *</label>' +
                  '<select id="bk-guests">' +
                    '<option value="1">1 Shooter (1:1 Private Coach)</option>' +
                    '<option value="2">2 Shooters (Partner / Guardian)</option>' +
                    '<option value="3">3 Shooters (Private Squad)</option>' +
                    '<option value="4">4 Shooters (Corporate / Team)</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-date">Requested Date *</label>' +
                  '<input type="date" id="bk-date" required />' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-time">Bay Block *</label>' +
                  '<select id="bk-time">' +
                    '<option value="09:00">09:00 Morning Block</option>' +
                    '<option value="13:00">13:00 Afternoon Block</option>' +
                    '<option value="17:30">17:30 Evening Block</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<div class="receipt-box" id="bk-live-summary"></div>' +
              '<div style="display:flex;justify-content:flex-end;">' +
                '<button type="button" class="btn btn-primary" id="bk-next-to-2">Proceed to Shooter Roster &rarr;</button>' +
              '</div>' +
            '</div>' +

            '<div class="booking-step-pane" data-step-pane="2">' +
              '<div class="form-grid">' +
                '<div class="form-group">' +
                  '<label for="bk-name">Full Legal Name *</label>' +
                  '<input type="text" id="bk-name" placeholder="Jordan Taylor" required />' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-phone">Mobile Phone *</label>' +
                  '<input type="tel" id="bk-phone" placeholder="(312) 555-0194" required />' +
                '</div>' +
                '<div class="form-group form-group--full">' +
                  '<label for="bk-email">Email for Range Briefing Packet *</label>' +
                  '<input type="email" id="bk-email" placeholder="jordan@example.com" required />' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-exp">Experience Background</label>' +
                  '<select id="bk-exp">' +
                    '<option value="First-Time Shooter">First-Time Shooter (Zero Rounds Fired)</option>' +
                    '<option value="Novice / Occasional">Occasional Range Visitor</option>' +
                    '<option value="Concealed Carry Holder">Active Carry Permit Holder</option>' +
                    '<option value="Competitive / Tactical">Active Competitor / Tactical</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-group">' +
                  '<label for="bk-gear">Equipment Logistics</label>' +
                  '<select id="bk-gear">' +
                    '<option value="Request Rental / Loaner Rig">Request Rental / Loaner Rig</option>' +
                    '<option value="Bringing Cased Personal Firearm">Bringing Cased Personal Firearm</option>' +
                    '<option value="GTG Optical Laser Hardware">GTG Optical Laser Hardware</option>' +
                  '</select>' +
                '</div>' +
                '<div class="form-group form-group--full">' +
                  '<label for="bk-notes">Notes or On-Site Street Address (Optional)</label>' +
                  '<textarea id="bk-notes" rows="2" placeholder="Left-handed setup, caliber questions, or corporate office address..."></textarea>' +
                '</div>' +
                '<div class="form-group form-group--full">' +
                  '<label class="checkbox-row">' +
                    '<input type="checkbox" id="bk-agree" required />' +
                    '<span>I verify I am legally eligible to receive firearms instruction and agree to follow all Range Safety Officer commands on the line. *</span>' +
                  '</label>' +
                '</div>' +
              '</div>' +
              '<div id="bk-step2-error" style="display:none;color:var(--danger);font-family:var(--font-mono);font-size:0.78rem;font-weight:600;margin:0.8rem 0;">REQUIRED: Complete name, email, phone, and check the safety declaration.</div>' +
              '<div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:1.15rem;">' +
                '<button type="button" class="btn btn-outline" id="bk-back-to-1">&larr; Back</button>' +
                '<button type="submit" class="btn btn-primary">Issue Range Pass &rarr;</button>' +
              '</div>' +
            '</div>' +

            '<div class="booking-step-pane" data-step-pane="3">' +
              '<div style="border-left:3px solid var(--phosphor);padding-left:0.9rem;margin-bottom:1.1rem;">' +
                '<div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--phosphor);font-weight:700;letter-spacing:0.1em;">DISPATCH CONFIRMED // BAY QUEUED</div>' +
                '<h3 style="margin:0.2rem 0 0.3rem;font-size:1.4rem;">Range Pass Issued</h3>' +
                '<p style="color:var(--text-muted);font-size:0.88rem;margin:0;">Your regional coordinator will confirm bay assignment and transmit your Stripe tuition link.</p>' +
              '</div>' +
              '<div class="receipt-box" id="bk-final-receipt"></div>' +
              '<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:0.75rem;">' +
                '<button type="button" class="btn btn-outline btn-sm" onclick="window.print()">Print Range Pass</button>' +
                '<button type="button" class="btn btn-primary btn-sm" id="bk-done-close">Close Drawer</button>' +
              '</div>' +
            '</div>' +
          '</form>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrapper);

    const dateInput = document.getElementById('bk-date');
    const todayStr = new Date().toISOString().split('T')[0];
    dateInput.min = todayStr;
    dateInput.value = getDefaultDateString(3);

    const courseSel = document.getElementById('bk-course');
    const citySel = document.getElementById('bk-city');
    const guestsSel = document.getElementById('bk-guests');

    function updateLiveSummary() {
      const course = getCourseById(courseSel.value);
      const hub = getHubById(citySel.value);
      const count = Number(guestsSel.value) || 1;
      const total = course.price * count;

      document.getElementById('booking-modal-subtitle').textContent =
        course.code + ' // ' + course.durationText + ' · ' + hub.code + ' (' + hub.name + ')';

      document.getElementById('bk-live-summary').innerHTML =
        '<div class="receipt-row"><span>SYLLABUS</span><strong>' + escapeHtml(course.title) + '</strong></div>' +
        '<div class="receipt-row"><span>HUB &amp; HOURS</span><span>' + escapeHtml(hub.name) + ' (' + escapeHtml(hub.hoursShort) + ')</span></div>' +
        '<div class="receipt-row"><span>BAY / AMMO</span><span>' + escapeHtml(course.rangeSpec || 'LIVE') + ' · ' + escapeHtml(course.ammoSpec || 'STD') + '</span></div>' +
        '<div class="receipt-row"><span>PREREQ</span><span>' + escapeHtml(course.requirements) + '</span></div>' +
        '<div class="receipt-row"><span>TUITION (' + count + ')</span><span>' + formatCurrency(total) + '</span></div>';
    }

    courseSel.addEventListener('change', updateLiveSummary);
    citySel.addEventListener('change', updateLiveSummary);
    guestsSel.addEventListener('change', updateLiveSummary);

    function setStep(stepNum) {
      state.bookingStep = stepNum;
      wrapper.querySelectorAll('[data-step-pane]').forEach(function (pane) {
        pane.classList.toggle('active', Number(pane.getAttribute('data-step-pane')) === stepNum);
      });
      wrapper.querySelectorAll('[data-step-ind]').forEach(function (ind) {
        const n = Number(ind.getAttribute('data-step-ind'));
        ind.classList.toggle('active', n === stepNum);
        ind.classList.toggle('done', n < stepNum);
      });
    }

    document.getElementById('bk-next-to-2').addEventListener('click', function () {
      setStep(2);
    });

    document.getElementById('bk-back-to-1').addEventListener('click', function () {
      setStep(1);
    });

    document.getElementById('gtg-booking-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('bk-name').value.trim();
      const email = document.getElementById('bk-email').value.trim();
      const phone = document.getElementById('bk-phone').value.trim();
      const agree = document.getElementById('bk-agree').checked;
      const errEl = document.getElementById('bk-step2-error');

      if (!name || !email || !phone || !agree) {
        errEl.style.display = 'block';
        return;
      }
      errEl.style.display = 'none';

      const course = getCourseById(courseSel.value);
      const hub = getHubById(citySel.value);
      const count = Number(guestsSel.value) || 1;
      const total = course.price * count;
      const refId = 'GTG-' + hub.code + '-' + Math.floor(100000 + Math.random() * 900000);

      document.getElementById('bk-final-receipt').innerHTML =
        '<div class="receipt-row"><span>PASS ID</span><strong style="color:var(--signal);">' + refId + '</strong></div>' +
        '<div class="receipt-row"><span>SHOOTER</span><span>' + escapeHtml(name) + '</span></div>' +
        '<div class="receipt-row"><span>COURSE</span><strong>' + escapeHtml(course.code) + ' // ' + escapeHtml(course.title) + '</strong></div>' +
        '<div class="receipt-row"><span>HUB</span><span>' + escapeHtml(hub.name) + ' (' + escapeHtml(hub.coords) + ')</span></div>' +
        '<div class="receipt-row"><span>BLOCK</span><span>' + escapeHtml(dateInput.value) + ' @ ' + escapeHtml(document.getElementById('bk-time').value) + '</span></div>' +
        '<div class="receipt-row"><span>GEAR</span><span>' + escapeHtml(document.getElementById('bk-gear').value) + '</span></div>' +
        '<div class="receipt-row"><span>DISPATCH DESK</span><span>800-248-4894 · info@guntraininggroup.com</span></div>' +
        '<div class="receipt-row"><span>TOTAL TUITION (' + count + ')</span><span>' + formatCurrency(total) + '</span></div>';

      setStep(3);
    });

    function closeDrawer() {
      wrapper.classList.remove('open');
      document.body.classList.remove('modal-open');
    }

    document.getElementById('booking-close-btn').addEventListener('click', closeDrawer);
    document.getElementById('bk-done-close').addEventListener('click', closeDrawer);
    wrapper.addEventListener('click', function (e) {
      if (e.target === wrapper) closeDrawer();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrapper.classList.contains('open')) closeDrawer();
    });

    window.openGtgBooking = function (courseId, hubId) {
      if (courseId && getCourseById(courseId)) {
        courseSel.value = courseId;
      }
      if (hubId && hubId !== 'all') {
        citySel.value = hubId;
      } else if (state.bookingCity) {
        citySel.value = state.bookingCity;
      }
      setStep(1);
      updateLiveSummary();
      wrapper.classList.add('open');
      document.body.classList.add('modal-open');
    };
  }

  function initGlobalBookingTriggers() {
    buildBookingDrawer();
    document.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-book-course]');
      if (!btn) return;
      e.preventDefault();
      const cid = btn.getAttribute('data-book-course');
      const hid = btn.getAttribute('data-book-hub') || state.city;
      window.openGtgBooking(cid === 'any' ? '' : cid, hid);
    });
  }

  // --------------------------------------------------------------------------
  // 6. FAQs & Registration / Contact Forms
  // --------------------------------------------------------------------------
  function initFaqs() {
    document.querySelectorAll('.faq-trigger').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const item = btn.closest('.faq-item');
        const isOpen = item.classList.toggle('open');
        btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
    });
  }

  function initPortalAndForms() {
    const portalTabs = document.querySelectorAll('[data-portal-tab]');
    const portalPanes = document.querySelectorAll('[data-portal-pane]');

    if (portalTabs.length > 0) {
      function activatePortalTab(tabId) {
        portalTabs.forEach(function (t) {
          t.classList.toggle('active', t.getAttribute('data-portal-tab') === tabId);
        });
        portalPanes.forEach(function (p) {
          p.classList.toggle('active', p.getAttribute('data-portal-pane') === tabId);
        });
      }

      portalTabs.forEach(function (tab) {
        tab.addEventListener('click', function () {
          activatePortalTab(tab.getAttribute('data-portal-tab'));
        });
      });

      const params = new URLSearchParams(window.location.search);
      const hash = window.location.hash.replace('#', '');
      const initialTab = params.get('tab') || hash;
      if (initialTab === 'student' || initialTab === 'instructor' || initialTab === 'login') {
        activatePortalTab(initialTab);
      }
    }

    document.querySelectorAll('input[type="file"][data-file-preview]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const targetId = inp.getAttribute('data-file-preview');
        const labelEl = document.getElementById(targetId);
        if (labelEl && inp.files && inp.files[0]) {
          labelEl.textContent = 'ATTACHED // ' + inp.files[0].name;
          labelEl.style.color = 'var(--phosphor)';
          labelEl.style.fontWeight = '600';
        }
      });
    });

    document.querySelectorAll('form[data-gtg-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        const formType = form.getAttribute('data-gtg-form');
        const errBox = form.querySelector('[data-form-error]');
        const successId = form.getAttribute('data-success-target');
        const successCard = successId ? document.getElementById(successId) : null;

        if (!form.checkValidity()) {
          if (errBox) {
            errBox.textContent = 'REQUIRED: Complete all starred (*) fields and accept the safety declaration.';
            errBox.style.display = 'block';
          }
          form.reportValidity();
          return;
        }

        const pw = form.querySelector('[data-pw-primary]');
        const pw2 = form.querySelector('[data-pw-confirm]');
        if (pw && pw2 && pw.value !== pw2.value) {
          if (errBox) {
            errBox.textContent = 'MISMATCH: Password and confirmation do not match.';
            errBox.style.display = 'block';
          }
          return;
        }

        if (errBox) errBox.style.display = 'none';

        const refCode = 'GTG-' + formType.toUpperCase().slice(0, 4) + '-' + Math.floor(10000 + Math.random() * 90000);
        if (successCard) {
          const refSlot = successCard.querySelector('[data-ref-slot]');
          if (refSlot) refSlot.textContent = refCode;
          form.style.display = 'none';
          successCard.classList.add('visible');
        }
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initMobileNav();
    initMasterCatalog();
    initTrackSubpageGrids();
    initGlobalBookingTriggers();
    initFaqs();
    initPortalAndForms();
  });
})();
