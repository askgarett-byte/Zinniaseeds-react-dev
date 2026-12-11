/* Wishlist page doorway back into the existing seed catalog. */
(()=>{
  const path=location.pathname.toLowerCase();
  if(!path.includes('wishlist'))return;
  let observer;
  function insert(){
    if(document.querySelector('.zs-wishlist-continue'))return true;
    const heading=[...document.querySelectorAll('h1,h2,h3')].find(el=>el.textContent.trim().toLowerCase()==='your seed wishlist');
    if(!heading)return false;
    const host=heading.parentElement;
    if(!host)return false;
    const link=document.createElement('a');
    link.className='zs-wishlist-continue';
    link.href='/collections/all-seeds';
    link.textContent='Continue shopping →';
    link.setAttribute('aria-label','Continue shopping in the seed catalog');
    link.addEventListener('click',event=>{
      if(!window.matchMedia('(max-width: 749px)').matches||!document.querySelector('[data-zs-collection-modal]'))return;
      event.preventDefault();
      document.dispatchEvent(new CustomEvent('zs:open-catalog-collection',{detail:{handle:'all-seeds'}}));
    });
    host.insertAdjacentElement('afterend',link);
    observer?.disconnect();
    return true;
  }
  function start(){if(insert())return;observer=new MutationObserver(insert);observer.observe(document.querySelector('main')||document.body,{childList:true,subtree:true});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
