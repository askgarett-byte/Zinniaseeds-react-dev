(()=>{
 const modal=document.querySelector('[data-zs-collection-modal]');if(!modal||modal.dataset.ready)return;modal.dataset.ready='1';
 // Suppress multi-touch pinch zoom within the catalog modal, without blocking one-finger scrolling.
 const preventCatalogZoom=e=>{if(modal.open&&e.cancelable)e.preventDefault()};
 modal.addEventListener('gesturestart',preventCatalogZoom,{passive:false});
 modal.addEventListener('gesturechange',preventCatalogZoom,{passive:false});
 modal.addEventListener('touchmove',e=>{if(modal.open&&e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
 const productsEl=modal.querySelector('[data-zs-collection-products]'),merch=modal.querySelector('[data-zs-collection-merch]'),merchHeading=modal.querySelector('[data-zs-collection-merch-heading]'),titleLink=modal.querySelector('[data-zs-collection-title]'),back=modal.querySelector('[data-zs-collection-back]'),exploreToggle=modal.querySelector('[data-zs-explore-toggle]'),exploreChevron=modal.querySelector('[data-zs-explore-chevron]'),explore=modal.querySelector('[data-zs-explore]'),exploreOptions=modal.querySelector('[data-zs-explore-options]'),mq=matchMedia('(max-width:749px)');
 // Collapse both catalog shelves while browsing down; reveal them on an intentional upward scroll.
 const shelfRegion=modal.querySelector('.zs-collection-modal__merch-region');
 const syncShelfSpace=()=>{if(shelfRegion)modal.style.setProperty('--zs-catalog-shelf-height',shelfRegion.offsetHeight+'px')};
 if(shelfRegion&&typeof ResizeObserver!=='undefined')new ResizeObserver(syncShelfSpace).observe(shelfRegion);
 window.addEventListener('resize',syncShelfSpace,{passive:true});
 const catalogBar=modal.querySelector('.zs-collection-modal__bar');
 const syncCatalogBarHeight=()=>{if(catalogBar)modal.style.setProperty('--zs-catalog-bar-height',catalogBar.getBoundingClientRect().height+'px')};
 window.addEventListener('resize',syncCatalogBarHeight,{passive:true});
 syncCatalogBarHeight();
 let shelfLastY=0,shelfDirectionDistance=0,shelfDirection=0,shelfBrowsing=false;
 const beginShelfBrowsing=()=>{shelfBrowsing=true;shelfLastY=productsEl.scrollTop};
 productsEl.addEventListener('touchstart',beginShelfBrowsing,{passive:true});
 productsEl.addEventListener('wheel',beginShelfBrowsing,{passive:true});
 productsEl.addEventListener('pointerdown',beginShelfBrowsing,{passive:true});
 const resetShelfVisibility=()=>{modal.classList.remove('zs-collection-modal--shelves-hidden');shelfLastY=productsEl.scrollTop;shelfDirectionDistance=0;shelfDirection=0};
 productsEl.addEventListener('scroll',()=>{
  if(!modal.open)return;
  const y=productsEl.scrollTop,delta=y-shelfLastY;
  shelfLastY=y;
  if(!shelfBrowsing)return;
  if(y<28){resetShelfVisibility();return}
  if(Math.abs(delta)<1)return;
  const direction=delta>0?1:-1;
  if(direction!==shelfDirection){shelfDirection=direction;shelfDirectionDistance=0}
  shelfDirectionDistance+=Math.abs(delta);
  if(shelfDirectionDistance<(direction>0?36:48))return;
  // The initial shelf-sized landing space must scroll away before hiding the shelves.
  // Otherwise their exit exposes blank space instead of product cards.
  const shelfHeight=shelfRegion?.offsetHeight||220;
  if(direction>0&&y<shelfHeight)return;
  modal.classList.toggle('zs-collection-modal--shelves-hidden',direction>0);
  shelfDirectionDistance=0;
 },{passive:true});
 let collectionPages=new Map();
 let sourceLink=null,sourceScroll=0,loadToken=0,currentCart={items:[]},merchEntries=[],activeHandle='',scrollTick=0,exploreLoaded=false;
 const money=value=>new Intl.NumberFormat(undefined,{style:'currency',currency:window.Shopify?.currency?.active||'USD'}).format(Number(value)||0);
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[c]));
 const plain=html=>{const d=document.createElement('div');d.innerHTML=html||'';return(d.textContent||'').replace(/\s+/g,' ').trim()};
 const seedCount=p=>{const text=plain(p.body_html||'');const patterns=[/\b(?:about|approximately|approx\.?|roughly|around)?\s*(\d{1,4})\s*(?:seeds?|seed count)\b/i,/\b(\d{1,4})\s*[-–]?\s*seed\b/i];for(const re of patterns){const m=text.match(re);if(m)return m[1]+' seeds'}return''};
 const productInfo=a=>{const handle=a.dataset.handle;if(!handle)return null;return{handle:'product:'+handle,productHandle:handle,url:a.getAttribute('href'),title:a.dataset.title||a.textContent.trim(),image:a.dataset.image||'',isProduct:true,link:a}};
 const collectionInfo=a=>{try{const u=new URL(a.href,location.href),m=u.pathname.match(/^\/collections\/([^/]+)\/?$/);return m?{handle:decodeURIComponent(m[1]),url:u.pathname,title:(a.textContent||'').replace(/→/g,'').trim()||decodeURIComponent(m[1]).replace(/-/g,' ')}:null}catch{return null}};
 const manualMode=modal.querySelector('[data-zs-assigned-collections]')?.dataset.manualMode==='true';
 const featuredExploreEntries=[...modal.querySelectorAll('[data-zs-explore-featured-entry]')].map(link=>{const info=collectionInfo(link);return info?{...info,title:link.dataset.title||info.title,image:link.dataset.image||'',link}:null}).filter(Boolean);
 let buttonEntries=null,cartWorkspaceOpen=false,catalogSuspendedForCart=false;
 const assignedEntries=[...modal.querySelectorAll('[data-zs-assigned-collection]')].map(link=>{const info=collectionInfo(link);return info?{...info,title:link.dataset.title||info.title,image:link.dataset.image||'',link}:null}).filter(Boolean).filter((entry,index,array)=>array.findIndex(x=>x.handle===entry.handle)===index);
 const modalParam='zs_collection';
 const sessionKey='zs-catalog-return-v1';
 const saveCatalogReturn=()=>{try{sessionStorage.setItem(sessionKey,JSON.stringify({url:location.pathname+location.search+location.hash,handle:activeHandle,scroll:productsEl.scrollTop,entries:(buttonEntries||[]).map(x=>({handle:x.handle,title:x.title,url:x.url,image:x.image}))}))}catch{}};
 const getSavedReturn=()=>{try{return JSON.parse(sessionStorage.getItem(sessionKey)||'null')}catch{return null}};
 const linkForHandle=handle=>findCollectionLink(handle)||featuredExploreEntries.find(x=>x.handle===handle)?.link||assignedEntries.find(x=>x.handle===handle)?.link||buttonEntries?.find(x=>x.handle===handle)?.link||null;

 const modalUrl=handle=>{const u=new URL(location.href);if(handle)u.searchParams.set(modalParam,handle);else u.searchParams.delete(modalParam);return u.pathname+u.search+u.hash};
 const findCollectionLink=handle=>[...document.querySelectorAll('.section-collection-list a[href*="/collections/"]')].find(a=>collectionInfo(a)?.handle===handle)||null;
 const setModalHistory=(handle,mode='replace')=>history[mode+'State']({...history.state,zsCollectionModal:true,zsCollectionHandle:handle},'',modalUrl(handle));
 function neighbors(a){const section=a.closest('.section-collection-list');if(!section)return[];const seen=new Set(),arr=[];section.querySelectorAll('a[href*="/collections/"]').forEach(x=>{const i=collectionInfo(x);if(i&&!seen.has(i.handle)){seen.add(i.handle);arr.push({...i,link:x})}});return arr}
 function imageFor(entry){if(entry.image)return entry.image;const card=entry.link?.closest('.collection-card-wrapper')||entry.link?.closest('.card-wrapper')||entry.link?.closest('.collection-list__item'),imgEl=card?.querySelector('.card__media img')||card?.querySelector('img');return imgEl?.currentSrc||imgEl?.src||''}
 const catalogPromotions=()=>[...document.querySelectorAll('[data-zs-featured-product]')].map(link=>{const entry=productInfo(link);return entry?{...entry,label:link.dataset.label}:null}).filter(Boolean);
 function buildShelf(entries){const active=new Set(entries.map(entry=>entry.handle));return [...entries.map(entry=>({...entry,image:imageFor(entry),role:'destination'})),{handle:'__explore__',title:'More Collections',url:'#',image:'',isExplore:true,role:'discovery'},...catalogPromotions().filter(entry=>!active.has(entry.handle)).map(entry=>({...entry,isFeatured:true,role:'promotion'}))]}
 function navigateDestination(entry,entries=[entry]){if(!entry||entry.role==='discovery')return;buttonEntries=null;toggleExplore(false);if(!entry.isProduct)setModalHistory(entry.handle);loadPathway(entry,entry.link,{targetHandle:entry.handle,entriesOverride:entries})}
 function renderMerch(entries,activeInfo){
  merchEntries=buildShelf(entries);
  if(merchHeading)merchHeading.textContent='Browse Collections · '+entries.length;
  merch.innerHTML=merchEntries.map((x,i)=>'<button type="button" class="zs-collection-modal__merch-item'+(x.handle===activeInfo.handle?' is-active':'')+(x.isExplore?' is-explore':'')+(x.isFeatured?' is-featured':'')+'" data-zs-merch-index="'+i+'" aria-label="'+(x.isExplore?'Explore more ways to shop':(x.isFeatured?'View ':'Jump to ')+escape(x.title))+'"'+(x.handle===activeInfo.handle?' aria-current="true"':'')+'><span class="zs-collection-modal__merch-image-wrap">'+(x.isFeatured&&x.label?'<span class="zs-featured-label">'+escape(x.label)+'</span>':'')+(x.isExplore?'<span class="zs-collection-modal__merch-explore-label">More<br>Collections</span>':(x.image?'<img class="zs-collection-modal__merch-image" src="'+escape(x.image)+'" alt="" loading="lazy">':''))+'</span><span class="zs-collection-modal__merch-title">'+escape(x.title)+'</span></button>').join('')
 }
 function setActive(handle,{historyMode='replace',moveRail=true}={}){if(!handle||handle===activeHandle)return;activeHandle=handle;const idx=merchEntries.findIndex(x=>x.handle===handle),entry=merchEntries[idx];if(!entry)return;merch.querySelectorAll('.zs-collection-modal__merch-item').forEach((b,i)=>{const on=i===idx;b.classList.toggle('is-active',on);if(on)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')});if(entry.isExplore){titleLink.textContent='Explore More';titleLink.removeAttribute('href')}else{titleLink.textContent=entry.title;titleLink.href=entry.url;if(historyMode&&!entry.isProduct)setModalHistory(handle,historyMode)}if(moveRail)merch.querySelector('[data-zs-merch-index="'+idx+'"]')?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'center'})}
 async function cart(){const r=await fetch((window.Shopify?.routes?.root||'/')+'cart.js',{credentials:'same-origin',headers:{Accept:'application/json'}});if(!r.ok)throw Error('Cart read failed');return r.json()}
 function syncCart(c){currentCart=c||{items:[]};if(typeof renderCartWorkspace==='function')renderCartWorkspace();const byVariant=new Map((currentCart.items||[]).map(i=>[String(i.variant_id),i]));document.querySelectorAll('.zs-collection-modal__card,[data-zs-shared-cart-card]').forEach(card=>{const add=card.querySelector('[data-zs-modal-add]'),remove=card.querySelector('[data-zs-modal-remove]'),qty=card.querySelector('[data-zs-modal-qty]'),down=card.querySelector('[data-zs-modal-down]'),up=card.querySelector('[data-zs-modal-up]');if(!add)return;const item=byVariant.get(String(add.dataset.variantId)),quantity=item?.quantity||0,added=quantity>0;if(card.hasAttribute('data-zs-shared-cart-card')){card.classList.toggle('is-in-cart',added);add.hidden=false;add.disabled=!added&&add.dataset.available!=='true';add.textContent=added?'Added ✓':add.dataset.available==='true'?'Add to cart':'Sold out';add.setAttribute('aria-pressed',String(added));add.setAttribute('aria-label',added?'Added to cart. Tap to remove from cart.':add.textContent);return;}card.classList.toggle('is-in-cart',added);add.hidden=added;add.disabled=add.dataset.available!=='true';add.textContent=add.dataset.available==='true'?'Add to cart':'Sold out';if(remove)remove.hidden=true;if(qty){qty.hidden=!added;qty.querySelector('[data-zs-modal-qty-label]').textContent=quantity+' in cart';qty.dataset.lineKey=item?.key||'';qty.dataset.lineNumber=String(item?(currentCart.items||[]).indexOf(item)+1:0);qty.dataset.quantity=String(quantity);if(down){down.disabled=false;down.setAttribute('aria-label',quantity===1?'Remove from cart':'Decrease quantity');down.innerHTML=quantity===1?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13M10 11v6m4-6v6"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg>'}if(up)up.disabled=add.dataset.available!=='true'}})}

 const cartToggle=modal.querySelector('[data-zs-cart-toggle]'),cartWorkspace=modal.querySelector('[data-zs-cart-workspace]'),cartCount=modal.querySelector('[data-zs-cart-count]');
 function renderCartWorkspace(){const items=currentCart.items||[];cartCount.textContent=currentCart.item_count||0;cartToggle.setAttribute('aria-pressed',String(cartWorkspaceOpen));cartToggle.classList.toggle('is-cart-open',cartWorkspaceOpen);cartToggle.setAttribute('aria-label',cartWorkspaceOpen?'Return to collections':'View cart, '+(currentCart.item_count||0)+' items');merch.hidden=cartWorkspaceOpen;cartWorkspace.hidden=!cartWorkspaceOpen;if(!cartWorkspaceOpen)return;cartWorkspace.innerHTML='<div class="zs-collection-modal__cart-head"><strong>Your Cart ('+(currentCart.item_count||0)+')</strong><span>'+money((currentCart.total_price||0)/100)+'</span></div>'+(items.length?'<div class="zs-collection-modal__cart-items">'+items.map(i=>'<div class="zs-collection-modal__cart-item"><span class="zs-collection-modal__merch-image-wrap">'+(i.image?'<img class="zs-collection-modal__merch-image" src="'+escape(i.image)+'" alt="">':'')+'</span><span class="zs-collection-modal__cart-item-name">'+escape(i.product_title||i.title)+'<small>Qty '+i.quantity+'</small></span><button type="button" data-zs-workspace-remove="'+escape(i.key)+'" aria-label="Remove '+escape(i.product_title||i.title)+'">×</button></div>').join('')+'</div>':'<p class="zs-collection-modal__cart-empty">Your cart is empty.</p>')+'<a class="zs-collection-modal__cart-checkout" href="/checkout">Checkout</a>'}
 cartToggle.addEventListener('click',async()=>{const drawer=document.querySelector('cart-drawer');if(!drawer){return}try{syncCart(await cart())}catch{}catalogSuspendedForCart=true;modal.close();document.documentElement.style.overflow='';document.body.style.overflow='';drawer.open(cartToggle)});
 document.addEventListener('zs:cart-drawer-closed',()=>{if(!catalogSuspendedForCart)return;catalogSuspendedForCart=false;if(!mq.matches)return;document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';if(!modal.open)modal.showModal();cartToggle.focus({preventScroll:true});cart().then(syncCart).catch(()=>{})});
 document.addEventListener('zs:open-catalog-collection',()=>{catalogSuspendedForCart=false});
 cartWorkspace.addEventListener('click',async e=>{const b=e.target.closest('[data-zs-workspace-remove]');if(!b||b.disabled)return;b.disabled=true;try{const r=await fetch((window.Shopify?.routes?.root||'/')+'cart/change.js',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({id:b.dataset.zsWorkspaceRemove,quantity:0})});if(!r.ok)throw Error('Remove failed');announceCart(await r.json(),'','zs-catalog-cart-workspace')}catch{b.disabled=false;b.textContent='Retry ×'}});
 function announceCart(c,variant,source){syncCart(c);document.dispatchEvent(new CustomEvent('zs:cart-updated',{detail:{cart:c,source}}));if(typeof publish==='function'&&typeof PUB_SUB_EVENTS!=='undefined')publish(PUB_SUB_EVENTS.cartUpdate,{source,cartData:c,productVariantId:variant})}
 function renderCards(products){return products.map(p=>{const v=(p.variants||[]).find(x=>x.available)||(p.variants||[])[0],available=!!v?.available,img=p.images?.[0]?.src||p.images?.[0]||p.image?.src||'',url='/products/'+encodeURIComponent(p.handle),count=seedCount(p),exclusive=(p.tags||[]).some(t=>String(t).toLowerCase()==='zinniaseeds.com exclusive');return '<article class="zs-collection-modal__card" data-product-handle="'+escape(p.handle)+'"><a class="zs-collection-modal__image-link" href="'+url+'">'+(img?'<img class="zs-collection-modal__image" src="'+escape(img)+'" alt="'+escape(p.title)+'" loading="lazy">':'')+'</a><div class="zs-collection-modal__info"><div class="zs-collection-modal__title-line"><a class="zs-collection-modal__product-title" href="'+url+'">'+escape(p.title)+'</a>'+(count?'<span class="zs-collection-modal__seed-count">· '+escape(count)+'</span>':'')+'</div>'+(p.product_type?'<div class="zs-collection-modal__product-type"><em>'+escape(p.product_type)+'</em></div>':'')+(exclusive?'<div class="zs-collection-modal__exclusive">ZinniaSeeds.com Exclusive</div>':'')+'<div class="zs-collection-modal__price">'+money(v?.price||0)+'</div><div class="zs-collection-modal__shipping"><svg class="zs-collection-modal__shipping-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 6h11v10H3zM14 10h4l3 3v3h-7zM6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg><span>Free shipping $50+</span></div><div class="zs-collection-modal__actions"><button type="button" class="zs-collection-modal__add" data-zs-modal-add data-variant-id="'+escape(v?.id||'')+'" data-available="'+available+'">'+(available?'Add to cart':'Sold out')+'</button><div class="zs-collection-modal__qty" data-zs-modal-qty hidden><button type="button" data-zs-modal-down aria-label="Remove from cart"></button><span data-zs-modal-qty-label>1 in cart</span><button type="button" data-zs-modal-up aria-label="Increase quantity"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div></div></div></article>'}).join('')}
 function addCatalogWishlistHearts(){
  const app=window.wishlistApp;
  if(!app)return;
  productsEl.querySelectorAll('.zs-collection-modal__card').forEach(card=>{
   if(card.querySelector('.wishlist-heart-btn'))return;
   const handle=card.dataset.productHandle;
   if(!handle)return;
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='wishlist-heart-btn zs-wishlist-test-heart';
   btn.dataset.productId=handle;
   btn.dataset.productTitle=card.querySelector('.zs-collection-modal__product-title')?.textContent||handle;
   btn.dataset.productImage=card.querySelector('img')?.src||'';
   btn.dataset.variantId=card.querySelector('[data-zs-modal-add]')?.dataset.variantId||'';
   btn.setAttribute('aria-label','Add to wishlist');
   btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" fill="none" stroke="currentColor" stroke-width="2"/></svg>';
   btn.querySelector('svg').setAttribute('focusable','false');
   card.style.position='relative';
   card.querySelector(".zs-collection-modal__actions").appendChild(btn);
   app.updateButton?.(btn,app.heartIsActive?.(btn)||false,true);
  });
 }
 async function fetchCollection(entry,page=1){if(entry.isProduct){const r=await fetch('/products/'+encodeURIComponent(entry.productHandle)+'.js',{credentials:'same-origin',headers:{Accept:'application/json'}});if(!r.ok)throw Error('Product load failed');const p=await r.json();return [{...p,body_html:p.description||'',product_type:p.type||'',tags:Array.isArray(p.tags)?p.tags:[],images:(p.images||[]).map(src=>({src})),variants:(p.variants||[]).map(v=>({...v,price:Number(v.price)/100}))}]} const r=await fetch('/collections/'+encodeURIComponent(entry.handle)+'/products.json?limit=50'+(page>1?'&page='+page:''),{credentials:'same-origin',headers:{Accept:'application/json'}});if(!r.ok)throw Error('Collection load failed');const data=await r.json();return Array.isArray(data.products)?data.products:[]}
 function renderInlineDiscovery(section,entry){
  if(!section||entry.isProduct||section.querySelector('[data-zs-inline-discovery]'))return;
  const choices=featuredExploreEntries.filter(x=>!x.isProduct&&x.handle!==entry.handle);
  const definitions=[
   ['Shop by Flower',['zinnia-seeds','cosmos','snapdragons','bachelor-buttons','flower-seeds']],
   ['Shop by Colorway',['soft-neutrals','romantic-blush','peachy-sunset','moody-garden','fresh-lively']],
   ['Featured Collections',['seed-fundraiser','breeders-zinnia-seeds','pastel-zinnias','all-seeds']]
  ];
  const groups=definitions.map(([title,handles])=>({title,items:handles.map(h=>choices.find(x=>x.handle===h)).filter(Boolean).slice(0,4)})).filter(g=>g.items.length);
  if(!groups.length)return;
  const shelf=document.createElement('aside');shelf.className='zs-catalog-discovery';shelf.setAttribute('data-zs-inline-discovery','');
  shelf.innerHTML='<h3>More Collections</h3>'+groups.map(g=>'<div class="zs-catalog-discovery__group"><h4>'+escape(g.title)+'</h4><div class="zs-catalog-discovery__rail">'+g.items.map(x=>'<button type="button" data-zs-discovery-index="'+choices.indexOf(x)+'">'+(imageFor(x)?'<img src="'+escape(imageFor(x))+'" alt="" loading="lazy">':'<span class="zs-catalog-discovery__placeholder"></span>')+'<span>'+escape(x.title)+'</span></button>').join('')+'</div></div>').join('');
  shelf.addEventListener('click',e=>{const b=e.target.closest('[data-zs-discovery-index]');if(!b)return;const choice=choices[Number(b.dataset.zsDiscoveryIndex)];if(choice)navigateDestination(choice)});
  section.appendChild(shelf);
 }
 const recentKey='zs-catalog-recent-products-v1';
 function recentProducts(){try{const data=JSON.parse(localStorage.getItem(recentKey)||'[]');return Array.isArray(data)?data.filter(h=>typeof h==='string'&&/^[a-z0-9-]+$/i.test(h)):[]}catch{return []}}
 function rememberProduct(handle){if(!handle)return;try{localStorage.setItem(recentKey,JSON.stringify([handle,...recentProducts().filter(h=>h!==handle)].slice(0,20)))}catch{}}
 async function discoveryJSON(url,options={}){try{const r=await fetch(url,{credentials:'same-origin',...options});return r.ok?await r.json():null}catch{return null}}
 async function savedDiscoveryHandles(){
  const shop=window.Shopify?.shop;if(!shop)return [];
  const params=new URLSearchParams({shop}),headers={};let guest;try{guest=localStorage.getItem('wishlist_guest_token')}catch{}
  if(guest){params.set('guestToken',guest);headers['X-Guest-Token']=guest}
  const customer=window.shopifyCustomer;if(customer?.isLoggedIn&&customer.id)headers['X-Shopify-Customer-Id']=String(customer.id);
  const data=await discoveryJSON('/a/magic-wishlist?'+params,{headers,cache:'no-store'});
  return data?.success&&Array.isArray(data.wishlist?.items)?data.wishlist.items.map(x=>typeof x==='string'?x:x?.productHandle||x?.handle):[];
 }
 async function openDiscoveryProduct(x){
  const token=loadToken,root=window.Shopify?.routes?.root||'/';
  const a=document.createElement('a');a.href=root+'products/'+encodeURIComponent(x.handle);a.textContent=x.title;
  const productEntry={handle:'product:'+x.handle,productHandle:x.handle,title:x.title,image:x.image,url:a.href,link:a,isProduct:true};
  let route=null;
  try{const r=await fetch(a.href+'?section_id=zs-product-collection-route',{credentials:'same-origin'});if(r.ok){const doc=new DOMParser().parseFromString(await r.text(),'text/html'),link=doc.querySelector('[data-zs-product-route]');if(link){const info=collectionInfo(link);if(info&&info.handle!=='all-seeds'&&info.handle!=='all')route={...info,link,image:link.dataset.image||'',pinnedHandle:x.handle}}}}catch{}
  if(token!==loadToken||!modal.open)return;
  rememberProduct(x.handle);
  navigateDestination(route||productEntry);
 }
 async function renderProductDiscovery(section,entry,product,token){
  if(!section||!entry.isProduct||!product?.id)return;
  const root=window.Shopify?.routes?.root||'/',current=entry.productHandle,history=recentProducts();rememberProduct(current);
  const [recommended,saved]=await Promise.all([discoveryJSON(root+'recommendations/products.json?product_id='+encodeURIComponent(product.id)+'&limit=10&intent=related'),savedDiscoveryHandles()]);
  if(token!==loadToken||!section.isConnected||!modal.open)return;
  const seen=new Set([current]);
  const normalize=p=>{const raw=p?.featured_image||p?.image||p?.images?.[0];return {handle:p?.handle,title:p?.title,image:typeof raw==='string'?raw:raw?.src||''}};
  const valid=h=>typeof h==='string'&&/^[a-z0-9-]+$/i.test(h);
  const fetchHandles=async handles=>{const candidates=[...new Set(handles.filter(valid))].filter(h=>!seen.has(h)).slice(0,8);return (await Promise.all(candidates.map(h=>discoveryJSON(root+'products/'+encodeURIComponent(h)+'.js')))).filter(Boolean)};
  const take=items=>{const result=[];for(const p of items){const x=normalize(p);if(!valid(x.handle)||!x.title||seen.has(x.handle))continue;seen.add(x.handle);result.push(x);if(result.length===4)break}return result};
  const related=take(Array.isArray(recommended?.products)?recommended.products:[]);
  const savedItems=take(await fetchHandles(saved));
  const recentItems=take(await fetchHandles(history));
  if(token!==loadToken||!section.isConnected||!modal.open)return;
  const groups=[['You May Also Like',related],['Saved Seeds',savedItems],['Recently Viewed',recentItems]].filter(g=>g[1].length);
  if(!groups.length)return;
  const shelf=document.createElement('aside');shelf.className='zs-catalog-discovery';shelf.setAttribute('data-zs-product-discovery','');
  const choices=groups.flatMap(g=>g[1]);
  shelf.innerHTML=groups.map(([title,items])=>'<div class="zs-catalog-discovery__group"><h3>'+escape(title)+'</h3><div class="zs-catalog-discovery__rail">'+items.map(x=>'<button type="button" data-zs-product-discovery-index="'+choices.indexOf(x)+'">'+(x.image?'<img src="'+escape(x.image)+'" alt="" loading="lazy">':'<span class="zs-catalog-discovery__placeholder"></span>')+'<span>'+escape(x.title)+'</span></button>').join('')+'</div></div>').join('');
  shelf.addEventListener("click",e=>{const b=e.target.closest("[data-zs-product-discovery-index]");if(!b)return;const x=choices[Number(b.dataset.zsProductDiscoveryIndex)];if(x)openDiscoveryProduct(x)})
  section.appendChild(shelf);
 }
 async function loadPathway(info,a,{targetHandle=info.handle,entriesOverride=null,targetProduct=null}={}){const token=++loadToken,entries=entriesOverride?.length?entriesOverride:(buttonEntries?.length?buttonEntries:(manualMode&&assignedEntries.length?assignedEntries:[{...info,link:a}]));if(!entries.length)entries.push({...info,link:a});shelfBrowsing=false;toggleExplore(false);productsEl.scrollTo({top:0,behavior:'instant'});resetShelfVisibility();collectionPages.clear();renderMerch(entries,info);activeHandle='';setActive(targetHandle,{historyMode:null,moveRail:false});productsEl.innerHTML=entries.map(x=>'<section class="zs-collection-modal__chapter" data-zs-chapter="'+escape(x.handle)+'"><div class="zs-collection-modal__chapter-heading"><span class="zs-collection-modal__chapter-title">'+escape(x.title)+'</span></div><div class="zs-collection-modal__chapter-loading">Loading…</div></section>').join('');productsEl.scrollTo({top:0,behavior:'instant'});try{const [sets,c,pinned]=await Promise.all([Promise.all(entries.map(entry=>fetchCollection(entry,1))),cart(),Promise.all(entries.map(entry=>entry.pinnedHandle?fetchCollection({isProduct:true,productHandle:entry.pinnedHandle}).catch(()=>[]):Promise.resolve([])))]);if(token!==loadToken)return;currentCart=c;entries.forEach((entry,i)=>{if(!entry.image){const first=sets[i]?.find(p=>p.images?.length||p.image);const raw=first?.images?.[0]||first?.image;entry.image=typeof raw==='string'?raw:(raw?.src||'')}const section=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(entry.handle)+'"]'),list=sets[i]||[];if(section)section.innerHTML='<div class="zs-collection-modal__chapter-heading"><span class="zs-collection-modal__chapter-title">'+escape(entry.title)+'</span><span class="zs-collection-modal__chapter-count">'+list.length+(!entry.isProduct&&list.length===50?'+':'')+' products</span></div>'+renderCards(pinned[i]?.length?[pinned[i][0],...list.filter(p=>p.handle!==entry.pinnedHandle)]:list);collectionPages.set(entry.handle,{entry,page:1,count:list.length,hasMore:!entry.isProduct&&list.length===50,loading:false});if(entry.isProduct)renderProductDiscovery(section,entry,list[0],token).catch(()=>{});else if(list.length<50)renderInlineDiscovery(section,entry)});syncCart(currentCart);addCatalogWishlistHearts();renderMerch(entries,entries.find(x=>x.handle===targetHandle)||info);setActive(targetHandle,{historyMode:null,moveRail:false});requestAnimationFrame(()=>{const target=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(targetHandle)+'"]');if(token!==loadToken||!modal.open)return;syncShelfSpace();if(!shelfBrowsing){const first=productsEl.querySelector('[data-zs-chapter]');productsEl.scrollTo({top:target&&target!==first?Math.max(0,target.offsetTop-(shelfRegion?.offsetHeight||0)):0,behavior:'instant'});resetShelfVisibility();}if(targetProduct)focusShelfProduct(targetHandle,targetProduct,token)})}catch{if(token!==loadToken)return;productsEl.innerHTML='<div class="zs-collection-modal__empty">This catalog view could not load. <a href="'+escape(info.url)+'">Open the full collection</a>.</div>'}}
 async function focusShelfProduct(handle,product,token){
  const section=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(handle)+'"]');
  if(!section)return;
  const find=()=>section.querySelector('[data-product-handle="'+CSS.escape(product)+'"]');
  let card=find();
  while(!card&&token===loadToken&&collectionPages.get(handle)?.hasMore){const state=collectionPages.get(handle),page=state.page;await loadMoreForChapter(handle,token);card=find();if(state.page===page)break;}
  if(token!==loadToken)return;
  if(card){productsEl.scrollTo({top:Math.max(0,productsEl.scrollTop+card.getBoundingClientRect().top-productsEl.getBoundingClientRect().top-(shelfRegion?.offsetHeight||0)),behavior:'instant'});updateActiveFromScroll();}
 }
 async function loadMoreForChapter(handle,token){
  const state=collectionPages.get(handle);
  if(!state||!state.hasMore||state.loading||token!==loadToken)return;
  state.loading=true;
  try{
   const next=await fetchCollection(state.entry,state.page+1);
   if(token!==loadToken||collectionPages.get(handle)!==state)return;
   const section=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(handle)+'"]');
   if(!section)return;
   state.page+=1;
   state.count+=next.length;
   state.hasMore=next.length===50;
   if(next.length)section.insertAdjacentHTML("beforeend",renderCards(next.filter(p=>p.handle!==state.entry.pinnedHandle||!section.querySelector("[data-product-handle="+CSS.escape(p.handle)+"]"))))
   if(!state.hasMore)renderInlineDiscovery(section,state.entry)
   if(next.length)addCatalogWishlistHearts()
   const counter=section.querySelector('.zs-collection-modal__chapter-count');
   if(counter)counter.textContent=state.count+(state.hasMore?'+':'')+' products';
   syncCart(currentCart);
  }catch(err){console.warn('Catalog: additional products could not load',err)}
  finally{state.loading=false}
 }
 function maybeLoadMore(){
  if(!modal.open)return;
  const bottom=productsEl.scrollTop+productsEl.clientHeight;
  for(const [handle,state] of collectionPages){
   if(!state.hasMore||state.loading)continue;
   const section=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(handle)+'"]');
   if(!section)continue;
   // Trigger only while the customer is browsing this chapter, near its end.
   if(productsEl.scrollTop>=section.offsetTop&&bottom>=section.offsetTop+section.offsetHeight-700){
    loadMoreForChapter(handle,loadToken);
    break;
   }
  }
 }
 function updateActiveFromScroll(){const chapters=[...productsEl.querySelectorAll('[data-zs-chapter]')];if(!chapters.length||!shelfBrowsing)return;const marker=productsEl.scrollTop+24,nearEnd=productsEl.scrollTop>24&&productsEl.scrollHeight-productsEl.clientHeight>24&&productsEl.scrollHeight-productsEl.scrollTop-productsEl.clientHeight<24;if(nearEnd){return}let current=chapters[0];for(const chapter of chapters){if(chapter.offsetTop<=marker)current=chapter;else break}setActive(current.dataset.zsChapter,{historyMode:'replace',moveRail:true})}
 function jumpTo(handle){const chapter=productsEl.querySelector('[data-zs-chapter="'+CSS.escape(handle)+'"]');if(chapter){beginShelfBrowsing();productsEl.scrollTo({top:chapter.offsetTop,behavior:'smooth'})}}
 function loadExploreOptions(){if(exploreLoaded)return;exploreLoaded=true;
  const defs=featuredExploreEntries.map(entry=>({title:entry.title,entries:[entry]}));
  const groups=defs.map(g=>{const first=g.entries[0];return{...g,handle:first.handle,image:imageFor(first),link:first.link}});
  exploreOptions.innerHTML=groups.map((g,i)=>'<button type="button" class="zs-collection-modal__pathway-item" data-zs-pathway-index="'+i+'"><span class="zs-collection-modal__merch-image-wrap">'+(g.image?'<img class="zs-collection-modal__merch-image" src="'+escape(g.image)+'" alt="" loading="lazy">':'')+'</span><span class="zs-collection-modal__merch-title">'+escape(g.title)+'</span></button>').join('');
  exploreOptions._zsGroups=groups
 }
 function toggleExplore(force){const open=typeof force==='boolean'?force:explore.hidden;explore.hidden=!open;exploreToggle.setAttribute('aria-expanded',String(open));exploreToggle.setAttribute('aria-label',open?'Close shopping pathways':'Open shopping pathways');if(exploreChevron)exploreChevron.classList.toggle('is-open',open);if(open)loadExploreOptions()}
 function open(a,{historyMode='push',productEntry=null,targetProduct=null,entriesOverride=null}={}){if(!mq.matches)return;resetShelfVisibility();cartWorkspaceOpen=false;renderCartWorkspace();const info=productEntry||collectionInfo(a);if(!info)return;sourceLink=a;sourceScroll=scrollY;if(historyMode&&!info.isProduct)setModalHistory(info.handle,historyMode);document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';toggleExplore(false);shelfBrowsing=false;productsEl.scrollTo({top:0,behavior:'instant'});resetShelfVisibility();if(!modal.open){modal.classList.add('zs-catalog-enter');modal.showModal();setTimeout(()=>modal.classList.remove('zs-catalog-enter'),380)};syncCatalogBarHeight();syncShelfSpace();modal.setAttribute('tabindex','-1');modal.focus({preventScroll:true});toggleExplore(false);loadPathway(info,a,{targetHandle:info.handle,entriesOverride:entriesOverride||(productEntry?[productEntry]:null),targetProduct})}
 function closeOnly(){if(!modal.open)return;cartWorkspaceOpen=false;renderCartWorkspace();modal.classList.remove('zs-catalog-exit');modal.close();document.documentElement.style.overflow='';document.body.style.overflow='';scrollTo(0,sourceScroll);sourceLink?.focus?.({preventScroll:true})}
 function close(){if(!modal.open||modal.classList.contains('zs-catalog-exit'))return;const finish=()=>{if(history.state?.zsCollectionModal&&!history.state?.zsCollectionDirect){closeOnly();history.back()}else{closeOnly();const state={...history.state};delete state.zsCollectionModal;delete state.zsCollectionHandle;delete state.zsCollectionDirect;history.replaceState(state,'',modalUrl(''))}};if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return}modal.classList.remove('zs-catalog-enter');modal.classList.add('zs-catalog-exit');setTimeout(()=>{if(modal.open&&modal.classList.contains('zs-catalog-exit'))finish()},320)}
 function restoreFromUrl(){if(!mq.matches||modal.open)return;const handle=new URL(location.href).searchParams.get(modalParam);if(!handle)return;const saved=getSavedReturn();if(saved?.entries?.length&&saved.url===location.pathname+location.search+location.hash){buttonEntries=saved.entries.map(x=>({...x,link:Object.assign(document.createElement('a'),{href:x.url,textContent:x.title})}))}const a=linkForHandle(handle);if(!a)return;const direct=!history.state?.zsCollectionModal;if(direct)history.replaceState({...history.state,zsCollectionModal:true,zsCollectionHandle:handle,zsCollectionDirect:true},'',location.href);open(a,{historyMode:null});if(saved?.url===location.pathname+location.search+location.hash&&Number.isFinite(saved.scroll))requestAnimationFrame(()=>{productsEl.scrollTop=saved.scroll})}
 document.addEventListener('zs:open-catalog-collection',e=>{if(!mq.matches)return;const handle=e.detail?.handle;if(!/^[a-z0-9][a-z0-9-]*$/.test(handle||''))return;const a=document.createElement('a');a.href='/collections/'+encodeURIComponent(handle);a.textContent=e.detail?.title||(handle==='all-seeds'?'All Seeds':handle.replace(/-/g,' '));buttonEntries=null;open(a,{historyMode:'push',entriesOverride:e.detail?.title?[{...collectionInfo(a),link:a}]:null})});
 document.addEventListener('zs:open-catalog-product',e=>{if(!mq.matches)return;const d=e.detail||{};if(!/^[a-z0-9][a-z0-9-]*$/.test(d.handle||''))return;if(d.collection&&/^[a-z0-9][a-z0-9-]*$/.test(d.collection)){const link=document.createElement('a');link.href='/collections/'+d.collection;link.textContent=d.collectionTitle||d.collection;const info=collectionInfo(link);buttonEntries=null;open(link,{targetProduct:d.handle,entriesOverride:[{...info,link}]});return;}const a=document.createElement('a');a.href='/products/'+encodeURIComponent(d.handle);a.textContent=d.title||d.handle;const entry={handle:'product:'+d.handle,productHandle:d.handle,url:a.href,title:d.title||d.handle,image:d.image||'',isProduct:true,link:a};buttonEntries=null;open(a,{historyMode:null,productEntry:entry})});
 document.addEventListener('click',e=>{const btn=e.target.closest('[data-zs-catalog-trigger]');if(!btn||!mq.matches||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const slide=btn.closest('.zs-media__slide'),container=slide?.querySelector('[data-zs-catalog-button-collections="'+btn.dataset.zsCatalogButton+'"]');const entries=[...(container?.querySelectorAll('[data-zs-catalog-entry], [data-zs-catalog-product]')||[])].map(link=>{const info=link.hasAttribute('data-zs-catalog-product')?productInfo(link):collectionInfo(link);return info?{...info,title:link.dataset.title||info.title,image:link.dataset.image||'',link}:null}).filter((entry,index,array)=>entry&&array.findIndex(x=>x.handle===entry.handle)===index);if(!entries.length)return;e.preventDefault();buttonEntries=entries;const first=entries[0];if(first.isProduct)open(btn,{historyMode:null,productEntry:first,entriesOverride:entries});else open(first.link)});
 document.addEventListener('click',e=>{if(!mq.matches||modal.open)return;const a=e.target.closest('.section-collection-list a[href*="/collections/"]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!collectionInfo(a))return;e.preventDefault();buttonEntries=null;open(a)});
 merch.addEventListener('click',e=>{const b=e.target.closest('[data-zs-merch-index]');if(!b)return;const entry=merchEntries[Number(b.dataset.zsMerchIndex)];if(!entry)return;if(entry.role==='promotion'){navigateDestination(entry);return}if(entry.role==='discovery'){toggleExplore(!explore.hidden?false:true);return}jumpTo(entry.handle)});
 exploreToggle.addEventListener('click',()=>toggleExplore());
 exploreOptions.addEventListener('click',e=>{const b=e.target.closest('[data-zs-pathway-index]');if(!b)return;const group=exploreOptions._zsGroups?.[Number(b.dataset.zsPathwayIndex)];if(!group?.entries?.length)return;navigateDestination(group.entries[0],group.entries)});
 back.addEventListener('click',close);modal.addEventListener('cancel',e=>{e.preventDefault();close()});
 productsEl.addEventListener('scroll',()=>{if(scrollTick)return;scrollTick=requestAnimationFrame(()=>{scrollTick=0;updateActiveFromScroll();maybeLoadMore()})},{passive:true});
 document.addEventListener('click',async e=>{const control=e.target.closest('[data-zs-modal-add],[data-zs-modal-up],[data-zs-modal-down]');if(!control||control.disabled)return;const card=control.closest('.zs-collection-modal__card,[data-zs-shared-cart-card]'),add=card?.querySelector('[data-zs-modal-add]'),qty=card?.querySelector('[data-zs-modal-qty]');if(!add)return;const increase=control.hasAttribute('data-zs-modal-add')||control.hasAttribute('data-zs-modal-up');const saved=card.hasAttribute('data-zs-shared-cart-card'),item=saved?(currentCart.items||[]).find(i=>String(i.variant_id)===String(add.dataset.variantId)):null;const current=saved?(item?.quantity||0):Number(qty?.dataset.quantity||0),next=saved?0:increase?current+1:Math.max(0,current-1);card.querySelectorAll('button[data-zs-modal-add],button[data-zs-modal-up],button[data-zs-modal-down]').forEach(b=>b.disabled=true);try{let r;if(current===0){r=await fetch((window.Shopify?.routes?.root||'/')+'cart/add.js',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({items:[{id:Number(add.dataset.variantId),quantity:1}]})})}else{r=await fetch((window.Shopify?.routes?.root||'/')+'cart/change.js',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify({...(saved?{id:item.key}:{line:Number(qty.dataset.lineNumber)}),quantity:next})})}if(!r.ok)throw Error('Cart update failed');announceCart(await cart(),add.dataset.variantId,'zs-collection-modal')}catch{const c=await cart().catch(()=>currentCart);syncCart(c);control.title='Could not update cart. Please try again.'}});

 document.addEventListener('zs:seed-cart-controls-ready',()=>{cart().then(syncCart).catch(()=>{})});document.addEventListener('zs:cart-updated',e=>{if(e.detail?.cart)syncCart(e.detail.cart)});
 window.addEventListener('popstate',()=>{const handle=new URL(location.href).searchParams.get(modalParam);if(!handle){closeOnly();return}if(!mq.matches)return;const a=linkForHandle(handle);if(!a)return;if(modal.open){sourceLink=a;loadPathway(collectionInfo(a),a,{targetHandle:handle})}else open(a,{historyMode:null})});
 cartWorkspace.addEventListener('click',e=>{if(e.target.closest('.zs-collection-modal__cart-checkout'))saveCatalogReturn()});
 window.addEventListener('pagehide',()=>{if(modal.open)saveCatalogReturn()});
 window.addEventListener('pageshow',e=>{if(e.persisted&&modal.open){document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';return}restoreFromUrl()});restoreFromUrl();
})();
