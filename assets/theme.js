(function () {
  'use strict';

  const config = window.shopConfig || {
    cartType: 'drawer',
    freeShippingThreshold: 7500,
    moneyFormat: '${{amount}}',
    routes: {
      cartUrl: '/cart',
      cartAddUrl: '/cart/add',
      cartChangeUrl: '/cart/change',
      cartUpdateUrl: '/cart/update',
      searchUrl: '/search',
      predictiveSearchUrl: '/search/suggest',
    },
    strings: {
      freeShippingUnlocked: 'You have unlocked complimentary US shipping.',
      freeShippingRemaining: 'Add {{ amount }} more for complimentary US shipping.',
      emptyBag: 'Your bag is currently empty.',
      emptyBagSubtext: 'Explore our signature scents or start with the 3 × 2mL Discovery Kit.',
      soldOut: 'Sold Out',
      unavailable: 'Unavailable',
      addToCart: 'Add to Bag',
    },
  };

  function formatMoney(cents) {
    const dollars = (Number(cents || 0) / 100).toFixed(2);
    const format = config.moneyFormat || '${{amount}}';
    return format
      .replace(/\{\{\s*amount_no_decimals\s*\}\}/g, Math.round(Number(cents || 0) / 100).toString())
      .replace(/\{\{\s*amount_with_comma_separator\s*\}\}/g, dollars.replace('.', ','))
      .replace(/\{\{\s*amount\s*\}\}/g, dollars);
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ==========================================================================
     MODAL / DRAWER CONTROLLER
     ========================================================================== */
  let lastFocusedElement = null;

  function openOverlay(el) {
    if (!el) return;
    lastFocusedElement = document.activeElement;
    el.hidden = false;
    el.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-modal-open');
    const autofocusTarget = el.querySelector('[data-autofocus], input, button:not([data-close-overlay])');
    if (autofocusTarget) {
      setTimeout(() => autofocusTarget.focus(), 30);
    }
  }

  function closeOverlay(el) {
    if (!el || el.hidden) return;
    el.hidden = true;
    el.setAttribute('aria-hidden', 'true');
    const anyOpen = document.querySelector('[data-overlay]:not([hidden])');
    if (!anyOpen) {
      document.body.classList.remove('is-modal-open');
    }
    if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
      lastFocusedElement.focus();
      lastFocusedElement = null;
    }
  }

  function closeAllOverlays() {
    document.querySelectorAll('[data-overlay]:not([hidden])').forEach(closeOverlay);
  }

  /* ==========================================================================
     CART DRAWER & AJAX CART API
     ========================================================================== */
  function updateCartCountBadges(count) {
    document.querySelectorAll('[data-cart-count]').forEach((el) => {
      el.textContent = String(count);
    });
  }

  function renderCartDrawer(cart) {
    const drawer = document.getElementById('CartDrawer');
    updateCartCountBadges(cart.item_count);
    if (!drawer) return;

    const itemsContainer = drawer.querySelector('[data-cart-items]');
    const subtotalEl = drawer.querySelector('[data-cart-subtotal]');
    const shippingTextEl = drawer.querySelector('[data-shipping-status]');
    const shippingBarEl = drawer.querySelector('[data-shipping-progress]');
    const checkoutBtn = drawer.querySelector('[data-cart-checkout]');

    const threshold = Number(config.freeShippingThreshold || 7500);
    const subtotal = Number(cart.total_price || 0);
    const remaining = Math.max(0, threshold - subtotal);
    const pct = threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;

    if (shippingTextEl) {
      shippingTextEl.textContent =
        subtotal >= threshold
          ? config.strings.freeShippingUnlocked
          : config.strings.freeShippingRemaining.replace('{{ amount }}', formatMoney(remaining));
    }

    if (shippingBarEl) {
      shippingBarEl.style.width = `${pct}%`;
    }

    if (subtotalEl) {
      animateNumberFlow(subtotalEl, formatMoney(subtotal));
    }

    if (checkoutBtn) {
      checkoutBtn.disabled = cart.item_count === 0;
    }

    if (!itemsContainer) return;

    if (!cart.items || cart.items.length === 0) {
      itemsContainer.innerHTML = `
        <div style="padding: 32px 0; display: flex; flex-direction: column; gap: 8px;">
          <p class="font-body text-body-md" style="color: var(--color-light-on-surface-variant);">
            ${escapeHtml(config.strings.emptyBag)}
          </p>
          <p class="font-mono text-mono-sm uppercase" style="color: var(--color-light-on-surface-variant);">
            ${escapeHtml(config.strings.emptyBagSubtext)}
          </p>
        </div>
      `;
      return;
    }

    itemsContainer.innerHTML = cart.items
      .map((item) => {
        const variantLabel = item.variant_title && item.variant_title !== 'Default Title' ? item.variant_title : '';
        const planLabel = item.selling_plan_allocation ? item.selling_plan_allocation.selling_plan.name : '';
        const metaParts = [variantLabel, formatMoney(item.final_price)].filter(Boolean).join(' · ');
        const propsHtml = item.properties
          ? Object.entries(item.properties)
              .filter(([k, v]) => v && !k.startsWith('_'))
              .map(([k, v]) => `<span class="font-body text-body-sm" style="color: var(--color-light-on-surface-variant);">${escapeHtml(k)}: ${escapeHtml(v)}</span>`)
              .join('')
          : '';

        return `
          <div style="padding: 16px 0; border-bottom: 1px solid var(--color-light-outline-variant); display: flex; align-items: center; justify-content: space-between; gap: 16px;">
            <div style="display: flex; flex-direction: column; gap: 4px; min-width: 0;">
              <a href="${escapeHtml(item.url)}" class="font-title text-title-md truncate" style="color: var(--color-light-on-surface);">
                ${escapeHtml(item.product_title)}
              </a>
              <span class="font-mono text-mono-sm tabular-nums" style="color: var(--color-light-on-surface-variant);">
                ${escapeHtml(metaParts)}
              </span>
              ${planLabel ? `<span class="font-body text-body-sm" style="color: var(--color-light-on-surface-variant);">${escapeHtml(planLabel)}</span>` : ''}
              ${propsHtml}
            </div>
            <div style="display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0;">
              <div class="qty-stepper">
                <button type="button" data-cart-qty-change data-line-key="${escapeHtml(item.key)}" data-next-qty="${item.quantity - 1}" aria-label="Decrease quantity of ${escapeHtml(item.product_title)}">−</button>
                <span class="font-mono text-mono-sm tabular-nums">${item.quantity}</span>
                <button type="button" data-cart-qty-change data-line-key="${escapeHtml(item.key)}" data-next-qty="${item.quantity + 1}" aria-label="Increase quantity of ${escapeHtml(item.product_title)}">+</button>
              </div>
              <button type="button" data-cart-qty-change data-line-key="${escapeHtml(item.key)}" data-next-qty="0" class="font-mono text-mono-sm uppercase" style="color: var(--color-light-on-surface-variant); text-decoration: underline;">
                Remove
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  async function fetchCart() {
    const res = await fetch(`${config.routes.cartUrl}.js`, {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) throw new Error('Unable to fetch cart');
    return res.json();
  }

  async function changeCartQuantity(key, quantity) {
    const res = await fetch(`${config.routes.cartChangeUrl}.js`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ id: key, quantity: Math.max(0, Number(quantity)) }),
    });
    if (!res.ok) throw new Error('Unable to update cart');
    const cart = await res.json();
    renderCartDrawer(cart);
    return cart;
  }

  async function addToCartFromForm(form) {
    const submitBtn = form.querySelector('[type="submit"]');
    const originalLabel = submitBtn ? submitBtn.innerHTML : '';
    const errorEl = form.querySelector('[data-product-error]');
    if (errorEl) {
      errorEl.hidden = true;
      errorEl.textContent = '';
    }
    if (submitBtn) submitBtn.disabled = true;

    try {
      const formData = new FormData(form);
      const res = await fetch(`${config.routes.cartAddUrl}.js`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.description || data.message || 'Unable to add item to bag');
      }

      const cart = await fetchCart();
      renderCartDrawer(cart);

      document.querySelectorAll('[data-open-overlay="CartDrawer"]').forEach((btn) => {
        btn.classList.remove('is-cart-pulsing');
        void btn.offsetWidth;
        btn.classList.add('is-cart-pulsing');
        setTimeout(() => btn.classList.remove('is-cart-pulsing'), 560);
      });

      const drawer = document.getElementById('CartDrawer');
      if (config.cartType === 'drawer' && drawer) {
        openOverlay(drawer);
      } else {
        window.location.href = config.routes.cartUrl;
      }
    } catch (err) {
      if (errorEl) {
        errorEl.textContent = err.message;
        errorEl.hidden = false;
      }
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        if (originalLabel) submitBtn.innerHTML = originalLabel;
      }
    }
  }

  /* ==========================================================================
     PREDICTIVE SEARCH DRAWER
     ========================================================================== */
  let searchDebounce = null;

  async function runPredictiveSearch(query, resultsEl) {
    const trimmed = query.trim();
    if (!trimmed) {
      resultsEl.innerHTML = '';
      return;
    }

    try {
      const url = `${config.routes.predictiveSearchUrl}.json?q=${encodeURIComponent(
        trimmed
      )}&resources[type]=product,article,page&resources[limit]=6`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error('Search unavailable');
      const data = await res.json();
      const products = (data.resources && data.resources.results && data.resources.results.products) || [];

      if (products.length === 0) {
        resultsEl.innerHTML = `
          <div style="padding: 24px 0; text-align: center;">
            <p class="font-title text-title-md">${escapeHtml(
              config.strings.searchNoResults.replace('[terms]', trimmed)
            )}</p>
          </div>
        `;
        return;
      }

      resultsEl.innerHTML = products
        .map((product) => {
          const thumb = product.featured_image && product.featured_image.url
            ? `<img src="${escapeHtml(product.featured_image.url)}" alt="${escapeHtml(product.title)}" style="width: 56px; height: 56px; object-fit: contain; border: 1px solid var(--color-light-outline-variant); background: #fff; flex-shrink: 0;">`
            : '';
          return `
            <a href="${escapeHtml(product.url)}" style="padding: 16px 0; border-bottom: 1px solid var(--color-light-outline-variant); display: flex; align-items: center; justify-content: space-between; gap: 16px;">
              <div style="display: flex; align-items: center; gap: 16px; min-width: 0;">
                ${thumb}
                <div style="min-width: 0;">
                  <p class="font-title text-title-md truncate" style="color: var(--color-light-on-surface);">${escapeHtml(product.title)}</p>
                  ${product.type ? `<p class="font-mono text-mono-sm uppercase" style="color: var(--color-light-on-surface-variant);">${escapeHtml(product.type)}</p>` : ''}
                </div>
              </div>
              <span class="font-mono text-mono-sm tabular-nums" style="flex-shrink: 0;">${formatMoney(Number(product.price) * 100)}</span>
            </a>
          `;
        })
        .join('');
    } catch {
      resultsEl.innerHTML = '';
    }
  }

  /* ==========================================================================
     PRODUCT VARIANT CONTROLLER (PDP & QUICK FORMS)
     ========================================================================== */
  function initProductForm(root) {
    if (!root || root.dataset.initialized === 'true') return;
    root.dataset.initialized = 'true';

    const variantsScript = root.querySelector('[data-product-variants]');
    if (!variantsScript) return;

    let variants = [];
    try {
      variants = JSON.parse(variantsScript.textContent || '[]');
      if (!Array.isArray(variants)) return;
    } catch {
      return;
    }

    const idInput = root.querySelector('input[name="id"]');
    const priceEl = root.querySelector('[data-product-price]');
    const compareEl = root.querySelector('[data-product-compare-price]');
    const submitBtn = root.querySelector('[data-add-to-cart]');
    const submitText = root.querySelector('[data-add-to-cart-text]');

    function getSelectedOptions() {
      const selects = Array.from(root.querySelectorAll('[data-option-index]'));
      return selects.map((group) => {
        if (group.tagName === 'SELECT') return group.value;
        const checked = group.querySelector('input[type="radio"]:checked');
        return checked ? checked.value : '';
      });
    }

    function updateVariantState() {
      const selected = getSelectedOptions();
      const matched = variants.find((v) =>
        selected.every((val, idx) => v.options[idx] === val)
      );

      root.querySelectorAll('[data-option-value]').forEach((label) => {
        const input = label.querySelector('input[type="radio"]');
        if (input) {
          label.classList.toggle('is-selected', input.checked);
        }
      });

      if (!matched) {
        if (submitBtn) submitBtn.disabled = true;
        if (submitText) submitText.textContent = config.strings.unavailable;
        return;
      }

      if (idInput) idInput.value = matched.id;
      if (priceEl) animateNumberFlow(priceEl, formatMoney(matched.price));

      if (compareEl) {
        if (matched.compare_at_price && matched.compare_at_price > matched.price) {
          compareEl.textContent = formatMoney(matched.compare_at_price);
          compareEl.hidden = false;
        } else {
          compareEl.hidden = true;
        }
      }

      if (submitBtn && submitText) {
        if (matched.available) {
          submitBtn.disabled = false;
          submitText.textContent = config.strings.addToCart;
        } else {
          submitBtn.disabled = true;
          submitText.textContent = config.strings.soldOut;
        }
      }

      if (root.dataset.updateUrl === 'true' && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        url.searchParams.set('variant', matched.id);
        window.history.replaceState({}, '', url.toString());
      }
    }

    root.addEventListener('change', (e) => {
      if (e.target.closest('[data-option-index]')) {
        updateVariantState();
        const selected = getSelectedOptions();
        const matched = variants.find((v) =>
          selected.every((val, idx) => v.options[idx] === val)
        );
        const mediaId = matched?.featured_media?.id;
        if (mediaId) {
          const matchingThumb = root.querySelector(`[data-product-thumb][data-media-id="${mediaId}"]`);
          if (matchingThumb) matchingThumb.click();
        }
      }
    });

    const mainMediaWrap = root.querySelector('[data-product-main-media]');
    const mainImg = mainMediaWrap ? mainMediaWrap.querySelector('img') : null;
    root.querySelectorAll('[data-product-thumb]').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        if (!mainImg) return;
        const src = thumb.dataset.mediaSrc;
        const alt = thumb.dataset.mediaAlt || '';
        if (src) {
          mainImg.src = src;
          mainImg.removeAttribute('srcset');
          mainImg.alt = alt;
        }
        root.querySelectorAll('[data-product-thumb]').forEach((btn) => {
          btn.style.borderColor = btn === thumb ? 'var(--color-light-on-surface)' : 'var(--color-light-outline-variant)';
        });
      });
    });
  }

  /* ==========================================================================
     TESTIMONIALS CAROUSEL (SECTION-SCOPED)
     ========================================================================== */
  function initTestimonialsSection(section) {
    if (!section || section.dataset.initialized === 'true') return;
    section.dataset.initialized = 'true';

    const slidesScript = section.querySelector('[data-reviews-json]');
    if (!slidesScript) return;

    let reviews = [];
    try {
      reviews = JSON.parse(slidesScript.textContent || '[]');
    } catch {
      return;
    }
    if (reviews.length === 0) return;

    let activeIndex = 0;
    const quoteEl = section.querySelector('[data-review-quote]');
    const authorEl = section.querySelector('[data-review-author]');
    const metaEl = section.querySelector('[data-review-meta]');
    const indexEl = section.querySelector('[data-review-index]');
    const starsEl = section.querySelector('[data-review-stars]');
    const quoteMarkEl = section.querySelector('.reviews-left__top > span');
    const metaWrap = section.querySelector('[data-review-meta-wrap]');
    const tabs = Array.from(section.querySelectorAll('[data-review-tab]'));
    const toggleBtn = section.querySelector('[data-reviews-toggle]');
    const panelEl = section.querySelector('[data-reviews-panel]');
    const filterButtons = Array.from(section.querySelectorAll('[data-review-filter]'));
    const reviewCards = Array.from(section.querySelectorAll('[data-review-card]'));
    const filterCountEl = section.querySelector('[data-reviews-filter-count]');

    const pad2 = (n) => (n < 10 ? `0${n}` : String(n));

    function renderStars(rating) {
      if (!starsEl) return;
      const val = Number(rating) || 5;
      const full = Math.floor(val);
      const hasHalf = val - full >= 0.4;
      const starSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/></svg>';
      const halfSvg = '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4V6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>';
      starsEl.setAttribute('aria-label', `${val} out of 5 stars`);
      starsEl.innerHTML = starSvg.repeat(full) + (hasHalf ? halfSvg : '');
    }

    function replayAnim(el, removeClasses, addClass) {
      if (!el) return;
      removeClasses.forEach((c) => el.classList.remove(c));
      void el.offsetWidth;
      el.classList.add(addClass);
    }

    function render(index, explicitDir) {
      const nextIdx = (index + reviews.length) % reviews.length;
      const dir = explicitDir || (nextIdx < activeIndex ? 'prev' : 'next');
      activeIndex = nextIdx;
      const r = reviews[activeIndex];

      if (quoteEl) quoteEl.textContent = r.quote;
      if (authorEl) authorEl.textContent = r.author;
      if (metaEl) metaEl.textContent = r.meta;
      if (indexEl) indexEl.textContent = `${pad2(activeIndex + 1)} / ${pad2(reviews.length)}`;
      renderStars(r.rating);
      tabs.forEach((tab, idx) => {
        tab.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
      });

      replayAnim(quoteEl, ['is-review-next', 'is-review-prev'], dir === 'next' ? 'is-review-next' : 'is-review-prev');
      replayAnim(metaWrap, ['is-review-meta'], 'is-review-meta');
      replayAnim(quoteMarkEl, ['is-review-mark'], 'is-review-mark');
    }

    section.addEventListener('click', (e) => {
      if (e.target.closest('[data-review-prev]')) {
        render(activeIndex - 1, 'prev');
      } else if (e.target.closest('[data-review-next]')) {
        render(activeIndex + 1, 'next');
      } else if (e.target.closest('[data-reviews-toggle]') && toggleBtn && panelEl) {
        const isOpen = !panelEl.hidden;
        panelEl.hidden = isOpen;
        toggleBtn.setAttribute('aria-expanded', isOpen ? 'false' : 'true');
        toggleBtn.textContent = isOpen
          ? (toggleBtn.dataset.labelOpen || 'View All Reviews')
          : (toggleBtn.dataset.labelClose || 'Hide All Reviews');
      } else {
        const filterBtn = e.target.closest('[data-review-filter]');
        if (filterBtn) {
          const group = filterBtn.dataset.reviewFilter || 'all';
          filterButtons.forEach((btn) => btn.classList.toggle('is-active', btn === filterBtn));
          let visibleCount = 0;
          reviewCards.forEach((card) => {
            const match = group === 'all' || card.dataset.reviewGroup === group;
            card.hidden = !match;
            if (match) visibleCount += 1;
          });
          if (filterCountEl) {
            filterCountEl.textContent = `Showing ${visibleCount} of ${reviewCards.length} Reviews`;
          }
          return;
        }
        const tab = e.target.closest('[data-review-tab]');
        if (tab) {
          render(Number(tab.dataset.reviewTab || 0));
        }
      }
    });

    section.addEventListener('shopify:block:select', (e) => {
      const idx = reviews.findIndex((r) => r.blockId === e.detail.blockId);
      if (idx >= 0) render(idx);
    });
  }

  /* ==========================================================================
     SCENT FINDER QUIZ
     ========================================================================== */
  function initScentQuiz(modal) {
    if (!modal || modal.dataset.initialized === 'true') return;
    modal.dataset.initialized = 'true';

    const productsScript = modal.querySelector('[data-quiz-products]');
    let quizProducts = {};
    try {
      quizProducts = JSON.parse(productsScript ? productsScript.textContent : '{}');
    } catch {
      quizProducts = {};
    }

    const questions = Array.from(modal.querySelectorAll('[data-quiz-step]'));
    const resultPanel = modal.querySelector('[data-quiz-result]');
    const stepLabel = modal.querySelector('[data-quiz-step-label]');
    let currentStep = 0;
    let scores = { moon_dust: 0, of_our_own: 0, nostalgia: 0 };

    function showStep(stepIdx) {
      currentStep = stepIdx;
      questions.forEach((q, idx) => {
        q.hidden = idx !== stepIdx;
      });
      if (resultPanel) resultPanel.hidden = true;
      if (stepLabel) {
        stepLabel.textContent = `Scent Finder Quiz · Question 0${stepIdx + 1} of 0${questions.length}`;
      }
    }

    function showResult() {
      const winnerKey = Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
      const product = quizProducts[winnerKey] || Object.values(quizProducts)[0];
      questions.forEach((q) => { q.hidden = true; });
      if (!resultPanel || !product) return;

      resultPanel.hidden = false;
      if (stepLabel) stepLabel.textContent = 'Your Signature Pairing';

      const img = resultPanel.querySelector('[data-quiz-result-img]');
      const subtitle = resultPanel.querySelector('[data-quiz-result-subtitle]');
      const title = resultPanel.querySelector('[data-quiz-result-title]');
      const desc = resultPanel.querySelector('[data-quiz-result-desc]');
      const link = resultPanel.querySelector('[data-quiz-result-link]');
      const variantInput = resultPanel.querySelector('input[name="id"]');
      const addBtn = resultPanel.querySelector('[data-quiz-add-btn]');

      if (img && product.image) {
        img.src = product.image;
        img.alt = product.title;
      }
      if (subtitle) subtitle.textContent = product.subtitle || '';
      if (title) title.textContent = product.title;
      if (desc) desc.textContent = product.description || '';
      if (link) {
        if (product.url) {
          link.href = product.url;
          link.hidden = false;
        } else {
          link.hidden = true;
        }
      }
      if (variantInput && product.variantId) variantInput.value = product.variantId;
      if (addBtn) addBtn.hidden = !product.variantId;
    }

    modal.addEventListener('click', (e) => {
      const optionBtn = e.target.closest('[data-quiz-choice]');
      if (optionBtn) {
        const key = optionBtn.dataset.quizChoice;
        scores[key] = (scores[key] || 0) + 1;
        if (currentStep + 1 < questions.length) {
          showStep(currentStep + 1);
        } else {
          showResult();
        }
      }

      if (e.target.closest('[data-quiz-reset]')) {
        scores = { moon_dust: 0, of_our_own: 0, nostalgia: 0 };
        showStep(0);
      }
    });
  }

  /* ==========================================================================
     FEATURED SCENTS CAROUSEL (SMOOTH LEFT / RIGHT SCROLL)
     ========================================================================== */
  function initFeaturedCarousel(section) {
    if (!section || section.dataset.carouselInit === 'true') return;
    const track = section.querySelector('[data-featured-track]');
    if (!track) return;
    section.dataset.carouselInit = 'true';

    const prevBtn = section.querySelector('[data-featured-prev]');
    const nextBtn = section.querySelector('[data-featured-next]');

    function updateButtons() {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
      if (prevBtn) prevBtn.disabled = track.scrollLeft <= 4;
      if (nextBtn) nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
    }

    function getStep() {
      const firstCard = track.querySelector('.scents-carousel__item, .product-card');
      if (!firstCard) return Math.max(280, Math.round(track.clientWidth * 0.9));
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '16') || 16;
      return firstCard.getBoundingClientRect().width + gap;
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        track.scrollBy({ left: -getStep(), behavior: 'smooth' });
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        track.scrollBy({ left: getStep(), behavior: 'smooth' });
      });
    }

    track.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons, { passive: true });
    updateButtons();

    section.addEventListener('shopify:block:select', (e) => {
      const targetBlock = section.querySelector(`[data-block-id="${e.detail.blockId}"]`);
      if (targetBlock) {
        targetBlock.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
      }
    });
  }

  /* ==========================================================================
     GLOBAL EVENT LISTENERS & THEME EDITOR HOOKS
     ========================================================================== */
  function initSectionBehaviors(container) {
    container.querySelectorAll('[data-product-form]').forEach(initProductForm);
    container.querySelectorAll('[data-testimonials]').forEach(initTestimonialsSection);
    container.querySelectorAll('[data-scent-quiz]').forEach(initScentQuiz);
    container.querySelectorAll('[data-featured-scents]').forEach(initFeaturedCarousel);
  }

  document.addEventListener('click', (e) => {
    const openTrigger = e.target.closest('[data-open-overlay]');
    if (openTrigger) {
      const targetId = openTrigger.getAttribute('data-open-overlay');
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        e.preventDefault();
        if (targetId === 'CartDrawer') {
          fetchCart().then(renderCartDrawer).catch(() => {});
        }
        openOverlay(targetEl);
      }
      return;
    }

    if (e.target.closest('[data-close-overlay]')) {
      const overlay = e.target.closest('[data-overlay]');
      closeOverlay(overlay);
      return;
    }

    if (e.target.matches('[data-overlay]')) {
      closeOverlay(e.target);
      return;
    }

    const qtyBtn = e.target.closest('[data-cart-qty-change]');
    if (qtyBtn) {
      e.preventDefault();
      changeCartQuantity(qtyBtn.dataset.lineKey, qtyBtn.dataset.nextQty).catch(() => {});
      return;
    }

    const scrollBtn = e.target.closest('[data-community-scroll]');
    if (scrollBtn) {
      const section = scrollBtn.closest('section');
      const track = section ? section.querySelector('[data-community-track]') : null;
      if (track) track.scrollBy({ left: 320, behavior: 'smooth' });
      return;
    }

    const relatedBtn = e.target.closest('[data-related-prev], [data-related-next]');
    if (relatedBtn) {
      const section = relatedBtn.closest('section');
      const track = section ? section.querySelector('[data-related-track]') : null;
      const dir = relatedBtn.hasAttribute('data-related-prev') ? -1 : 1;
      if (track) track.scrollBy({ left: dir * 340, behavior: 'smooth' });
      return;
    }

    const stepperBtn = e.target.closest('[data-qty-step]');
    if (stepperBtn) {
      const wrapper = stepperBtn.closest('.qty-stepper, .pdp-split-cta__qty');
      const input = wrapper ? wrapper.querySelector('input[type="number"]') : null;
      if (input) {
        const delta = Number(stepperBtn.dataset.qtyStep || 0);
        const min = Number(input.min || 1);
        const max = input.max ? Number(input.max) : Infinity;
        const nextVal = Math.min(max, Math.max(min, Number(input.value || min) + delta));
        input.value = String(nextVal);
        input.classList.remove('is-qty-punch');
        void input.offsetWidth;
        input.classList.add('is-qty-punch');
        input.dispatchEvent(new Event('change', { bubbles: true }));
      }
      return;
    }

    const scentsTrigger = e.target.closest('[data-scroll-to-scents]');
    if (scentsTrigger) {
      const target = document.querySelector('.section-featured-products');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('form[data-ajax-cart]');
    if (form && config.cartType === 'drawer') {
      e.preventDefault();
      addToCartFromForm(form);
    }
  });

  document.addEventListener('input', (e) => {
    const searchInput = e.target.closest('[data-predictive-search-input]');
    if (searchInput) {
      const container = searchInput.closest('[data-overlay]');
      const resultsEl = container ? container.querySelector('[data-predictive-search-results]') : null;
      if (!resultsEl) return;
      clearTimeout(searchDebounce);
      searchDebounce = setTimeout(() => {
        runPredictiveSearch(searchInput.value, resultsEl);
      }, 220);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllOverlays();
    }
  });

  /* ==========================================================================
     SCROLL CHOREOGRAPHY & POSE-TO-POSE REVEALS
     ========================================================================== */
  function initMotionChoreography(scope) {
    const root = document.documentElement;
    root.classList.add('motion-booted');

    if (!document.querySelector('.scroll-progress-bar')) {
      const bar = document.createElement('div');
      bar.className = 'scroll-progress-bar';
      bar.setAttribute('aria-hidden', 'true');
      document.body.appendChild(bar);
    }

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced && !root.dataset.scrollChoreoInit) {
      root.dataset.scrollChoreoInit = 'true';
      const progressBar = document.querySelector('.scroll-progress-bar');
      const heroMedia = document.querySelector('.hero-section__media');
      let rafId = 0;

      const updateScrollVars = () => {
        const y = window.scrollY;
        const maxScroll = Math.max(1, root.scrollHeight - window.innerHeight);
        const progress = Math.min(1, Math.max(0, y / maxScroll));

        if (progressBar) {
          progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        if (heroMedia && y < window.innerHeight * 1.3) {
          heroMedia.style.transform = `translate3d(0, ${(y * 0.14).toFixed(1)}px, 0) scale(1.04)`;
        }

        rafId = 0;
      };

      const onScroll = () => {
        if (!rafId) rafId = window.requestAnimationFrame(updateScrollVars);
      };

      updateScrollVars();
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll, { passive: true });
    }

    const targetRoot = scope || document;
    const reveals = [];
    targetRoot.querySelectorAll('.product-card').forEach((el, idx) => {
      el.setAttribute('data-theme-reveal', 'bottle');
      el.style.setProperty('--delay', `${(idx % 4) * 80}ms`);
      reveals.push(el);
    });
    targetRoot.querySelectorAll('.split-grid-12 > *, .values-grid > *, .craft-split > *').forEach((el, idx) => {
      el.setAttribute('data-theme-reveal', 'up');
      el.style.setProperty('--delay', `${(idx % 4) * 70}ms`);
      reveals.push(el);
    });

    if (prefersReduced || typeof IntersectionObserver === 'undefined') {
      reveals.forEach((el) => el.classList.add('is-inview'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-inview');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    reveals.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94 && rect.bottom > 0) {
        el.classList.add('is-inview');
      } else {
        observer.observe(el);
      }
    });
  }

  /* ==========================================================================
     NUMBERFLOW ROLLING PRICE HELPER
     ========================================================================== */
  function animateNumberFlow(el, formattedText) {
    if (!el) return;
    const text = String(formattedText || '');
    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      el.textContent = text;
      return;
    }

    const prevText = el.dataset.nfValue || el.textContent || '';
    el.dataset.nfValue = text;
    el.setAttribute('aria-label', text);
    el.classList.add('nf-price');

    const prevChars = prevText.replace(/[^\d]/g, '').split('');
    const nextChars = text.split('');
    let digitCursor = 0;
    const totalDigits = text.replace(/[^\d]/g, '').length;

    const inner = document.createElement('span');
    inner.className = 'nf-price__inner';
    inner.setAttribute('aria-hidden', 'true');

    const reels = [];

    nextChars.forEach((ch) => {
      if (ch >= '0' && ch <= '9') {
        const win = document.createElement('span');
        win.className = 'nf-price__digit-window';
        const reel = document.createElement('span');
        reel.className = 'nf-price__reel';
        for (let d = 0; d <= 9; d += 1) {
          const span = document.createElement('span');
          span.className = 'nf-price__digit';
          span.textContent = String(d);
          reel.appendChild(span);
        }
        const fromIdx = prevChars.length - totalDigits + digitCursor;
        const startDigit = fromIdx >= 0 && prevChars[fromIdx] ? Number(prevChars[fromIdx]) : 0;
        const endDigit = Number(ch);
        const delayMs = Math.min(140, Math.max(0, (totalDigits - digitCursor - 1) * 28));
        reel.style.transition = 'none';
        reel.style.transform = `translate3d(0, -${startDigit * 10}%, 0)`;
        win.appendChild(reel);
        inner.appendChild(win);
        reels.push({ reel, endDigit, delayMs });
        digitCursor += 1;
      } else {
        const stat = document.createElement('span');
        stat.className = 'nf-price__static';
        stat.textContent = ch;
        inner.appendChild(stat);
      }
    });

    el.innerHTML = '';
    el.appendChild(inner);

    window.requestAnimationFrame(() => {
      reels.forEach(({ reel, endDigit, delayMs }) => {
        reel.style.transition = '';
        reel.style.transitionDelay = `${delayMs}ms`;
        reel.style.transform = `translate3d(0, -${endDigit * 10}%, 0)`;
      });
    });
  }

  /* ==========================================================================
     GOOEY PRELOADER DISMISSAL (HOMEPAGE + FIRST VISIT)
     ========================================================================== */
  const PRELOADER_SESSION_KEY = 'arce_preloader_seen_v1';

  function markPreloaderSeen() {
    try {
      window.sessionStorage.setItem(PRELOADER_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  }

  function initPreloader() {
    const loader = document.getElementById('arce-preloader');
    if (!loader || loader.dataset.initialized === 'true') return;
    loader.dataset.initialized = 'true';

    if (document.documentElement.classList.contains('preloader-skip')) {
      loader.remove();
      return;
    }

    const countEl = loader.querySelector('[data-preloader-count]');
    const barEl = loader.querySelector('[data-preloader-bar]');
    const setVisualProgress = (val) => {
      const clamped = Math.max(0, Math.min(100, val));
      const rounded = Math.round(clamped);
      const label = `${String(rounded).padStart(2, '0')}%`;
      if (countEl && countEl.textContent !== label) countEl.textContent = label;
      if (barEl) barEl.style.transform = `scaleX(${(clamped / 100).toFixed(4)})`;
      loader.setAttribute('aria-label', `Loading ${label}`);
    };

    const prefersReduced =
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setVisualProgress(100);
      markPreloaderSeen();
      window.setTimeout(() => {
        loader.classList.add('is-exiting');
        document.documentElement.classList.add('preloader-skip');
        window.setTimeout(() => loader.remove(), 180);
      }, 120);
      return;
    }

    const startTime = performance.now();
    const minDuration = 900;
    const maxDuration = 10000;
    let dismissed = false;
    let isReady = false;
    let current = 0;
    let target = 16;
    let lastRendered = -1;
    let rafId = null;

    const raiseTarget = (next) => {
      target = Math.max(target, Math.min(isReady ? 100 : 94, next));
    };

    const tick = () => {
      if (!isReady) {
        const elapsed = performance.now() - startTime;
        raiseTarget(Math.min(78, (elapsed / 3200) * 78));
      }
      const speed = isReady ? 0.24 : 0.09;
      current += (target - current) * speed;
      if (isReady && 100 - current < 0.6) current = 100;
      const rounded = Math.round(current);
      if (rounded !== lastRendered) {
        lastRendered = rounded;
        setVisualProgress(current);
      }

      if (isReady && current === 100 && !dismissed) {
        dismissed = true;
        const wait = Math.max(120, minDuration - (performance.now() - startTime));
        window.setTimeout(() => {
          markPreloaderSeen();
          loader.classList.add('is-exiting');
          window.setTimeout(() => {
            document.documentElement.classList.add('preloader-skip');
            loader.remove();
          }, 620);
        }, wait);
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const markReady = () => {
      if (isReady) return;
      isReady = true;
      target = 100;
    };

    const waitForWindowLoad = () =>
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

    const waitForFonts = () => {
      if (!document.fonts || typeof document.fonts.ready?.then !== 'function') {
        return Promise.resolve();
      }
      const timeout = new Promise((resolve) => window.setTimeout(resolve, 2000));
      return Promise.race([document.fonts.ready.catch(() => {}), timeout]);
    };

    const waitForPageImages = () => {
      const imgs = Array.from(document.querySelectorAll('img'));
      if (imgs.length === 0) return Promise.resolve();

      // Switch lazy hero/product images to eager while the preloader is shown
      // so products are already loaded before scrolling.
      imgs.forEach((img) => {
        if (img.loading === 'lazy') {
          img.loading = 'eager';
        }
      });

      let loadedCount = 0;
      const total = imgs.length;

      return Promise.all(
        imgs.map(
          (img) =>
            new Promise((resolve) => {
              let settled = false;
              const finish = () => {
                if (settled) return;
                settled = true;
                const bump = () => {
                  loadedCount += 1;
                  raiseTarget(30 + (loadedCount / total) * 64);
                  resolve();
                };
                if (typeof img.decode === 'function' && img.naturalWidth > 0) {
                  img.decode().catch(() => {}).finally(bump);
                } else {
                  bump();
                }
              };
              if (img.complete && img.naturalWidth > 0) {
                finish();
                return;
              }
              if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) {
                img.addEventListener('load', finish, { once: true });
                img.addEventListener('error', finish, { once: true });
                window.setTimeout(finish, 1800);
                return;
              }
              img.addEventListener('load', finish, { once: true });
              img.addEventListener('error', finish, { once: true });
            })
        )
      );
    };

    Promise.all([
      waitForWindowLoad().then(() => raiseTarget(35)),
      waitForFonts(),
      waitForPageImages(),
    ])
      .catch(() => {})
      .finally(markReady);

    window.setTimeout(() => {
      if (rafId && dismissed) window.cancelAnimationFrame(rafId);
      markReady();
    }, maxDuration);
  }

  /* ==========================================================================
     IMAGE DOWNLOAD SKELETON SHIMMER
     ========================================================================== */
  function initImageSkeletons(container) {
    const scope = container || document;
    scope.querySelectorAll('img[data-img-skeleton]').forEach((img) => {
      if (img.dataset.skeletonInit === 'true') return;
      img.dataset.skeletonInit = 'true';

      const markLoaded = () => {
        img.classList.remove('is-loading');
        img.classList.add('is-loaded');
      };

      if (img.complete && img.naturalWidth > 0) {
        markLoaded();
      } else {
        img.addEventListener('load', markLoaded, { once: true });
        img.addEventListener('error', markLoaded, { once: true });
      }
    });
  }

  /* ==========================================================================
     LIGHTWEIGHT INTERNAL PAGE TRANSITIONS (NO PRELOADER REPLAY)
     ========================================================================== */
  function initPageTransitions() {
    const doc = document.documentElement;
    if (doc.dataset.pageTransitionsInit === 'true') return;
    doc.dataset.pageTransitionsInit = 'true';

    const mainContent = document.getElementById('MainContent');
    if (doc.classList.contains('page-is-entering')) {
      const clearEnter = () => doc.classList.remove('page-is-entering');
      if (mainContent) {
        mainContent.addEventListener('animationend', clearEnter, { once: true });
      }
      window.setTimeout(clearEnter, 360);
    }

    let isNavigating = false;

    const clearLeavingState = () => {
      isNavigating = false;
      doc.classList.remove('page-is-leaving');
      doc.classList.remove('page-is-entering');
    };

    // Ensure browser back/forward (bfcache) restores immediately and stays interactive
    window.addEventListener('pageshow', (event) => {
      if (event.persisted || isNavigating || doc.classList.contains('page-is-leaving')) {
        clearLeavingState();
      }
    });

    const skipPrefixes = [
      '/checkout',
      '/admin',
      '/cart/add',
      '/cart/change',
      '/cart/update',
      '/cart/clear',
      '/account/logout',
      '/challenge',
      '/cdn/',
      '/services/'
    ];

    document.addEventListener('click', (e) => {
      if (e.defaultPrevented || isNavigating) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (window.Shopify && window.Shopify.designMode) return;

      const prefersReduced =
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) return;

      const link = e.target.closest('a[href]');
      if (!link) return;
      if (
        link.hasAttribute('download') ||
        link.hasAttribute('data-no-transition') ||
        link.hasAttribute('data-open-overlay')
      ) {
        return;
      }

      const targetAttr = link.getAttribute('target');
      if (targetAttr && targetAttr !== '_self') return;

      const rawHref = (link.getAttribute('href') || '').trim();
      if (
        !rawHref ||
        rawHref.startsWith('#') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:') ||
        rawHref.startsWith('javascript:')
      ) {
        return;
      }

      let nextUrl;
      try {
        nextUrl = new URL(link.href, window.location.href);
      } catch {
        return;
      }

      if (nextUrl.origin !== window.location.origin) return;
      if (nextUrl.pathname === window.location.pathname && nextUrl.search === window.location.search) {
        return;
      }
      if (skipPrefixes.some((prefix) => nextUrl.pathname.startsWith(prefix))) {
        return;
      }

      e.preventDefault();
      isNavigating = true;
      markPreloaderSeen();
      doc.classList.add('page-is-leaving');

      window.setTimeout(() => {
        window.location.assign(nextUrl.href);
      }, 150);
    });
  }

  initPreloader();

  document.addEventListener('DOMContentLoaded', () => {
    initPreloader();
    initPageTransitions();
    initImageSkeletons(document);
    initSectionBehaviors(document);
    initMotionChoreography(document);
  });

  document.addEventListener('shopify:section:load', (e) => {
    initImageSkeletons(e.target);
    initSectionBehaviors(e.target);
    initMotionChoreography(e.target);
  });
})();
