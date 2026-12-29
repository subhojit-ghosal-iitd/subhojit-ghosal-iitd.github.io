/* ==========================================================================
   THE NOVEL — Shared Smooth Scroll, Running Header, Bookmark Progress,
   Candlelight Mode, Ink-Fade Reveals, Footnotes & Blog Filtering
   ========================================================================== */

(function () {
  const THEME_KEY = 'novel-reading-theme';

  // 1. Candlelight / Daylight Reading Mode (persists across index.html & blogs.html)
  const themeBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(mode) {
    const isCandle = mode === 'candlelight';
    document.body.classList.toggle('candlelight', isCandle);
    if (themeIcon) themeIcon.textContent = isCandle ? '☀' : '☾';
    if (themeLabel) themeLabel.textContent = isCandle ? 'Daylight' : 'Candlelight';
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', String(isCandle));
      themeBtn.setAttribute('title', isCandle ? 'Switch to Daylight Paper' : 'Switch to Candlelight Mode');
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY) || 'daylight';
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.body.classList.contains('candlelight') ? 'daylight' : 'candlelight';
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  // 2. Smooth Scroll Progress, Bookmark Ribbon & Live Running Header
  const progressBar = document.getElementById('progress-bar');
  const bookmarkRibbon = document.getElementById('bookmark-ribbon');
  const runningChapter = document.getElementById('running-chapter');
  const runningPage = document.getElementById('running-page');
  const sections = Array.from(document.querySelectorAll('.chapter-section[data-chapter]'));

  let lastChapterText = runningChapter ? runningChapter.textContent : '';
  let scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = maxScroll > 0 ? Math.min(1, Math.max(0, scrollTop / maxScroll)) : 0;

    if (progressBar) {
      progressBar.style.width = (ratio * 100).toFixed(2) + '%';
    }
    if (bookmarkRibbon) {
      // Gently lengthen the bookmark ribbon from 44px to 108px as the reader scrolls
      bookmarkRibbon.style.height = (44 + Math.round(ratio * 64)) + 'px';
    }

    if (sections.length > 0) {
      const triggerY = scrollTop + window.innerHeight * 0.34;
      let active = sections[0];
      for (const sec of sections) {
        if (sec.offsetTop <= triggerY) {
          active = sec;
        }
      }
      const nextChapter = active.dataset.chapter || '';
      const nextPage = active.dataset.page || '';

      if (runningChapter && nextChapter !== lastChapterText) {
        lastChapterText = nextChapter;
        runningChapter.style.opacity = '0';
        setTimeout(() => {
          runningChapter.textContent = nextChapter;
          runningChapter.style.opacity = '1';
        }, 160);
      }
      if (runningPage && nextPage) {
        runningPage.textContent = nextPage;
      }
    }
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollState);
      }
    },
    { passive: true }
  );
  updateScrollState();

  // 3. Smooth Chapter Anchor Navigation (with sticky header offset)
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href').slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (target) {
        e.preventDefault();
        const headerOffset = 58;
        const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    });
  });

  // 4. Soft Ink-Fade Reveals via IntersectionObserver
  const revealEls = document.querySelectorAll('.ink-reveal');
  if ('IntersectionObserver' in window && revealEls.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  // 5. Subtle Cover Subtitle Epigraph Rotator
  const rotator = document.getElementById('subtitle-rotator');
  if (rotator) {
    const phrases = [
      'Maths & Computing · IIT Delhi',
      'Math Lover · Trader',
      'Long Roads & Fast Ideas',
      'Building Something From Nothing'
    ];
    let idx = 0;
    setInterval(() => {
      rotator.style.opacity = '0';
      rotator.style.transform = 'translateY(4px)';
      setTimeout(() => {
        idx = (idx + 1) % phrases.length;
        rotator.textContent = phrases[idx];
        rotator.style.opacity = '1';
        rotator.style.transform = 'translateY(0)';
      }, 380);
    }, 3400);
  }

  // 6. Interactive Marginalia Footnote Highlighting
  document.querySelectorAll('.footnote-ref[data-footnote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.footnote;
      document.querySelectorAll('.marginalia-item').forEach((item) => {
        item.classList.remove('highlighted');
      });
      const target = document.getElementById('fn-' + id);
      if (target) {
        target.classList.add('highlighted');
        target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  });

  // 7. Blog Category Filter (on blogs.html)
  const filterPills = document.querySelectorAll('.filter-pill[data-filter]');
  const essayCards = document.querySelectorAll('.essay-card[data-category]');
  if (filterPills.length > 0 && essayCards.length > 0) {
    filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        const filter = pill.dataset.filter;
        filterPills.forEach((p) => p.classList.toggle('active', p === pill));
        essayCards.forEach((card) => {
          const match = filter === 'all' || card.dataset.category === filter;
          card.classList.toggle('hidden-essay', !match);
          if (match) card.classList.add('visible');
        });
      });
    });
  }
})();
