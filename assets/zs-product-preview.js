(()=>{
 if(window.__zsProductPreview)return;window.__zsProductPreview=true;
 let active=null,busy=false; document.addEventListener("pointerdown",e=>{if(e.pointerType==="touch"||e.pointerType==="mouse")document.querySelectorAll(".zs-discovery").forEach(s=>s.classList.add("zs-touch-focus"))},true);document.addEventListener("keydown",e=>{if(e.key==="Tab"||e.key.startsWith("Arrow"))document.querySelectorAll(".zs-discovery").forEach(s=>s.classList.remove("zs-touch-focus"))},true);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function el(tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e}
 async function fly(src,from,to){if(reduced()||!src||!from.width||!to.width)return;const ghost=el('img','zs-preview-flight');ghost.src=src;Object.assign(ghost.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});((active&&active.dialog)||document.body).append(ghost);try{await ghost.animate([{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'},{left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px'}],{duration:380,easing:'cubic-bezier(.2,.75,.2,1)',fill:'forwards'}).finished}catch{}ghost.remove()}
 async function close(){if(!active||busy)return;busy=true;const a=active;a.body.style.opacity='0';a.dialog.style.background='transparent';a.close.style.opacity='0';const from=a.media.getBoundingClientRect(),to=a.source.getBoundingClientRect();a.media.style.visibility='hidden';await fly(a.src,from,to);a.source.style.visibility='';a.dialog.close();a.dialog.remove();document.body.style.overflow=a.overflow;if(a.keyboard){a.link.focus({preventScroll:true})}else{a.link.blur();if(a.link.closest(".zs-discovery")?.contains(document.activeElement))document.activeElement.blur()};active=null;busy=false}
 document.addEventListener('click',async e=>{
  const link=e.target.closest('.zs-discovery__card > a');if(!link||active||busy||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const title=link.querySelector('h3')?.textContent||'';if(!/giant white zinnia/i.test(title))return;
  const source=link.querySelector('.zs-discovery__image'),img=source?.querySelector('img');if(!img)return;
  e.preventDefault();busy=true;const src=img.currentSrc||img.src,from=source.getBoundingClientRect();
  const dialog=el('dialog','zs-preview');dialog.setAttribute('aria-label',title);
  const media=el('div','zs-preview-media');const photo=el('img');photo.src=src;photo.alt=title;media.append(photo);
  const x=el('button','zs-preview-close','×');x.type='button';x.setAttribute('aria-label','Close product preview');x.onclick=close;
  const body=el('div','zs-preview-body');const h=el('h2','',title);const price=el('p','zs-preview-price');const full=el('a','button button--primary','View product & shop');full.href=link.href;
  const details=el('div','zs-preview-details');details.append(el('p','','Loading flower details…'));
  body.append(h,price,full,details);dialog.append(media,x,body);document.body.append(dialog);
  active={dialog,media,body,close:x,source,src,link,keyboard:e.detail===0,overflow:document.body.style.overflow};
  dialog.addEventListener('cancel',ev=>{ev.preventDefault();close()});document.body.style.overflow='hidden';
  dialog.showModal();source.style.visibility='hidden';media.style.visibility='hidden';body.style.opacity='0';x.style.opacity='0';
  const load=fetch(link.href.split('?')[0]+'.js',{credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(p=>{
   if(active?.dialog!==dialog)return;
   h.textContent=p.title;price.textContent=new Intl.NumberFormat(undefined,{style:'currency',currency:window.Shopify?.currency?.active||'USD'}).format(p.price/100);
   details.replaceChildren(el('h3','','About this flower'));
   const parsed=new DOMParser().parseFromString(p.description||'','text/html');parsed.querySelectorAll('script,style').forEach(n=>n.remove());const desc=el('div','zs-preview-description');desc.textContent=parsed.body.innerText||parsed.body.textContent||'';details.append(desc);
   if(p.images?.length>1){details.append(el('h3','','A closer look'));for(const url of p.images.slice(1,5)){const im=el('img','zs-preview-extra');im.src=url;im.alt=p.title;im.loading='lazy';details.append(im)}}
  }).catch(()=>{details.replaceChildren(el('p','','Open the full product page for growing details.'))});
  await fly(src,from,media.getBoundingClientRect());media.style.visibility='';body.style.opacity='1';x.style.opacity='1';busy=false;x.focus({preventScroll:true});
 });
})();
