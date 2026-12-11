(() => {
  const isWishlistPage = () => /wishlist/i.test(window.location.pathname + window.location.search);
  if (!isWishlistPage()) return;

  const BUTTON_ID = 'zs-wishlist-view-cart';

  function openCart(event) {
    event.preventDefault();

    if (window.Shopify?.actions?.openCart) {
      window.Shopify.actions.openCart();
      return;
    }

    const drawer = document.querySelector('cart-drawer');
    if (drawer && typeof drawer.open === 'function') {
      drawer.open();
      return;
    }

    window.location.href = '/cart';
  }

  function mountButton() {
    if (document.getElementById(BUTTON_ID)) return true;

    const main = document.getElementById('MainContent');
    if (!main) return false;

    const magicWishlist =
      main.querySelector('[class*="wishlist-page"]') ||
      main.querySelector('[class*="wishlist-container"]') ||
      main.querySelector('[id*="wishlist"]');

    if (!magicWishlist) return false;

    const wrapper = document.createElement('div');
    wrapper.className = 'zs-wishlist-view-cart-wrap page-width';

    const button = document.createElement('a');
    button.id = BUTTON_ID;
    button.className = 'button button--primary zs-wishlist-view-cart-button';
    button.href = '/cart';
    button.textContent = 'View Cart';
    button.addEventListener('click', openCart);

    wrapper.appendChild(button);

    const mountTarget = magicWishlist.closest('section') || magicWishlist.parentElement || magicWishlist;
    mountTarget.insertAdjacentElement('afterend', wrapper);
    return true;
  }

  function start() {
    if (mountButton()) return;

    const observer = new MutationObserver(() => {
      if (mountButton()) observer.disconnect();
    });

    observer.observe(document.body, { childList: true, subtree: true });
    window.setTimeout(() => observer.disconnect(), 15000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
