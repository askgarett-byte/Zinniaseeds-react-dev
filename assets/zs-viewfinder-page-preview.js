(()=>{
const root=document.querySelector('main [data-zs-viewfinder]');if(!root||root.dataset.pagePreviewReady)return;root.dataset.pagePreviewReady='1';
const track=root.querySelector('[data-zsv-track]');
const overlay=document.createElement('div');overlay.className='zs-page-preview';overlay.innerHTML='<div class="zs-page-preview__shade"></div><div class="zs-page-preview__panel" role="dialog" aria-modal="true" aria-label="Farm Feed destination preview"><button class="zs-page-preview__back" type="button">‹ Back to feed</button><div class="zs-page-preview__content"></div></div>';
document.body.append(overlay);
const panel=overlay.querySelector('.zs-page-preview__panel'),content=overlay.querySelector('.zs-page-preview__content');
let open=false,drag=null,priorOverflow='',priorFocus=null,requestId=0,suppressClick=false;
const itemNow=()=>{let best=null,d=Infinity;for(const item of track.querySelectorAll('[data-zsv-item]')){const delta=Math.abs(item.getBoundingClientRect().top-track.getBoundingClientRect().top);if(delta<d){best=item;d=delta}}return best};
const text=(tag,value,cls)=>{let e=document.createElement(tag);if(cls)e.className=cls;e.textContent=value;return e};
function close(){if(!open)return;open=false;requestId++;overlay.classList.remove('is-open');document.body.style.overflow=priorOverflow;priorFocus?.focus?.({preventScroll:true});}
overlay.querySelector('.zs-page-preview__back').addEventListener('click',close);
overlay.querySelector('.zs-page-preview__shade').addEventListener('click',close);
document.addEventListener('keydown',e=>{if(open&&e.key==='Escape'){e.preventDefault();close()}else if(open&&e.key==='ArrowRight'){e.preventDefault();close()}else if(!open&&e.key==='ArrowLeft'&&location.pathname.replace(new RegExp('/==='/pages/farm-feed'){const i=itemNow();if(i?.querySelector('[data-zsv-destination]')){e.preventDefault();show(i)}}});
async function show(item){const a=item?.querySelector('[data-zsv-destination]');if(!a)return;let url;try{url=new URL(a.href,location.href)}catch{return}if(url.origin!==location.origin)return;const id=++requestId;priorFocus=document.activeElement;priorOverflow=document.body.style.overflow;open=true;overlay.classList.add('is-open');document.body.style.overflow='hidden';content.replaceChildren(text('p','Loading destination…'));overlay.querySelector('.zs-page-preview__back').focus({preventScroll:true});
const actions=()=>{let row=document.createElement('div');row.className='zs-page-preview__actions';let link=text('a','Visit full page');link.href=url.href;row.append(link);content.append(row);return row};
try{const match=url.pathname.match(new RegExp('^/products/([^/]+)'));let product=null;
if(match){const res=await fetch('/products/'+encodeURIComponent(decodeURIComponent(match[1]))+'.js');if(!res.ok)throw Error('Unavailable');product=await res.json()}
if(id!==requestId||!open)return;content.replaceChildren();
if(product){if(product.featured_image){let img=document.createElement('img');img.src=product.featured_image;img.alt=product.title;content.append(img)}
content.append(text('h2',product.title));content.append(text('p',(product.price/100).toLocaleString(undefined,{style:'currency',currency:window.Shopify?.currency?.active||'USD'})));
let description=document.createElement('div');description.innerHTML=product.description||'';content.append(text('p',(description.textContent||'').trim().slice(0,260)));
const row=actions();let variant=product.variants?.find(v=>v.available);
if(product.variants?.length>1){const select=document.createElement('select');select.setAttribute('aria-label','Choose variant');product.variants.forEach(v=>{let opt=text('option',v.public_title||v.title);opt.value=v.id;opt.disabled=!v.available;select.append(opt)});if(variant)select.value=variant.id;row.prepend(select);select.addEventListener('change',()=>variant=product.variants.find(v=>String(v.id)===select.value))}
const btn=text('button',variant?'Add to Cart':'Sold out');btn.type='button';btn.disabled=!variant;row.append(btn);
btn.addEventListener('click',async()=>{if(!variant)return;btn.disabled=true;btn.textContent='Adding…';try{const res=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({id:variant.id,quantity:1})});if(!res.ok)throw Error('Failed');btn.textContent='✓ Added';document.dispatchEvent(new CustomEvent('zs:cart:updated',{detail:{source:'page-viewfinder'}}));document.dispatchEvent(new CustomEvent('cart:refresh'))}catch{btn.textContent='Try again';btn.disabled=false}});
}else{const res=await fetch(url.href);if(!res.ok)throw Error('Unavailable');const doc=new DOMParser().parseFromString(await res.text(),'text/html');const title=doc.querySelector('meta[property="og:title"]')?.content||doc.title||'Explore this story';const desc=doc.querySelector('meta[name="description"]')?.content||'';const image=doc.querySelector('meta[property="og:image"]')?.content;if(image){let img=document.createElement('img');img.src=new URL(image,url.href).href;img.alt=title;content.append(img)}content.append(text('h2',title));if(desc)content.append(text('p',desc.slice(0,320)));actions()}
}catch{if(id!==requestId||!open)return;content.replaceChildren(text('p','Preview unavailable. You can still visit the destination.'));actions()}}
root.addEventListener('click',e=>{const a=e.target.closest('[data-zsv-destination]');if(!a)return;if(suppressClick){e.preventDefault();return}e.preventDefault();show(a.closest('[data-zsv-item]'))},true);
function begin(x,y,target,kind){if(target.closest('a,button,input,select,textarea,[data-zsv-scrub]'))return;if(kind==='touch'&&x<28)return;drag={x,y,axis:null,kind,wasOpen:open};}
function move(x,y){if(!drag)return;const dx=x-drag.x,dy=y-drag.y;if(!drag.axis){if(Math.hypot(dx,dy)<12)return;drag.axis=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y'}if(drag.axis!=='x')return;if(!drag.wasOpen&&dx< -45&&itemNow()?.querySelector('[data-zsv-destination]')){drag.wasOpen=true;drag.openedDuringDrag=true;show(itemNow())}if(open&&dx>0){panel.style.transition='none';panel.style.transform='translate3d('+Math.min(dx,innerWidth)+'px,0,0)';}}
function finish(x){if(!drag)return;const g=drag;drag=null;panel.style.transition='';panel.style.transform='';if(g.axis!=='x')return;const dx=x-g.x;if(g.wasOpen&&!g.openedDuringDrag&&dx>Math.max(65,innerWidth*.15))close();else if(g.openedDuringDrag&&dx>0)close();suppressClick=true;setTimeout(()=>suppressClick=false,80);}
root.addEventListener('touchstart',e=>{if(!open&&e.touches.length===1)begin(e.touches[0].clientX,e.touches[0].clientY,e.target,'touch')},{passive:true});
root.addEventListener('touchmove',e=>{if(!drag||e.touches.length!==1)return;const t=e.touches[0];move(t.clientX,t.clientY);if(drag?.axis==='x')e.preventDefault()},{passive:false});
root.addEventListener('touchend',e=>{if(drag)finish(e.changedTouches[0].clientX)},{passive:true});
panel.addEventListener('touchstart',e=>{if(e.touches.length===1)begin(e.touches[0].clientX,e.touches[0].clientY,e.target,'touch')},{passive:true});
panel.addEventListener('touchmove',e=>{if(!drag||e.touches.length!==1)return;move(e.touches[0].clientX,e.touches[0].clientY);if(drag?.axis==='x')e.preventDefault()},{passive:false});
panel.addEventListener('touchend',e=>{if(drag)finish(e.changedTouches[0].clientX)},{passive:true});
root.addEventListener('dragstart',e=>{if(e.target.closest('img,video'))e.preventDefault()});
root.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;if(e.target.closest('a,button,input,select,textarea,[data-zsv-scrub]'))return;e.stopImmediatePropagation();begin(e.clientX,e.clientY,e.target,'mouse')},true);
document.addEventListener('pointermove',e=>{if(drag?.kind==='mouse')move(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(drag?.kind==='mouse')finish(e.clientX)});
panel.addEventListener('mousedown',e=>{if(e.button===0)begin(e.clientX,e.clientY,e.target,'mouse')});
})();),'')==='/pages/farm-feed'){const i=itemNow();if(i?.querySelector('[data-zsv-destination]')){e.preventDefault();show(i)}}});
async function show(item){const a=item?.querySelector('[data-zsv-destination]');if(!a)return;let url;try{url=new URL(a.href,location.href)}catch{return}if(url.origin!==location.origin)return;const id=++requestId;priorFocus=document.activeElement;priorOverflow=document.body.style.overflow;open=true;overlay.classList.add('is-open');document.body.style.overflow='hidden';content.replaceChildren(text('p','Loading destination…'));overlay.querySelector('.zs-page-preview__back').focus({preventScroll:true});
const actions=()=>{let row=document.createElement('div');row.className='zs-page-preview__actions';let link=text('a','Visit full page');link.href=url.href;row.append(link);content.append(row);return row};
try{const match=url.pathname.match(/^\\/products\\/([^/]+)/);let product=null;
if(match){const res=await fetch('/products/'+encodeURIComponent(decodeURIComponent(match[1]))+'.js');if(!res.ok)throw Error('Unavailable');product=await res.json()}
if(id!==requestId||!open)return;content.replaceChildren();
if(product){if(product.featured_image){let img=document.createElement('img');img.src=product.featured_image;img.alt=product.title;content.append(img)}
content.append(text('h2',product.title));content.append(text('p',(product.price/100).toLocaleString(undefined,{style:'currency',currency:window.Shopify?.currency?.active||'USD'})));
let description=document.createElement('div');description.innerHTML=product.description||'';content.append(text('p',(description.textContent||'').trim().slice(0,260)));
const row=actions();let variant=product.variants?.find(v=>v.available);
if(product.variants?.length>1){const select=document.createElement('select');select.setAttribute('aria-label','Choose variant');product.variants.forEach(v=>{let opt=text('option',v.public_title||v.title);opt.value=v.id;opt.disabled=!v.available;select.append(opt)});if(variant)select.value=variant.id;row.prepend(select);select.addEventListener('change',()=>variant=product.variants.find(v=>String(v.id)===select.value))}
const btn=text('button',variant?'Add to Cart':'Sold out');btn.type='button';btn.disabled=!variant;row.append(btn);
btn.addEventListener('click',async()=>{if(!variant)return;btn.disabled=true;btn.textContent='Adding…';try{const res=await fetch('/cart/add.js',{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify({id:variant.id,quantity:1})});if(!res.ok)throw Error('Failed');btn.textContent='✓ Added';document.dispatchEvent(new CustomEvent('zs:cart:updated',{detail:{source:'page-viewfinder'}}));document.dispatchEvent(new CustomEvent('cart:refresh'))}catch{btn.textContent='Try again';btn.disabled=false}});
}else{const res=await fetch(url.href);if(!res.ok)throw Error('Unavailable');const doc=new DOMParser().parseFromString(await res.text(),'text/html');const title=doc.querySelector('meta[property="og:title"]')?.content||doc.title||'Explore this story';const desc=doc.querySelector('meta[name="description"]')?.content||'';const image=doc.querySelector('meta[property="og:image"]')?.content;if(image){let img=document.createElement('img');img.src=new URL(image,url.href).href;img.alt=title;content.append(img)}content.append(text('h2',title));if(desc)content.append(text('p',desc.slice(0,320)));actions()}
}catch{if(id!==requestId||!open)return;content.replaceChildren(text('p','Preview unavailable. You can still visit the destination.'));actions()}}
root.addEventListener('click',e=>{const a=e.target.closest('[data-zsv-destination]');if(!a)return;if(suppressClick){e.preventDefault();return}e.preventDefault();show(a.closest('[data-zsv-item]'))},true);
function begin(x,y,target,kind){if(target.closest('a,button,input,select,textarea,[data-zsv-scrub]'))return;if(kind==='touch'&&x<28)return;drag={x,y,axis:null,kind,wasOpen:open};}
function move(x,y){if(!drag)return;const dx=x-drag.x,dy=y-drag.y;if(!drag.axis){if(Math.hypot(dx,dy)<12)return;drag.axis=Math.abs(dx)>Math.abs(dy)*1.3?'x':'y'}if(drag.axis!=='x')return;if(!drag.wasOpen&&dx< -45&&itemNow()?.querySelector('[data-zsv-destination]')){drag.wasOpen=true;drag.openedDuringDrag=true;show(itemNow())}if(open&&dx>0){panel.style.transition='none';panel.style.transform='translate3d('+Math.min(dx,innerWidth)+'px,0,0)';}}
function finish(x){if(!drag)return;const g=drag;drag=null;panel.style.transition='';panel.style.transform='';if(g.axis!=='x')return;const dx=x-g.x;if(g.wasOpen&&!g.openedDuringDrag&&dx>Math.max(65,innerWidth*.15))close();else if(g.openedDuringDrag&&dx>0)close();suppressClick=true;setTimeout(()=>suppressClick=false,80);}
root.addEventListener('touchstart',e=>{if(!open&&e.touches.length===1)begin(e.touches[0].clientX,e.touches[0].clientY,e.target,'touch')},{passive:true});
root.addEventListener('touchmove',e=>{if(!drag||e.touches.length!==1)return;const t=e.touches[0];move(t.clientX,t.clientY);if(drag?.axis==='x')e.preventDefault()},{passive:false});
root.addEventListener('touchend',e=>{if(drag)finish(e.changedTouches[0].clientX)},{passive:true});
panel.addEventListener('touchstart',e=>{if(e.touches.length===1)begin(e.touches[0].clientX,e.touches[0].clientY,e.target,'touch')},{passive:true});
panel.addEventListener('touchmove',e=>{if(!drag||e.touches.length!==1)return;move(e.touches[0].clientX,e.touches[0].clientY);if(drag?.axis==='x')e.preventDefault()},{passive:false});
panel.addEventListener('touchend',e=>{if(drag)finish(e.changedTouches[0].clientX)},{passive:true});
root.addEventListener('dragstart',e=>{if(e.target.closest('img,video'))e.preventDefault()});
root.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0)return;if(e.target.closest('a,button,input,select,textarea,[data-zsv-scrub]'))return;e.stopImmediatePropagation();begin(e.clientX,e.clientY,e.target,'mouse')},true);
document.addEventListener('pointermove',e=>{if(drag?.kind==='mouse')move(e.clientX,e.clientY)});
document.addEventListener('pointerup',e=>{if(drag?.kind==='mouse')finish(e.clientX)});
panel.addEventListener('mousedown',e=>{if(e.button===0)begin(e.clientX,e.clientY,e.target,'mouse')});
})();