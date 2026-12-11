(function(){
 const root=document.querySelector('[data-zs-wishlist-shelf]'); if(!root)return;
 const track=root.querySelector('.zs-discovery__track'); let version=0,timer;
 const base=window.Shopify?.routes?.root||'/';
 async function render(items){
  const current=++version;
  const handles=[...new Set(items.map(i=>typeof i==='string'?i:i?.productHandle||i?.handle).filter(h=>typeof h==='string'&&/^[a-z0-9-]+$/i.test(h)))].slice(0,12);
  const products=await Promise.all(handles.map(async h=>{try{const r=await fetch(base+'products/'+encodeURIComponent(h)+'.js',{credentials:'same-origin'});return r.ok?await r.json():null}catch{return null}}));
  if(current!==version)return;
  const fragment=document.createDocumentFragment();
  for(const p of products.filter(Boolean)){
   const card=document.createElement('article');card.className='zs-discovery__card';card.dataset.contentId=p.id;card.dataset.contentType='seed-selection';card.dataset.interest='wishlist';
   const a=document.createElement('a');a.href=base+'products/'+encodeURIComponent(p.handle);
   const image=document.createElement('div');image.className='zs-discovery__image';
   if(p.featured_image){const img=document.createElement('img');img.src=p.featured_image;img.alt=p.title;img.loading='lazy';image.append(img)}
   const label=document.createElement('span');label.className='zs-discovery__eyebrow';label.textContent='Saved seed';
   const title=document.createElement('h3');title.title=p.title;title.textContent=p.title.replace(/Cut Flower Seeds|Flower Seeds| Seeds\b/gi,'').trim();
   a.append(image,label,title);card.append(a);fragment.append(card);
  }
  track.replaceChildren(fragment);root.hidden=!track.children.length;
 }
 async function refresh(){
  const current=++version;
  try{
   const shop=window.Shopify?.shop;if(!shop)return;
   let token=null;try{token=localStorage.getItem('wishlist_guest_token')}catch{}
   const customer=window.shopifyCustomer;
   const params=new URLSearchParams({shop});const headers={};
   if(token){params.set('guestToken',token);headers['X-Guest-Token']=token}
   if(customer?.isLoggedIn&&customer.id)headers['X-Shopify-Customer-Id']=String(customer.id);
   const r=await fetch('/a/magic-wishlist?'+params,{credentials:'same-origin',headers,cache:'no-store'});
   if(!r.ok)return;const data=await r.json();
   if(current===version&&data.success&&Array.isArray(data.wishlist?.items))await render(data.wishlist.items);
  }catch{}
 }
 function schedule(){clearTimeout(timer);timer=setTimeout(refresh,250)}
 window.addEventListener('wishlist:updated',schedule);
 window.addEventListener('pageshow',schedule);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule()});
 refresh();setTimeout(refresh,1800);
})();

