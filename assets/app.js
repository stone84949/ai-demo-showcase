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

  // Copy / Share link buttons
  document.querySelectorAll('[data-copy-url]').forEach((btn) => {
    const defaultLabel = btn.textContent;
    let timer = null;

    btn.addEventListener('click', async () => {
      const url = btn.dataset.copyUrl === 'SELF' ? window.location.href : btn.dataset.copyUrl;
      const title = btn.dataset.shareTitle || document.title;

      // On touch devices with Web Share API, share directly for page-level share button
      if (btn.dataset.shareNative === 'true' && navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        try {
          await navigator.share({ title, url });
          return;
        } catch {
          // Fall through to clipboard copy if user dismissed share sheet
        }
      }

      try {
        await navigator.clipboard.writeText(url);
        btn.textContent = 'Copied';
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
        btn.textContent = 'Copied';
      }

      clearTimeout(timer);
      timer = setTimeout(() => {
        btn.textContent = defaultLabel;
      }, 1800);
    });
  });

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
