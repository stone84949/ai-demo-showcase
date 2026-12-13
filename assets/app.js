document.documentElement.classList.add('js');

(function () {
  // Demo catalog filtering and search
  const grid = document.getElementById('demo-grid');
  const statusEl = document.getElementById('catalog-status');
  const emptyEl = document.getElementById('catalog-empty');
  const searchInput = document.getElementById('demo-search');
  const resetBtn = document.getElementById('catalog-reset');
  const filterBtns = Array.from(document.querySelectorAll('[data-filter-category]'));
  const phoneToggle = document.getElementById('filter-phone');

  if (grid && statusEl) {
    const cards = Array.from(grid.querySelectorAll('[data-demo-card]'));
    let activeCategory = 'All';
    let phoneOnly = false;

    function applyFilters() {
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let shown = 0;

      for (const card of cards) {
        const cat = card.dataset.category || '';
        const phone = card.dataset.phone === 'true';
        const hay = (card.dataset.search || '').toLowerCase();
        const catOk = activeCategory === 'All' || cat === activeCategory;
        const phoneOk = !phoneOnly || phone;
        const qOk = !q || hay.includes(q);
        const visible = catOk && phoneOk && qOk;
        card.hidden = !visible;
        if (visible) shown++;
      }

      const parts = [shown + ' of ' + cards.length + ' demos shown'];
      if (activeCategory !== 'All') parts.push('category: ' + activeCategory);
      if (phoneOnly) parts.push('phone-ready only');
      if (q) parts.push('matching "' + q + '"');
      statusEl.textContent = parts.join(', ');

      if (emptyEl) emptyEl.hidden = shown > 0;
    }

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filterCategory || 'All';
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        applyFilters();
      });
    });

    if (phoneToggle) {
      phoneToggle.addEventListener('click', () => {
        phoneOnly = !phoneOnly;
        phoneToggle.setAttribute('aria-pressed', String(phoneOnly));
        applyFilters();
      });
    }

    if (searchInput) {
      searchInput.addEventListener('input', applyFilters);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        activeCategory = 'All';
        phoneOnly = false;
        if (searchInput) searchInput.value = '';
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filterCategory === 'All')));
        if (phoneToggle) phoneToggle.setAttribute('aria-pressed', 'false');
        applyFilters();
        if (searchInput) searchInput.focus();
      });
    }

    applyFilters();
  }

  function resolveShareUrl(raw) {
    if (raw === 'SELF') {
      const u = new URL(window.location.href);
      u.search = '';
      u.hash = '';
      return u.toString();
    }
    if (raw && raw.startsWith('PLAY:')) {
      const u = new URL(window.location.href);
      u.search = '';
      u.hash = '';
      u.searchParams.set('play', raw.slice(5));
      return u.toString();
    }
    return raw;
  }

  async function copyText(url, title, allowNative) {
    if (allowNative && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url });
        return 'shared';
      } catch {
        // Fall through to clipboard copy if user dismissed share sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const tmp = document.createElement('textarea');
      tmp.value = url;
      tmp.setAttribute('readonly', '');
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      document.execCommand('copy');
      document.body.removeChild(tmp);
    }
    return 'copied';
  }

  // Copy / Share link buttons
  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    const defaultLabel = btn.textContent;
    let timer = null;

    btn.addEventListener('click', async () => {
      const url = resolveShareUrl(btn.dataset.copyUrl);
      const title = btn.dataset.shareTitle || document.title;
      const outcome = await copyText(url, title, btn.dataset.shareNative === 'true');
      if (outcome === 'copied') {
        btn.textContent = 'Copied';
        clearTimeout(timer);
        timer = setTimeout(() => {
          btn.textContent = defaultLabel;
        }, 1800);
      }
    });
  });

  // Fullscreen embedded demo viewer
  const viewer = document.getElementById('demo-viewer');
  const viewerTitle = document.getElementById('viewer-title');
  const viewerFrame = document.getElementById('viewer-frame');
  const viewerExternal = document.getElementById('viewer-external');
  const viewerShare = document.getElementById('viewer-share');
  const viewerClose = document.getElementById('viewer-close');

  if (viewer && viewerFrame && viewerTitle && viewerExternal && viewerClose) {
    let lastTrigger = null;
    let activePlayId = null;
    let shareTimer = null;
    const defaultShareLabel = viewerShare ? viewerShare.textContent : 'Copy share link';

    function openDemo(id, url, title, triggerEl) {
      lastTrigger = triggerEl || null;
      activePlayId = id;
      viewerTitle.textContent = title;
      viewerExternal.href = url;
      viewerFrame.title = title;
      viewerFrame.src = url;
      if (!viewer.open) viewer.showModal();
      const u = new URL(window.location.href);
      u.searchParams.set('play', id);
      history.replaceState(null, '', u.toString());
    }

    function closeDemo() {
      viewerFrame.src = 'about:blank';
      activePlayId = null;
      if (viewer.open) viewer.close();
      const u = new URL(window.location.href);
      if (u.searchParams.has('play')) {
        u.searchParams.delete('play');
        history.replaceState(null, '', u.toString());
      }
      if (lastTrigger && typeof lastTrigger.focus === 'function') lastTrigger.focus();
    }

    document.querySelectorAll('[data-play-url]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        openDemo(el.dataset.playId, el.dataset.playUrl, el.dataset.playTitle || el.textContent, el);
      });
    });

    viewerClose.addEventListener('click', closeDemo);
    viewer.addEventListener('cancel', (e) => {
      e.preventDefault();
      closeDemo();
    });

    if (viewerShare) {
      viewerShare.addEventListener('click', async () => {
        if (!activePlayId) return;
        const url = resolveShareUrl('PLAY:' + activePlayId);
        const outcome = await copyText(url, viewerTitle.textContent, true);
        if (outcome === 'copied') {
          viewerShare.textContent = 'Copied';
          clearTimeout(shareTimer);
          shareTimer = setTimeout(() => {
            viewerShare.textContent = defaultShareLabel;
          }, 1800);
        }
      });
    }

    // Deep-link auto-open (?play=<id>)
    const initialId = new URL(window.location.href).searchParams.get('play');
    if (initialId) {
      const match = document.querySelector('[data-play-id="' + CSS.escape(initialId) + '"]');
      if (match) openDemo(match.dataset.playId, match.dataset.playUrl, match.dataset.playTitle, null);
    }
  }
  // Switcher tabs (accessible keyboard + progressive enhancement)
  document.querySelectorAll('[data-switch]').forEach((wrap) => {
    const tabs = Array.from(wrap.querySelectorAll('[role="tab"]'));
    const panels = Array.from(wrap.querySelectorAll('[role="tabpanel"]'));

    function activate(tab, focusTab) {
      const targetId = tab.getAttribute('aria-controls');
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      panels.forEach((p) => {
        p.hidden = p.id !== targetId;
      });
      if (focusTab) tab.focus();
    }

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab, false));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          e.preventDefault();
          activate(tabs[(idx + 1) % tabs.length], true);
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          e.preventDefault();
          activate(tabs[(idx - 1 + tabs.length) % tabs.length], true);
        } else if (e.key === 'Home') {
          e.preventDefault();
          activate(tabs[0], true);
        } else if (e.key === 'End') {
          e.preventDefault();
          activate(tabs[tabs.length - 1], true);
        }
      });
    });

    // Enforce initial panel state only when JS is running (all panels remain readable without JS)
    if (tabs[0]) activate(tabs[0], false);
  });
})();
