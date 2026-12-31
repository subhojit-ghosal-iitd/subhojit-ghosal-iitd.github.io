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
  const sections = Array.from(document.querySelectorAll('.chapter-section[data-chapter]'));

  let lastChapterText = runningChapter ? runningChapter.textContent : '';
  let scrollTicking = false;

  function updateScrollState() {
    scrollTicking = false;
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    document.body.classList.toggle('scrolled', scrollTop > 70);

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

      if (runningChapter && nextChapter !== lastChapterText) {
        lastChapterText = nextChapter;
        runningChapter.classList.add('is-fading');
        setTimeout(() => {
          runningChapter.textContent = nextChapter;
          runningChapter.classList.remove('is-fading');
        }, 160);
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
        const header = document.querySelector('.book-header');
        const headerOffset = header ? header.offsetHeight : 62;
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
      'Mathematics and Computing',
      'Math Lover',
      'Trader',
      'Competitive Programming',
      'Philosopher',
      'Writer'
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

  // 7. Blog Archive Loader (renders from blogs/index.json + blogs/*.html),
  //    Multi-Tag Filtering & Inline Downward Expansion
  const essaysList = document.getElementById('essays-list');
  const filterBar = document.getElementById('filter-bar');
  const emptyState = document.getElementById('essays-empty');
  const errorState = document.getElementById('essays-error');
  const clearFiltersBtn = document.getElementById('clear-blog-filters');

  if (essaysList) {
    const selectedTags = new Set();
    const postCache = new Map();
    let tagLabels = {};

    const LINK_ICON_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/>' +
      '<path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>' +
      '</svg>';

    const CHECK_ICON_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polyline points="20 6 9 17 4 12"/>' +
      '</svg>';

    function getPostSlug(post) {
      if (post.slug) return String(post.slug).trim();
      if (post.id) return String(post.id).trim();
      if (post.file) {
        return String(post.file)
          .replace(/\.html?$/i, '')
          .replace(/^.*\//, '')
          .trim();
      }
      return String(post.title || 'post')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    function getPostShareUrl(slug) {
      const url = new URL(window.location.href);
      url.searchParams.delete('blog');
      url.searchParams.delete('post');
      url.hash = encodeURIComponent(slug);
      return url.toString();
    }

    async function copyTextToClipboard(text) {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return;
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      if (!copied) throw new Error('Copy command failed');
    }

    function getTargetSlugFromUrl() {
      const rawHash = window.location.hash ? window.location.hash.slice(1) : '';
      if (rawHash) {
        try {
          return decodeURIComponent(rawHash).trim();
        } catch (err) {
          return rawHash.trim();
        }
      }
      const params = new URLSearchParams(window.location.search);
      return (params.get('blog') || params.get('post') || '').trim();
    }

    function scrollToEssayCard(card) {
      const header = document.querySelector('.book-header');
      const headerOffset = header ? header.offsetHeight : 62;
      const top = card.getBoundingClientRect().top + window.scrollY - headerOffset - 16;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }

    function openPostFromUrl() {
      const target = getTargetSlugFromUrl();
      if (!target) return;

      const normalizedTarget = target.toLowerCase().replace(/\.html?$/i, '');
      const cards = Array.from(essaysList.querySelectorAll('.essay-card'));
      const matchingCard = cards.find((card) => {
        const slug = (card.dataset.slug || '').toLowerCase();
        const file = (card.dataset.file || '').toLowerCase().replace(/\.html?$/i, '');
        return slug === normalizedTarget || file === normalizedTarget;
      });

      if (!matchingCard) return;

      if (matchingCard.classList.contains('hidden-essay')) {
        selectedTags.clear();
        renderBlogFilter();
      }

      setCardExpanded(matchingCard, true);
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          scrollToEssayCard(matchingCard);
        });
      });
    }

    function formatTagLabel(tag) {
      if (tagLabels[tag]) return tagLabels[tag];
      return tag
        .replace(/[-_]+/g, ' ')
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
    }

    function extractPostHtml(rawHtml) {
      const parsed = new DOMParser().parseFromString(rawHtml, 'text/html');
      parsed.querySelectorAll('script').forEach((s) => s.remove());
      return parsed.body ? parsed.body.innerHTML : rawHtml;
    }

    function renderBlogFilter() {
      const showAll = selectedTags.size === 0;
      const filterPills = document.querySelectorAll('.filter-pill[data-filter]');
      const essayCards = essaysList.querySelectorAll('.essay-card');
      const tileTags = essaysList.querySelectorAll('.essay-tag[data-tag]');

      filterPills.forEach((pill) => {
        const tag = pill.dataset.filter;
        const isActive = tag === 'all' ? showAll : selectedTags.has(tag);
        pill.classList.toggle('active', isActive);
        pill.setAttribute('aria-pressed', String(isActive));
      });

      tileTags.forEach((btn) => {
        const isActive = selectedTags.has(btn.dataset.tag);
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      let visibleCount = 0;
      essayCards.forEach((card) => {
        const rawTags = card.dataset.tags || '';
        const cardTags = rawTags.trim().split(/\s+/).filter(Boolean);
        // Show posts that include ALL selected tags
        const match = showAll || Array.from(selectedTags).every((t) => cardTags.includes(t));
        card.classList.toggle('hidden-essay', !match);
        if (match) visibleCount += 1;
      });

      if (emptyState) {
        emptyState.hidden = visibleCount > 0;
      }
    }

    function toggleTag(tag) {
      if (!tag || tag === 'all') {
        selectedTags.clear();
      } else if (selectedTags.has(tag)) {
        selectedTags.delete(tag);
      } else {
        selectedTags.add(tag);
      }
      renderBlogFilter();
    }

    async function loadPostContent(card) {
      const file = card.dataset.file;
      const contentEl = card.querySelector('.essay-body-content');
      if (!file || !contentEl || card.dataset.loaded === 'true') return;

      if (postCache.has(file)) {
        contentEl.innerHTML = postCache.get(file);
        card.dataset.loaded = 'true';
        return;
      }

      contentEl.innerHTML = '<p class="essay-loading">Loading…</p>';
      try {
        const safePath = file
          .split('/')
          .map((seg) => encodeURIComponent(seg))
          .join('/');
        const res = await fetch(`./blogs/${safePath}`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const html = extractPostHtml(await res.text());
        postCache.set(file, html);
        contentEl.innerHTML = html;
        card.dataset.loaded = 'true';
      } catch (err) {
        contentEl.innerHTML =
          '<p class="essay-loading">Unable to load this essay right now. Please try again.</p>';
      }
    }

    function setCardExpanded(card, expanded) {
      const titleBtn = card.querySelector('.essay-title-btn');
      const collapseWrap = card.querySelector('.essay-collapse');
      card.classList.toggle('is-expanded', expanded);
      if (titleBtn) titleBtn.setAttribute('aria-expanded', String(expanded));
      if (collapseWrap) collapseWrap.setAttribute('aria-hidden', String(!expanded));
      if (expanded) {
        loadPostContent(card);
      }
    }

    function buildFilterPills(posts) {
      if (!filterBar) return;
      const orderedTags = [];
      const seen = new Set();

      Object.keys(tagLabels).forEach((t) => {
        if (!seen.has(t)) {
          seen.add(t);
          orderedTags.push(t);
        }
      });
      posts.forEach((post) => {
        (post.tags || []).forEach((t) => {
          if (!seen.has(t)) {
            seen.add(t);
            orderedTags.push(t);
          }
        });
      });

      filterBar.innerHTML = '';

      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'filter-pill active';
      allBtn.dataset.filter = 'all';
      allBtn.setAttribute('aria-pressed', 'true');
      allBtn.textContent = 'All';
      allBtn.addEventListener('click', () => toggleTag('all'));
      filterBar.appendChild(allBtn);

      orderedTags.forEach((tag) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'filter-pill';
        pill.dataset.filter = tag;
        pill.setAttribute('aria-pressed', 'false');
        pill.textContent = formatTagLabel(tag);
        pill.addEventListener('click', () => toggleTag(tag));
        filterBar.appendChild(pill);
      });
    }

    function buildEssayCard(post) {
      const slug = getPostSlug(post);
      const article = document.createElement('article');
      article.className = 'essay-card';
      article.dataset.tags = (post.tags || []).join(' ');
      article.dataset.file = post.file || '';
      article.dataset.slug = slug;
      if (slug && !document.getElementById(slug)) {
        article.id = slug;
      }

      // Top row: clickable tags on the left, copy-link button on the top right
      const topRow = document.createElement('div');
      topRow.className = 'essay-card-top';

      const tagsWrap = document.createElement('div');
      tagsWrap.className = 'essay-tags';
      tagsWrap.setAttribute('aria-label', 'Post tags');
      (post.tags || []).forEach((tag) => {
        const tagBtn = document.createElement('button');
        tagBtn.type = 'button';
        tagBtn.className = 'essay-tag';
        tagBtn.dataset.tag = tag;
        tagBtn.setAttribute('aria-pressed', 'false');
        tagBtn.textContent = formatTagLabel(tag);
        tagBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          toggleTag(tag);
        });
        tagsWrap.appendChild(tagBtn);
      });
      topRow.appendChild(tagsWrap);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'essay-copy-btn';
      const defaultCopyLabel = `Copy link to ${post.title || 'this blog'}`;
      copyBtn.setAttribute('aria-label', defaultCopyLabel);
      copyBtn.setAttribute('title', 'Copy link to this blog');
      copyBtn.innerHTML = `${LINK_ICON_SVG}<span>Copy link</span>`;

      let copyResetTimer = null;
      copyBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const shareUrl = getPostShareUrl(slug);
        if (copyResetTimer) {
          clearTimeout(copyResetTimer);
          copyResetTimer = null;
        }
        try {
          await copyTextToClipboard(shareUrl);
          copyBtn.classList.add('is-copied');
          copyBtn.setAttribute('aria-label', 'Link copied');
          copyBtn.innerHTML = `${CHECK_ICON_SVG}<span>Copied</span>`;
        } catch (err) {
          copyBtn.classList.remove('is-copied');
          copyBtn.innerHTML = `${LINK_ICON_SVG}<span>Copy failed</span>`;
        }
        copyResetTimer = setTimeout(() => {
          copyBtn.classList.remove('is-copied');
          copyBtn.setAttribute('aria-label', defaultCopyLabel);
          copyBtn.innerHTML = `${LINK_ICON_SVG}<span>Copy link</span>`;
          copyResetTimer = null;
        }, 2000);
      });

      topRow.appendChild(copyBtn);
      article.appendChild(topRow);

      // Heading button
      const heading = document.createElement('h2');
      heading.className = 'essay-title';
      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'essay-title-btn';
      titleBtn.setAttribute('aria-expanded', 'false');

      const titleSpan = document.createElement('span');
      titleSpan.textContent = post.title || 'Untitled';
      const chevronSpan = document.createElement('span');
      chevronSpan.className = 'essay-chevron';
      chevronSpan.setAttribute('aria-hidden', 'true');
      chevronSpan.textContent = '↓';

      titleBtn.appendChild(titleSpan);
      titleBtn.appendChild(chevronSpan);
      heading.appendChild(titleBtn);
      article.appendChild(heading);

      // Short preview excerpt
      if (post.excerpt) {
        const excerpt = document.createElement('p');
        excerpt.className = 'essay-excerpt';
        excerpt.textContent = post.excerpt;
        article.appendChild(excerpt);
      }

      // Collapsible inline essay body
      const collapse = document.createElement('div');
      collapse.className = 'essay-collapse';
      collapse.setAttribute('aria-hidden', 'true');

      const fullBody = document.createElement('div');
      fullBody.className = 'essay-full-body';

      const bodyInner = document.createElement('div');
      bodyInner.className = 'essay-body-inner';

      const bodyContent = document.createElement('div');
      bodyContent.className = 'essay-body-content';

      const collapseBtn = document.createElement('button');
      collapseBtn.type = 'button';
      collapseBtn.className = 'essay-collapse-btn';
      collapseBtn.textContent = 'Collapse ↑';
      collapseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setCardExpanded(article, false);
        const header = document.querySelector('.book-header');
        const headerOffset = header ? header.offsetHeight : 62;
        const cardTop = article.getBoundingClientRect().top;
        if (cardTop < headerOffset) {
          window.scrollTo({
            top: Math.max(0, article.getBoundingClientRect().top + window.scrollY - headerOffset - 12),
            behavior: 'smooth'
          });
        }
      });

      bodyInner.appendChild(bodyContent);
      bodyInner.appendChild(collapseBtn);
      fullBody.appendChild(bodyInner);
      collapse.appendChild(fullBody);
      article.appendChild(collapse);

      // Click anywhere on collapsed tile to expand; heading to collapse
      article.addEventListener('click', (e) => {
        if (e.target.closest('.essay-tag, .essay-copy-btn, .essay-collapse-btn, .essay-full-body, a')) return;
        const isOpen = article.classList.contains('is-expanded');
        if (!isOpen) {
          setCardExpanded(article, true);
        } else if (e.target.closest('.essay-title-btn')) {
          setCardExpanded(article, false);
        }
      });

      return article;
    }

    if (clearFiltersBtn) {
      clearFiltersBtn.addEventListener('click', () => toggleTag('all'));
    }

    window.addEventListener('hashchange', openPostFromUrl);

    (async function initBlogsArchive() {
      try {
        const res = await fetch('./blogs/index.json', { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        tagLabels = data.tagLabels || {};
        const posts = Array.isArray(data) ? data : (data.posts || []);

        buildFilterPills(posts);
        essaysList.innerHTML = '';
        posts.forEach((post) => {
          essaysList.appendChild(buildEssayCard(post));
        });
        renderBlogFilter();
        openPostFromUrl();
      } catch (err) {
        if (errorState) errorState.hidden = false;
      }
    })();
  }
})();
