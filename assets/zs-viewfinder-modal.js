(()=>{
 const dialog=document.querySelector('[data-zs-farm-modal]');if(!dialog||dialog.dataset.modalReady)return;dialog.dataset.modalReady='1';
 const viewer=dialog.querySelector('[data-zs-viewfinder]'),track=dialog.querySelector('[data-zsv-track]'),preview=dialog.querySelector('[data-zs-preview]'),content=dialog.querySelector('[data-zs-preview-content]');
 let previousFocus=null,scrollY=0,previewLink=null,previewType='',gesture=null,position=0,animating=false;
 const shell=dialog.querySelector('.zs-farm-modal__shell');
 const mobileMq=window.matchMedia('(max-width:749px)');
 // Disable browser pinch-to-zoom only while the Farm Feed modal is open.
 // Keep one-finger vertical scrolling and horizontal destination swipes intact.
 const blockFeedPinch=e=>{if(dialog.open&&e.cancelable)e.preventDefault()};
 dialog.addEventListener('gesturestart',blockFeedPinch,{passive:false});
 dialog.addEventListener('gesturechange',blockFeedPinch,{passive:false});
 dialog.addEventListener('touchmove',e=>{if(dialog.open&&e.touches.length>1&&e.cancelable)e.preventDefault()},{passive:false});
 let drawerOpen=false;
 function setDrawer(value,animate=false){
  position=Math.max(0,Math.min(1,value));
  preview.hidden=false;
  preview.classList.add('is-mobile-drawer');
  preview.style.transition=animate?'transform 240ms cubic-bezier(.22,.8,.25,1)':'none';
  preview.style.transform=`translate3d(${(1-position)*100}%,0,0)`;
  viewer.style.pointerEvents='';
  preview.style.pointerEvents=position>.02?'auto':'none';
  drawerOpen=position>=.99;
  track.style.overflowY=drawerOpen?'hidden':'';
 }
 function closeDrawer(animate=true){
  drawerOpen=false;setDrawer(0,animate);
  setTimeout(()=>{if(position===0){preview.hidden=true;preview.classList.remove('is-mobile-drawer');preview.style.transition='none';}},animate?270:0);
 }
 // Keep the sliding destination inside the actual viewing shell, not at dialog/page level.
 if(preview.parentElement!==shell)shell.appendChild(preview);
 function renderSlide(value,animate=false){position=Math.max(0,Math.min(1,value));preview.style.transition=animate?'transform 260ms cubic-bezier(.22,.8,.25,1)':'none';viewer.style.transform='none';preview.style.transform=`translate3d(${(1-position)*100}%,0,0)`;viewer.style.pointerEvents=position>.05?'none':'';preview.style.pointerEvents=position<.05?'none':'';track.style.overflowY=position>.05?'hidden':'';}
 renderSlide(0);
 const pause=()=>dialog.querySelectorAll('video').forEach(v=>v.pause());
 const farmParam='zs_farm_feed',farmItemParam='zs_farm_item';
 function farmUrl(openState,itemHandle=''){const u=new URL(location.href);if(openState){u.searchParams.set(farmParam,'1');if(itemHandle)u.searchParams.set(farmItemParam,itemHandle);else u.searchParams.delete(farmItemParam)}else{u.searchParams.delete(farmParam);u.searchParams.delete(farmItemParam)}return u.pathname+u.search+u.hash}
 function writeFarmState(itemHandle='',mode='replace'){history[mode+'State']({...history.state,zsFarmFeed:true,zsFarmItem:itemHandle||''},'',farmUrl(true,itemHandle))}
 function clearFarmState(){const state={...history.state};delete state.zsFarmFeed;delete state.zsFarmItem;history.replaceState(state,'',farmUrl(false))}
 function itemTop(item){return item.getBoundingClientRect().top-track.getBoundingClientRect().top+track.scrollTop}
 function restoreFarmItem(handle){if(!handle)return false;const item=[...track.querySelectorAll('[data-zsv-item]')].find(x=>x.dataset.handle===handle);if(!item)return false;track.scrollTop=Math.max(0,itemTop(item));return true}
 let farmStarted=false;try{farmStarted=sessionStorage.getItem("zs-farm-started-v1")==="1"}catch{}
 function launchFarm(handle){
 if(dialog.open)return;
 let cover=null;if(!farmStarted){cover=document.createElement('div');cover.className='zs-farm-cover';cover.setAttribute('role','status');cover.setAttribute('aria-label','Loading Farm Feed');cover.innerHTML='<div class="zs-farm-title">Farm Feed</div><div class="zs-farm-subtitle">MILK &amp; HONEY ACREAGE</div><div class="zs-farm-line"><i></i></div>';}
 const trigger=document.querySelector('#zs-dock a[href*="/pages/farm-feed"]'),r=trigger?.getBoundingClientRect();
 const x=r?r.left+r.width/2:innerWidth/2,y=r?r.top+r.height/2:innerHeight-40;
 dialog.style.setProperty("--zs-reveal-x",x+"px");dialog.style.setProperty("--zs-reveal-y",y+"px");dialog.style.setProperty("--zs-reveal-radius",Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+"px");
 dialog.classList.add("zs-farm-reveal");
 if(cover)shell.append(cover);open({restoreHandle:handle});
 setTimeout(()=>dialog.classList.remove("zs-farm-reveal"),480);
 if(farmStarted)return;
 const wait=ms=>new Promise(r=>setTimeout(r,ms));const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const bar=cover.querySelector('i');requestAnimationFrame(()=>bar.style.width='65%');
 const media=(currentItem()||track.querySelector('[data-zsv-item]'))?.querySelector('video,img');let ready=Promise.resolve();
 if(media?.tagName==='VIDEO'&&media.readyState<2)ready=new Promise(r=>{media.addEventListener('loadeddata',r,{once:true});media.addEventListener('error',r,{once:true})});else if(media?.tagName==='IMG'&&!media.complete)ready=new Promise(r=>{media.addEventListener('load',r,{once:true});media.addEventListener('error',r,{once:true})});
 (async()=>{await Promise.all([wait(1650),Promise.race([ready,wait(3500)])]);if(!dialog.open||!cover.isConnected)return;bar.style.width='100%';await wait(350);if(!dialog.open||!cover.isConnected)return;farmStarted=true;try{sessionStorage.setItem("zs-farm-started-v1","1")}catch{}cover.style.opacity="0";await wait(reduced?0:1150);cover.remove()})();
 }
 function open({historyMode='push',restoreHandle=''}={}){if(dialog.open)return;previousFocus=document.activeElement;scrollY=window.scrollY;if(historyMode)writeFarmState(restoreHandle,historyMode);dialog.show();document.documentElement.style.overflow='hidden';document.body.style.overflow='hidden';preview.hidden=true;track.scrollTop=0;renderSlide(0);requestAnimationFrame(()=>{if(restoreHandle)restoreFarmItem(restoreHandle);track?.focus({preventScroll:true});const active=currentItem(),video=active?.querySelector('video')||track?.querySelector('[data-zsv-item] video');if(video){video.muted=true;video.play().catch(()=>{});}})}
 function close({clearState=true}={}){if(!dialog.open)return;shell.querySelector(".zs-farm-cover")?.remove();pause();preview.hidden=true;renderSlide(0);dialog.close();document.documentElement.style.overflow='';document.body.style.overflow='';if(clearState)clearFarmState();window.scrollTo(0,scrollY);previousFocus?.focus?.({preventScroll:true})}
 window.zsCloseFarmFeed=({animate=false}={})=>{if(!dialog.open)return;if(!animate||matchMedia("(prefers-reduced-motion: reduce)").matches){dialog.classList.remove("zs-farm-retreat");close();return}if(dialog.classList.contains("zs-farm-retreat"))return;dialog.classList.remove("zs-farm-reveal");dialog.classList.add("zs-farm-retreat");pause();setTimeout(()=>{if(dialog.classList.contains("zs-farm-retreat")){dialog.classList.remove("zs-farm-retreat");close()}},460)};
 dialog.addEventListener('cancel',e=>{e.preventDefault();if(!preview.hidden)back();else close()});
 dialog.addEventListener('click',e=>{if(e.target===dialog)close()});
 document.addEventListener('click',e=>{const a=e.target.closest('a[href]');if(!a||dialog.contains(a)||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank')return;let url;try{url=new URL(a.href,location.href)}catch{return}if(url.origin===location.origin&&url.pathname.replace(/\/$/,'')==='/pages/farm-feed'){e.preventDefault();if(a.closest("#zs-dock"))launchFarm(url.searchParams.get(farmItemParam)||"");else open({restoreHandle:url.searchParams.get(farmItemParam)||""})}});
 function currentItem(){
  if(!track)return null;
  const frame=track.getBoundingClientRect(),mid=(frame.top+frame.bottom)/2;
  const items=[...track.querySelectorAll('[data-zsv-item],[data-zsv-end]')];
  let best=null,visible=0;
  for(const item of items){const r=item.getBoundingClientRect();const overlap=Math.max(0,Math.min(frame.bottom,r.bottom)-Math.max(frame.top,r.top));if(overlap>visible){visible=overlap;best=item}}
  if(!best||visible<frame.height*.51)return null;
  const r=best.getBoundingClientRect();if(!(r.top<=mid&&r.bottom>=mid))return null;
  return best.matches('[data-zsv-item]')?best:null;
 }
 function destinationReady(){return position>.05||!!peekLink(currentItem())}
 function peekLink(item){const a=item?.querySelector('[data-zsv-destination]');if(!a)return null;try{if(new URL(a.href,location.href).pathname.startsWith('/pages/'))return null}catch{}return a}
 let farmStateTick=0;
 track?.addEventListener('scroll',()=>{if(position>.05){preview.hidden=true;renderSlide(0)}gesture=null;if(!dialog.open||farmStateTick)return;farmStateTick=requestAnimationFrame(()=>{farmStateTick=0;const item=currentItem();const endVideo=track.querySelector('[data-zsv-end] video');if(endVideo){if(item?.matches('[data-zsv-end]'))endVideo.play().catch(()=>{});else endVideo.pause()}writeFarmState(item?.dataset.handle||'','replace')})},{passive:true});
 function back(){if(mobileMq.matches&&preview.classList.contains('is-mobile-drawer')){previewLink=null;closeDrawer(true);track?.focus({preventScroll:true});return;}renderSlide(0,true);previewLink=null;const finish=()=>{if(position===0){preview.hidden=true;preview.style.transition='none';}};preview.addEventListener('transitionend',finish,{once:true});setTimeout(finish,320);track?.focus({preventScroll:true});const v=currentItem()?.querySelector('video');v?.play().catch(()=>{})}
 dialog.querySelector('[data-zs-preview-back]').addEventListener('click',back);
 const el=(tag,cls,txt)=>{let x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x};
 const addButton=(parent,label,action)=>{let b=el('button','',label);b.type='button';b.addEventListener('click',action);parent.append(b);return b};
 function actions(url){let row=el('div','zs-farm-modal__preview-actions');let a=el('a','','Visit');a.href=url;row.append(a);content.append(row);return row}
 async function show(item,settle=true){const a=peekLink(item);if(!a)return;let url;try{url=new URL(a.href,location.href)}catch{return}if(url.origin!==location.origin)return;previewLink=url.href;previewType=a.dataset.zsvDestinationType||'';pause();preview.hidden=false;if(settle)renderSlide(1,true);content.replaceChildren(el('p','','Loading destination…'));
 try{
  let path=url.pathname,match=path.match(/^\/products\/([^/]+)/),product=null;
  if(match){let res=await fetch('/products/'+encodeURIComponent(decodeURIComponent(match[1]))+'.js',{credentials:'same-origin'});if(!res.ok)throw Error('Product unavailable');product=await res.json()}
  if(!preview.hidden&&previewLink!==url.href)return;
  content.replaceChildren();
  if(product){
   if(product.featured_image){let img=el('img');img.src=product.featured_image;img.alt=product.title;content.append(img)}
   content.append(el('h2','',product.title));let price=(product.price/100).toLocaleString(undefined,{style:'currency',currency:window.Shopify?.currency?.active||'USD'});content.append(el('p','zs-modal-price',price));
   let description=el('div');description.innerHTML=product.description||'';let fullText=(description.innerText||description.textContent||'').replace(/\\s+/g,' ').trim();let detailArea=el('div','zs-farm-modal__description-area');content.append(detailArea);let desc=el('p','zs-farm-modal__product-description',fullText);detailArea.append(desc);if(fullText.length>115){let toggle=el('button','zs-farm-modal__description-toggle','Read more');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>{let expanded=desc.classList.toggle('is-expanded');toggle.textContent=expanded?'Read less':'Read more';toggle.setAttribute('aria-expanded',String(expanded))});detailArea.append(toggle)}
   const mode=item?.dataset.quickPeekAction||'';const row=actions(url.href);if(mode==='shop'){row.replaceChildren();}let variant=product.variants?.find(v=>v.available);if(product.variants?.length>1){let select=el('select');select.setAttribute('aria-label','Choose variant');product.variants.forEach(v=>{let opt=el('option','',v.public_title||v.title);opt.value=v.id;opt.disabled=!v.available;select.append(opt)});if(variant)select.value=variant.id;row.prepend(select);select.addEventListener('change',()=>variant=product.variants.find(v=>String(v.id)===select.value))}
   if(mode!=='visit'){const b=addButton(row,variant?'Add to Cart':'Sold out',async()=>{if(!variant)return;b.disabled=true;b.textContent='Adding…';try{const r=await fetch(window.Shopify?.routes?.root?window.Shopify.routes.root+'cart/add.js':'/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({id:variant.id,quantity:1})});if(!r.ok)throw Error('Could not add');b.textContent='✓ Added';document.dispatchEvent(new CustomEvent('zs:cart:updated',{detail:{source:'modal-viewfinder'}}));document.dispatchEvent(new CustomEvent('cart:refresh'));const bubble=document.querySelector('#cart-icon-bubble');if(bubble){let cart=await fetch('/cart.js').then(r=>r.json());let count=bubble.querySelector('.cart-count-bubble span[aria-hidden]');if(count)count.textContent=cart.item_count;}}catch{b.textContent='Try again';b.disabled=false}});b.disabled=!variant;if(mode==='shop'){const more=addButton(row,'Explore More',()=>{document.dispatchEvent(new CustomEvent('zs:open-catalog-product',{detail:{handle:product.handle,title:product.title,image:product.featured_image||'',source:more}}))});more.className='zs-quick-peek-explore';b.classList.add('zs-quick-peek-add');row.classList.add('zs-quick-peek-shop')}}
  }else{
   const response=await fetch(url.href,{credentials:'same-origin'});if(!response.ok)throw Error('Destination unavailable');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   let title=doc.querySelector('main h1')?.textContent?.trim()||doc.querySelector('meta[property="og:title"]')?.content||doc.title||'Explore this story';
   let description=doc.querySelector('meta[name="description"]')?.content||doc.querySelector('meta[property="og:description"]')?.content||'';
   let image=doc.querySelector('meta[property="og:image"]')?.content||'';
   // Regular Shopify pages: build the peek from their visible main content,
   // not from the site's generic social image or SEO marketing description.
   if(url.pathname.startsWith('/pages/')){
     const main=doc.querySelector('main')||doc.body;
     const heading=main.querySelector('h1')||main.querySelector('h2');
     const section=heading?.closest('section,article,.shopify-section')||main;
     const clean=s=>(s||'').replace(/\\s+/g,' ').trim();
     title=clean(heading?.textContent)||title;
     const candidates=[...section.querySelectorAll('img') ,...main.querySelectorAll('img')];
     const good=img=>{
       const src=img.getAttribute('src')||img.getAttribute('data-src')||'';
       const label=src+' '+(img.alt||'');
       return src&&!/logo|avatar|badge|icon|placeholder|payment|flag/i.test(label)&&!(img.width&&img.width<180);
     };
     const selected=candidates.find(good);
     if(selected)image=selected.getAttribute('src')||selected.getAttribute('data-src')||image;
     const paragraphs=[...section.querySelectorAll('p'),...main.querySelectorAll('p')];
     const intro=paragraphs.map(p=>clean(p.textContent)).find(t=>t.length>35&&!/shop unique zinnia seeds|grow something extraordinary/i.test(t));
     description=intro?intro.slice(0,320):'';
     if(image){const img=el('img');img.src=new URL(image,url.href).href;img.alt=title;content.append(img)}
     content.append(el('h2','',title));
     if(description){const area=el('div','zs-farm-modal__description-area');content.append(area);const p=el('p','zs-farm-modal__product-description',description);area.append(p);if(description.length>115){const toggle=el('button','zs-farm-modal__description-toggle','Read more');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>{const expanded=p.classList.toggle('is-expanded');toggle.textContent=expanded?'Read less':'Read more';toggle.setAttribute('aria-expanded',String(expanded))});area.append(toggle)}}
     actions(url.href);
     return;
   }
   const pageRoot=doc.querySelector('main')||doc.body;
   const contentImages=[...pageRoot.querySelectorAll('article img,.rte img,.page-width img,img')];
   const meaningful=contentImages.find(img=>{
     const src=img.getAttribute('src')||img.getAttribute('data-src')||'';
     const identity=src+' '+(img.alt||'');
     return src&&!/logo|avatar|badge|icon|placeholder|payment|flag/i.test(identity)&&!(img.width&&img.width<180);
   });
   if(meaningful)image=meaningful.getAttribute('src')||meaningful.getAttribute('data-src')||image;
   const intro=[...pageRoot.querySelectorAll('article p,.rte p,.page-content p,main p')].map(p=>p.textContent.replace(/\s+/g,' ').trim()).find(t=>t.length>45);
   if(intro)description=intro.slice(0,320);
   if(image){let img=el('img');img.src=new URL(image,url.href).href;img.alt=title;content.append(img)}content.append(el('h2','',title));if(description){let detailArea=el('div','zs-farm-modal__description-area');content.append(detailArea);let desc=el('p','zs-farm-modal__product-description',description.trim());detailArea.append(desc);if(description.trim().length>115){let toggle=el('button','zs-farm-modal__description-toggle','Read more');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.addEventListener('click',()=>{let expanded=desc.classList.toggle('is-expanded');toggle.textContent=expanded?'Read less':'Read more';toggle.setAttribute('aria-expanded',String(expanded))});detailArea.append(toggle)}}actions(url.href);
  }
 }catch{content.replaceChildren(el('p','','Preview unavailable. You can still visit the destination.'));actions(url.href)}
 }
 dialog.addEventListener('click',e=>{const a=e.target.closest('[data-zsv-destination]');if(a&&peekLink(a.closest('[data-zsv-item]'))){e.preventDefault();show(a.closest('[data-zsv-item]'))}});
 dialog.addEventListener('click',e=>{const trigger=e.target.closest('[data-zs-source-trigger]');if(!trigger)return;e.preventDefault();e.stopPropagation();const item=trigger.closest('[data-zsv-item]');if(!item)return;show(item,false);if(mobileMq.matches)setDrawer(1,true);else renderSlide(1,true)});
 // A tap on the feed outside an open mobile peek dismisses only the peek.
 dialog.addEventListener('click',e=>{
  if(!mobileMq.matches||!drawerOpen||preview.hidden||preview.contains(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();
  back();
 },true);
 dialog.addEventListener('touchstart',e=>{
  if(e.touches.length!==1||e.target.closest('[data-zsv-welcome],[data-zsv-end],select,input,textarea,[data-zsv-scrub],.zs-viewfinder__end-crawler')||(position<.5&&e.target.closest('button,a')))return;
  const t=e.touches[0];gesture={x:t.clientX,y:t.clientY,initial:position,axis:null,drawer:drawerOpen};
 },{passive:true});
 dialog.addEventListener('touchmove',e=>{
  if(!gesture||e.touches.length!==1)return;
  const t=e.touches[0],dx=t.clientX-gesture.x,dy=t.clientY-gesture.y;
  if(!gesture.axis){if(Math.hypot(dx,dy)<9)return;gesture.axis=Math.abs(dx)>Math.abs(dy)*1.25?'x':'y';if(gesture.drawer&&gesture.axis==='y'){gesture=null;return;}if(gesture.axis==='x'&&position<.05){const item=currentItem();if(!peekLink(item)){gesture.axis='y';return;}gesture.item=item;show(item,false);if(mobileMq.matches){preview.classList.remove('is-mobile-peeking');preview.classList.add('is-mobile-drawer');}}}
  if(gesture.axis!=='x')return;
  e.preventDefault();if(mobileMq.matches){setDrawer(Math.max(0,Math.min(1,gesture.initial-dx*1.5/shell.clientWidth)));}else{renderSlide(gesture.initial-dx*1.5/shell.clientWidth);}
 },{passive:false});
 function finishGesture(e){if(!gesture)return;const g=gesture;gesture=null;if(g.axis!=='x')return;
  if(e.target.closest('a,button')){shell.dataset.zsSwipeConsumed='1';setTimeout(()=>{shell.dataset.zsSwipeConsumed='0'},350)}
  const t=e.changedTouches?.[0],dx=t?t.clientX-g.x:0;
  const next=Math.abs(dx)>shell.clientWidth*.18?(dx<0?1:0):(position>=.5?1:0);
  if(mobileMq.matches){
   const commit=Math.abs(dx)>shell.clientWidth*.18?(dx<0?1:0):(position>=.5?1:0);
   if(commit){setDrawer(1,true);}else{closeDrawer(true);}
   return;
  }
  renderSlide(next,true);if(next===0){const v=currentItem()?.querySelector('video');v?.play().catch(()=>{});}
 }
 dialog.addEventListener('touchend',finishGesture,{passive:true});
 // Suppress link/button activation when a preview swipe began on an interactive element.
 dialog.addEventListener('click',e=>{if(shell.dataset.zsSwipeConsumed==='1'){e.preventDefault();e.stopImmediatePropagation();shell.dataset.zsSwipeConsumed='0';}},{capture:true});
 dialog.addEventListener('touchcancel',()=>{if(gesture){const g=gesture;gesture=null;if(mobileMq.matches){if(drawerOpen)setDrawer(1,true);else closeDrawer(true);}else renderSlide(position>=.5?1:0,true)}},{passive:true});
 // Desktop mouse drag: mirror touch preview swipes without dragging photos as files.
 let mouseGesture=null,mouseSwipeClick=false;
 dialog.addEventListener('dragstart',e=>{if(e.target.closest('img,video'))e.preventDefault()});
 dialog.addEventListener('mousedown',e=>{
  if(!dialog.open||e.button!==0||e.target.closest('[data-zsv-welcome],[data-zsv-end],button,a,select,input,textarea,[data-zsv-scrub]'))return;
  if(e.target.closest('.zs-viewfinder__end-crawler')||!e.target.closest('.zs-farm-modal__shell,.zs-farm-modal__preview'))return;
  mouseGesture={x:e.clientX,y:e.clientY,initial:position,axis:null};
 });
 document.addEventListener('mousemove',e=>{
  if(!mouseGesture||!dialog.open)return;
  const g=mouseGesture,dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.axis){
   if(Math.hypot(dx,dy)<9)return;
   g.axis=Math.abs(dx)>Math.abs(dy)*1.25?'x':'y';
   if(g.axis==='x'&&g.initial<.05){
    const item=currentItem();
    if(!peekLink(item)){g.axis='y';return}
    show(item,false);
   }
  }
  if(g.axis!=='x')return;
  e.preventDefault();
  renderSlide(g.initial-dx*1.5/shell.clientWidth);
 });
 document.addEventListener('mouseup',e=>{
  if(!mouseGesture)return;
  const g=mouseGesture;mouseGesture=null;
  if(g.axis!=='x')return;
  const dx=e.clientX-g.x;
  const next=Math.abs(dx)>shell.clientWidth*.18?(dx<0?1:0):(position>=.5?1:0);
  renderSlide(next,true);
  if(next===0)currentItem()?.querySelector('video')?.play().catch(()=>{});
  mouseSwipeClick=true;
  setTimeout(()=>{mouseSwipeClick=false},0);
 });
 dialog.addEventListener('click',e=>{if(mouseSwipeClick){e.preventDefault();e.stopImmediatePropagation();mouseSwipeClick=false}},{capture:true});
 window.addEventListener('blur',()=>{if(mouseGesture){mouseGesture=null;renderSlide(position>=.5?1:0,true)}});
 document.addEventListener('keydown',e=>{if(!dialog.open)return;if(e.key==='ArrowLeft'&&position<.5&&destinationReady()){e.preventDefault();show(currentItem())}else if(e.key==='ArrowRight'&&position>.5){e.preventDefault();back()}});
 function restoreFarmModal(){const u=new URL(location.href);if(u.searchParams.get(farmParam)!=='1'||dialog.open)return;open({historyMode:null,restoreHandle:u.searchParams.get(farmItemParam)||''})}
 window.addEventListener('pageshow',restoreFarmModal);
 restoreFarmModal();
 requestAnimationFrame(()=>{if(!dialog.open)pause()});
})();
