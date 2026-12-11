(() => {
  if (window.zsCartSyncReady) return;
  window.zsCartSyncReady = true;

  const root = window.Shopify?.routes?.root || '/';
  let timer = 0;
  let syncing = false;
  let revision = 0;
  let pending = false;

  function syncBag(cart) {
    const icon = document.getElementById('cart-icon-bubble');
    if (!icon) return;

    let bubble = icon.querySelector('.cart-count-bubble');
    const count = Number(cart?.item_count || 0);

    if (count && !bubble) {
      bubble = document.createElement('div');
      bubble.className = 'cart-count-bubble';
      bubble.innerHTML = '<span aria-hidden="true"></span><span class="visually-hidden"></span>';
      icon.appendChild(bubble);
    }

    if (!count) {
      bubble?.remove();
      return;
    }

    const number = bubble?.querySelector('[aria-hidden="true"]');
    if (number) number.textContent = count < 100 ? String(count) : '';

    const spoken = bubble?.querySelector('.visually-hidden');
    if (spoken) spoken.textContent = `${count} items in cart`;
  }

  async function refreshDrawer() {
    const drawer = document.querySelector('cart-drawer');
    const currentInner = drawer?.querySelector('#CartDrawer .drawer__inner');
    if (!drawer || !currentInner) return;

    const wasOpen = drawer.classList.contains('active');
    const url = new URL(root, location.origin);
    url.searchParams.set('sections', 'cart-drawer');

    const response = await window.fetch(url.toString(), {
      credentials: 'same-origin',
      headers: { 'X-ZS-Cart-Sync': '1' }
    });
    if (!response.ok) return;

    const sections = await response.json();
    const html = sections['cart-drawer'];
    if (!html) return;

    const fresh = new DOMParser().parseFromString(html, 'text/html').querySelector('cart-drawer');
    const freshInner = fresh?.querySelector('#CartDrawer .drawer__inner');
    if (!fresh || !freshInner) return;

    currentInner.innerHTML = freshInner.innerHTML;
    drawer.classList.toggle('is-empty', fresh.classList.contains('is-empty'));
    currentInner.classList.toggle('is-empty', freshInner.classList.contains('is-empty'));

    // Never let a background sync change whether the drawer is open.
    drawer.classList.toggle('active', wasOpen);
  }

  async function syncCart() {
    if (syncing) { pending = true; return; }
    syncing = true;
    const version = revision;
    try {
      const response = await window.fetch(`${root}cart.js`, {
        credentials: 'same-origin', cache: 'no-store',
        headers: { Accept: 'application/json', 'X-ZS-Cart-Sync': '1' }
      });
      if (!response.ok) return;
      const cart = await response.json();
      if (version !== revision) return;
      await refreshDrawer();
      if (version !== revision) return;
      syncBag(cart);
      document.dispatchEvent(new CustomEvent('zs:cart-synced', { detail: { cart } }));
    } catch (error) {
      console.warn('ZinniaSeeds cart sync failed', error);
    } finally {
      syncing = false;
      if (pending || version !== revision) { pending = false; scheduleSync(0); }
    }
  }

  function scheduleSync(delay = 120) {
    revision++;
    clearTimeout(timer);
    timer = window.setTimeout(syncCart, delay);
  }

  function isCartMutation(url, method) {
    try {
      const parsed = new URL(String(url), location.origin);
      if (parsed.origin !== location.origin) return false;
      const path = parsed.pathname;
      return method !== 'GET' && /\/cart\/(add|change|update|clear)(\.js)?$/i.test(path);
    } catch (_) {
      return false;
    }
  }

  // Catch cart changes made by Magic Wishlist and other storefront code using fetch.
  const originalFetch = window.fetch.bind(window);
  window.fetch = async function(input, init = {}) {
    const request = input instanceof Request ? input : null;
    const url = request?.url || input;
    const method = String(init.method || request?.method || 'GET').toUpperCase();
    const response = await originalFetch(input, init);

    if (response.ok && isCartMutation(url, method)) scheduleSync();
    return response;
  };

  // Also catch apps/themes that use XMLHttpRequest instead of fetch.
  const originalOpen = XMLHttpRequest.prototype.open;
  const originalSend = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.open = function(method, url, ...args) {
    this.__zsCartMutation = isCartMutation(url, String(method || 'GET').toUpperCase());
    return originalOpen.call(this, method, url, ...args);
  };
  XMLHttpRequest.prototype.send = function(...args) {
    if (this.__zsCartMutation) {
      this.addEventListener('load', () => {
        if (this.status >= 200 && this.status < 300) scheduleSync();
      }, { once: true });
    }
    return originalSend.apply(this, args);
  };

  // Existing ZinniaSeeds silent-add code already emits this event.
  document.addEventListener('zs:cart-updated', () => scheduleSync(0));

  // Keep the bag honest after returning to a backgrounded tab/page.
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) scheduleSync(0);
  });
})();
