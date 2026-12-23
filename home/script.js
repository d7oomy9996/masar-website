/**
 * Masar (مسار) — Cosmic Motion Engine, Interactive Starlight Canvas & UI Controllers
 * Zero external dependencies · GPU-accelerated · Emil Kowalski curves · Reduced-motion safe
 */
(function () {
  'use strict';

  const root = document.documentElement;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reducedMotion) {
    root.classList.add('js-ready');
  }

  /* 0. Theme Toggle (Cosmic Dark Default + Pearl Light Option) */
  try {
    const savedTheme = localStorage.getItem('masar-theme');
    if (savedTheme === 'light' || savedTheme === 'dark') {
      root.setAttribute('data-theme', savedTheme);
    }
  } catch {}

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      const next = current === 'light' ? 'dark' : 'light';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('masar-theme', next); } catch {}
    });
  });

  /* 1. Interactive Cosmic Starlight & Constellation Canvas (60fps, Pauses When Tab Hidden) */
  if (!reducedMotion) {
    const canvas = document.createElement('canvas');
    canvas.className = 'cosmos-canvas';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, stars = [], pointer = { x: -9999, y: -9999 };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(52, Math.max(24, Math.floor((w * h) / 28000)));
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.22,
        vy: (Math.random() - 0.5) * 0.22,
        r: Math.random() * 1.6 + 0.6,
        alpha: Math.random() * 0.55 + 0.25,
        hue: Math.random() > 0.78 ? '251, 191, 36' : (Math.random() > 0.5 ? '168, 85, 247' : '129, 140, 248'),
      }));
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }, { passive: true });

    const draw = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, w, h);
        for (let i = 0; i < stars.length; i++) {
          const s = stars[i];
          s.x += s.vx;
          s.y += s.vy;
          if (s.x < 0) s.x = w;
          if (s.x > w) s.x = 0;
          if (s.y < 0) s.y = h;
          if (s.y > h) s.y = 0;

          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${s.hue}, ${s.alpha})`;
          ctx.fill();

          const dxP = s.x - pointer.x;
          const dyP = s.y - pointer.y;
          const distP = Math.hypot(dxP, dyP);
          if (distP < 150) {
            ctx.beginPath();
            ctx.moveTo(s.x, s.y);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.strokeStyle = `rgba(168, 85, 247, ${(1 - distP / 150) * 0.25})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }

          for (let j = i + 1; j < stars.length; j++) {
            const s2 = stars[j];
            const dist = Math.hypot(s.x - s2.x, s.y - s2.y);
            if (dist < 115) {
              ctx.beginPath();
              ctx.moveTo(s.x, s.y);
              ctx.lineTo(s2.x, s2.y);
              ctx.strokeStyle = `rgba(129, 140, 248, ${(1 - dist / 115) * 0.12})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }

  /* 2. Sticky Header Scroll Shadow + Top Progress Beam */
  const header = document.getElementById('site-header');
  const progressBar = document.getElementById('reading-progress');
  if (header || progressBar) {
    const onScroll = () => {
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 16);
      if (progressBar) {
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        progressBar.style.width = pct + '%';
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* 3. Accessible Mobile Navigation Drawer */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  if (menuToggle && mobileDrawer) {
    const setDrawer = (open) => {
      mobileDrawer.classList.toggle('is-open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      document.body.style.overflow = open ? 'hidden' : '';
    };
    menuToggle.addEventListener('click', () => setDrawer(!mobileDrawer.classList.contains('is-open')));
    mobileDrawer.addEventListener('click', (e) => {
      if (e.target === mobileDrawer || e.target.closest('a')) setDrawer(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawer(false);
        menuToggle.focus();
      }
    });
  }

  /* 4. Non-Uniform Wave Scroll Reveal (Choreograph skill) */
  const reveals = document.querySelectorAll('.reveal');
  if (reveals.length && !reducedMotion && 'IntersectionObserver' in window) {
    const waveDelays = [0, 65, 115, 155, 185];
    const observer = new IntersectionObserver(
      (entries) => {
        let idx = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const delay = waveDelays[Math.min(idx, waveDelays.length - 1)];
            entry.target.style.transitionDelay = delay + 'ms';
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
            idx++;
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    reveals.forEach((el) => observer.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* 5. Animated Metric Counters */
  const counters = document.querySelectorAll('[data-count-to]');
  if (counters.length && !reducedMotion && 'IntersectionObserver' in window) {
    const countObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-count-to'), 10);
          const prefix = el.getAttribute('data-prefix') || '';
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 900;
          const start = performance.now();
          const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = prefix + Math.round(eased * target).toLocaleString('en-US') + suffix;
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          countObserver.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => countObserver.observe(c));
  }

  /* 6. Mouse-Tracking Spotlight Halo */
  if (!reducedMotion && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.spotlight-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--spot-x', (e.clientX - rect.left) + 'px');
        card.style.setProperty('--spot-y', (e.clientY - rect.top) + 'px');
      });
    });
  }

  /* 7. Interactive Hero Simulator */
  const simTabs = document.querySelectorAll('[data-sim-tab]');
  const simPanels = document.querySelectorAll('[data-sim-panel]');
  if (simTabs.length && simPanels.length) {
    const activateTab = (tabName) => {
      simTabs.forEach((btn) => btn.setAttribute('aria-selected', String(btn.getAttribute('data-sim-tab') === tabName)));
      simPanels.forEach((panel) => panel.classList.toggle('is-active', panel.getAttribute('data-sim-panel') === tabName));
    };
    simTabs.forEach((btn) => btn.addEventListener('click', () => activateTab(btn.getAttribute('data-sim-tab'))));
  }

  const proposalsData = {
    1: {
      summary: 'أوف يوم الخميس · 15 ساعة · 0 تعارضات',
      days: {
        sun: [
          { name: 'برمجة ويب', time: '08:00 - 09:50', cls: 'c-indigo' },
          { name: 'تفاضل وتكامل', time: '10:00 - 10:50', cls: 'c-violet' },
        ],
        mon: [
          { name: 'هياكل بيانات', time: '09:00 - 10:50', cls: 'c-sky' },
          { name: 'ثقافة إسلامية', time: '11:00 - 11:50', cls: 'c-emerald' },
        ],
        tue: [
          { name: 'برمجة ويب', time: '08:00 - 09:50', cls: 'c-indigo' },
          { name: 'تفاضل وتكامل', time: '10:00 - 10:50', cls: 'c-violet' },
        ],
        wed: [
          { name: 'هياكل بيانات', time: '09:00 - 10:50', cls: 'c-sky' },
          { name: 'مختبر برمجة', time: '11:00 - 12:50', cls: 'c-amber' },
        ],
        thu: 'off',
      },
    },
    2: {
      summary: 'صباحي مضغوط · أوف الأحد · 15 ساعة',
      days: {
        sun: 'off',
        mon: [
          { name: 'قواعد بيانات', time: '08:00 - 09:50', cls: 'c-indigo' },
          { name: 'شبكات حاسب', time: '10:00 - 11:50', cls: 'c-sky' },
        ],
        tue: [
          { name: 'ذكاء اصطناعي', time: '09:00 - 10:50', cls: 'c-violet' },
          { name: 'مهارات اتصال', time: '11:00 - 11:50', cls: 'c-emerald' },
        ],
        wed: [
          { name: 'قواعد بيانات', time: '08:00 - 09:50', cls: 'c-indigo' },
          { name: 'مختبر شبكات', time: '10:00 - 11:50', cls: 'c-amber' },
        ],
        thu: [{ name: 'ذكاء اصطناعي', time: '09:00 - 10:50', cls: 'c-violet' }],
      },
    },
    3: {
      summary: 'توزيع متوازن · أوف الخميس · 16 ساعة',
      days: {
        sun: [{ name: 'هندسة برمجيات', time: '09:00 - 10:50', cls: 'c-indigo' }],
        mon: [
          { name: 'نظم تشغيل', time: '10:00 - 11:50', cls: 'c-violet' },
          { name: 'إحصاء تطبيقي', time: '01:00 - 01:50', cls: 'c-emerald' },
        ],
        tue: [
          { name: 'هندسة برمجيات', time: '09:00 - 10:50', cls: 'c-indigo' },
          { name: 'مختبر نظم', time: '11:00 - 12:50', cls: 'c-amber' },
        ],
        wed: [
          { name: 'نظم تشغيل', time: '10:00 - 11:50', cls: 'c-violet' },
          { name: 'إحصاء تطبيقي', time: '01:00 - 01:50', cls: 'c-emerald' },
        ],
        thu: 'off',
      },
    },
  };

  let currentProposal = 1;
  const propButtons = document.querySelectorAll('[data-proposal]');
  const summaryEl = document.getElementById('sim-schedule-summary');
  const timetableEl = document.getElementById('sim-timetable');
  const shuffleBtn = document.getElementById('sim-shuffle-btn');

  const renderProposal = (id) => {
    const plan = proposalsData[id];
    if (!plan) return;
    currentProposal = Number(id);
    propButtons.forEach((btn) => {
      const selected = btn.getAttribute('data-proposal') === String(id);
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    if (summaryEl) summaryEl.textContent = plan.summary;

    let cardIndex = 0;
    Object.entries(plan.days).forEach(([dayKey, items]) => {
      const slot = document.getElementById('slot-' + dayKey);
      if (!slot) return;
      slot.innerHTML = '';
      if (items === 'off') {
        const off = document.createElement('div');
        off.className = 'sim-day-off';
        off.textContent = 'يوم أوف';
        slot.appendChild(off);
      } else {
        items.forEach((course) => {
          const card = document.createElement('div');
          card.className = 'sim-course ' + course.cls;
          card.style.animationDelay = Math.min(cardIndex * 38, 180) + 'ms';
          const title = document.createElement('strong');
          title.textContent = course.name;
          const time = document.createElement('span');
          time.textContent = course.time;
          card.appendChild(title);
          card.appendChild(time);
          slot.appendChild(card);
          cardIndex++;
        });
      }
    });
  };

  if (propButtons.length) {
    propButtons.forEach((btn) => btn.addEventListener('click', () => renderProposal(btn.getAttribute('data-proposal'))));
    renderProposal(1);
  }

  if (shuffleBtn && timetableEl) {
    shuffleBtn.addEventListener('click', () => {
      const next = (currentProposal % 3) + 1;
      shuffleBtn.classList.add('is-spinning');
      timetableEl.classList.add('is-scanning');
      if (summaryEl) summaryEl.textContent = 'جاري تحليل 10,420 احتمال لجدولك...';
      setTimeout(() => {
        timetableEl.classList.remove('is-scanning');
        shuffleBtn.classList.remove('is-spinning');
        renderProposal(next);
      }, reducedMotion ? 0 : 400);
    });
  }

  /* Tab 2: Instructor Switcher */
  const instructorsData = {
    ahmed: {
      initial: 'أ',
      name: 'د. أحمد عبدالله (نموذج توضيحي)',
      dept: 'قسم علوم الحاسب · كلية الحاسب',
      score: '4.9 / 5',
      bars: [96, 94, 92],
      tags: ['شرح واضح ومرتب', 'متعاون في الساعات المكتبية', 'اختبارات عادلة'],
      reviews: [
        { text: '"شرحه ممتاز ويبسّط المفاهيم الصعبة بأمثلة عملية، والاختبارات من السلايدات."', meta: 'طالب جامعي · مقرر هياكل البيانات' },
        { text: '"متعاون جداً ويرد على استفسارات الطلاب أولاً بأول."', meta: 'طالب جامعي · مقرر برمجة الويب' },
      ],
    },
    khalid: {
      initial: 'خ',
      name: 'د. خالد المنصور (نموذج توضيحي)',
      dept: 'قسم الرياضيات · كلية العلوم',
      score: '4.7 / 5',
      bars: [94, 88, 90],
      tags: ['حل تمارين متعددة', 'منظم في الوقت', 'يسمح بالأسئلة'],
      reviews: [
        { text: '"يركز على حل مسائل شبيهة بالاختبار ويشرح كل خطوة بهدوء."', meta: 'طالب جامعي · مقرر تفاضل وتكامل' },
        { text: '"التزام ممتاز بوقت المحاضرة وتوزيع الدرجات واضح من أول أسبوع."', meta: 'طالب جامعي · مقرر الجبر الخطي' },
      ],
    },
    sara: {
      initial: 'س',
      name: 'د. سارة العتيبي (نموذج توضيحي)',
      dept: 'قسم تقنية المعلومات · كلية الحاسب',
      score: '4.8 / 5',
      bars: [95, 96, 91],
      tags: ['مشاريع عملية مفيدة', 'مرنة ومتفهمة', 'تقييم منصف'],
      reviews: [
        { text: '"المشروع العملي في مادتها أفادني جداً والشرح منظم وسهل المراجعة."', meta: 'طالبة جامعية · مقرر قواعد البيانات' },
        { text: '"ترد بسرعة على الاستفسارات وتعطي ملاحظات بناءة على الواجبات."', meta: 'طالبة جامعية · مقرر هندسة البرمجيات' },
      ],
    },
  };

  const profPills = document.querySelectorAll('[data-prof]');
  if (profPills.length) {
    const updateProf = (key) => {
      const p = instructorsData[key];
      if (!p) return;
      profPills.forEach((btn) => btn.classList.toggle('is-active', btn.getAttribute('data-prof') === key));
      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      setTxt('prof-avatar', p.initial);
      setTxt('prof-name', p.name);
      setTxt('prof-dept', p.dept);
      setTxt('prof-score', p.score);
      p.bars.forEach((pct, i) => {
        const fill = document.getElementById('prof-bar-' + (i + 1));
        const val = document.getElementById('prof-val-' + (i + 1));
        if (fill) fill.style.width = pct + '%';
        if (val) val.textContent = pct + '%';
      });
      const tagsEl = document.getElementById('prof-tags');
      if (tagsEl) {
        tagsEl.innerHTML = '';
        p.tags.forEach((t) => {
          const span = document.createElement('span');
          span.className = 'sim-tag';
          span.textContent = t;
          tagsEl.appendChild(span);
        });
      }
      const revEl = document.getElementById('prof-reviews');
      if (revEl) {
        revEl.innerHTML = '';
        p.reviews.forEach((r) => {
          const item = document.createElement('div');
          item.className = 'sim-review-item';
          item.textContent = r.text;
          const m = document.createElement('span');
          m.textContent = r.meta;
          item.appendChild(m);
          revEl.appendChild(item);
        });
      }
    };
    profPills.forEach((btn) => btn.addEventListener('click', () => updateProf(btn.getAttribute('data-prof'))));
  }

  /* Tab 3: Calendar Reminder Selector + Live Sync */
  const remButtons = document.querySelectorAll('[data-reminder]');
  remButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const label = btn.getAttribute('data-reminder');
      remButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      document.querySelectorAll('[data-rem-text]').forEach((span) => {
        span.textContent = span.getAttribute('data-rem-text') + ' · تذكير ' + label;
      });
    });
  });

  const syncBtn = document.getElementById('sim-sync-btn');
  const syncFill = document.getElementById('sim-sync-progress-fill');
  if (syncBtn) {
    let syncing = false;
    syncBtn.addEventListener('click', () => {
      if (syncing) return;
      syncing = true;
      const events = document.querySelectorAll('.sim-cal-event');
      events.forEach((ev) => {
        ev.classList.remove('is-synced');
        const st = ev.querySelector('.sim-cal-status');
        if (st) st.textContent = 'قيد الإرسال...';
      });
      if (syncFill) syncFill.style.width = '12%';
      syncBtn.disabled = true;
      syncBtn.textContent = 'جاري التصدير إلى تقويم جوجل...';

      events.forEach((ev, idx) => {
        setTimeout(() => {
          ev.classList.add('is-synced');
          const st = ev.querySelector('.sim-cal-status');
          if (st) st.textContent = 'تمت المزامنة';
          if (syncFill) syncFill.style.width = Math.round(((idx + 1) / events.length) * 100) + '%';
        }, reducedMotion ? 0 : (idx + 1) * 260);
      });

      setTimeout(() => {
        syncBtn.textContent = 'تم تصدير جميع المحاضرات بنجاح';
        setTimeout(() => {
          syncBtn.textContent = 'جرّب المزامنة مع تقويم جوجل';
          syncBtn.disabled = false;
          syncing = false;
        }, 2000);
      }, reducedMotion ? 80 : events.length * 260 + 280);
    });
  }

  /* 8. Interactive Time-Saver Course Calculator */
  const courseSlider = document.getElementById('course-slider');
  if (courseSlider) {
    const calcLookup = {
      3: { combos: '320+', manual: '1.5 ساعة', masar: '30 ثانية', manualPct: 38, masarPct: 6 },
      4: { combos: '1,450+', manual: '2.5 ساعة', masar: '45 ثانية', manualPct: 55, masarPct: 7 },
      5: { combos: '5,800+', manual: '4 ساعات', masar: 'دقيقة واحدة', manualPct: 76, masarPct: 8 },
      6: { combos: '12,400+', manual: '5.5 ساعات', masar: 'دقيقتان', manualPct: 90, masarPct: 10 },
      7: { combos: '24,000+', manual: '7 ساعات', masar: 'دقيقتان', manualPct: 100, masarPct: 10 },
    };
    const updateCalc = () => {
      const n = Number(courseSlider.value);
      const d = calcLookup[n] || calcLookup[5];
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('calc-courses-pill', n + ' مقررات');
      set('calc-combos', d.combos);
      set('calc-manual', d.manual);
      set('calc-masar', d.masar);
      set('bar-manual-label', d.manual);
      set('bar-masar-label', d.masar);
      const mb = document.getElementById('bar-manual-fill');
      const sb = document.getElementById('bar-masar-fill');
      if (mb) mb.style.width = d.manualPct + '%';
      if (sb) sb.style.width = d.masarPct + '%';
    };
    courseSlider.addEventListener('input', updateCalc);
    updateCalc();
  }

  /* 9. Interactive Before / After Mode Switcher */
  const modeButtons = document.querySelectorAll('[data-compare-mode]');
  const modeList = document.getElementById('compare-mode-list');
  if (modeButtons.length && modeList) {
    const modeContent = {
      with: {
        cls: 'is-good',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>',
        items: [
          '3 مقترحات جداول جاهزة وخالية من التعارضات بضغطة زر واحدة.',
          'تقييمات وتعليقات الطلاب تظهر أمامك مباشرة أثناء اختيار الشعبة.',
          'تصدير كامل للمحاضرات والاختبارات إلى تقويم جوجل مع تنبيه تلقائي.',
          'تتبع فوري للمواد المتبقية في خطتك الدراسية وخلفية أنيقة لجوالك.',
        ],
      },
      without: {
        cls: 'is-bad',
        icon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
        items: [
          'ساعات من رسم الجداول على الورق واكتشاف تعارضات في آخر لحظة.',
          'تشتت وبحث طويل في عشرات قروبات واتساب عن تقييم كل دكتور.',
          'نسيان رقم القاعة أو وقت المحاضرة لعدم وجود تذكير تلقائي.',
          'صعوبة تتبع المواد المتبقية في الخطة الدراسية ومتطلباتها السابقة.',
        ],
      },
    };
    const renderMode = (mode) => {
      const data = modeContent[mode];
      if (!data) return;
      modeButtons.forEach((b) => {
        const active = b.getAttribute('data-compare-mode') === mode;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      modeList.innerHTML = '';
      data.items.forEach((text, i) => {
        const li = document.createElement('li');
        li.className = 'mode-item ' + data.cls;
        li.style.animationDelay = (i * 45) + 'ms';
        li.innerHTML = data.icon + '<span></span>';
        li.querySelector('span').textContent = text;
        modeList.appendChild(li);
      });
    };
    modeButtons.forEach((b) => b.addEventListener('click', () => renderMode(b.getAttribute('data-compare-mode'))));
    renderMode('with');
  }

  /* 10. Screenshot Lightbox Modal */
  const lightbox = document.getElementById('step-lightbox');
  const shotTriggers = Array.from(document.querySelectorAll('[data-lightbox-index]'));
  if (lightbox && shotTriggers.length) {
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbClose = document.getElementById('lightbox-close');
    const lbPrev = document.getElementById('lightbox-prev');
    const lbNext = document.getElementById('lightbox-next');
    let activeIdx = 0;

    const showSlide = (idx) => {
      activeIdx = (idx + shotTriggers.length) % shotTriggers.length;
      const btn = shotTriggers[activeIdx];
      const img = btn.querySelector('img');
      if (lbImg && img) {
        lbImg.src = img.src;
        lbImg.alt = img.alt;
      }
      if (lbTitle) lbTitle.textContent = btn.getAttribute('data-lightbox-title') || '';
      if (lbCounter) lbCounter.textContent = (activeIdx + 1) + ' / ' + shotTriggers.length;
    };

    const openLb = (idx) => {
      showSlide(idx);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      if (lbClose) lbClose.focus();
    };

    const closeLb = () => {
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (shotTriggers[activeIdx]) shotTriggers[activeIdx].focus();
    };

    shotTriggers.forEach((btn, i) => btn.addEventListener('click', () => openLb(i)));
    if (lbClose) lbClose.addEventListener('click', closeLb);
    if (lbPrev) lbPrev.addEventListener('click', () => showSlide(activeIdx - 1));
    if (lbNext) lbNext.addEventListener('click', () => showSlide(activeIdx + 1));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) closeLb(); });
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeLb();
      if (e.key === 'ArrowLeft') showSlide(activeIdx + 1);
      if (e.key === 'ArrowRight') showSlide(activeIdx - 1);
    });
  }

  /* 11. Copy Email Button (Contact Page) */
  const copyBtn = document.getElementById('copy-email-btn');
  const copyMsg = document.getElementById('copy-email-feedback');
  if (copyBtn && copyMsg) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(email);
        copyMsg.textContent = 'تم نسخ البريد الإلكتروني بنجاح';
        setTimeout(() => { copyMsg.textContent = ''; }, 3000);
      } catch {
        copyMsg.textContent = email;
      }
    });
  }
})();
