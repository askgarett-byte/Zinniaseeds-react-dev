// Shared runtime proof: existing Shopify services remain authoritative.
const host=document.getElementById('zs-app-foundation');
if(host && !host.dataset.mounted){
 host.dataset.mounted='1';
 host.textContent='Application foundation: importing React…';
 const base=host.dataset.root||'/';
 let state=Object.freeze({screen:'shop',mode:'global',cartCount:Number(host.dataset.cartCount)||0,cartStatus:'initial',signedIn:host.dataset.signedIn==='yes'});
 const listeners=new Set();
 const publish=patch=>{state=Object.freeze({...state,...patch});listeners.forEach(fn=>fn())};
 const store={getSnapshot:()=>state,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};
 let revision=0;
 function acceptCart(cart){if(Number.isInteger(cart?.item_count)){revision++;publish({cartCount:cart.item_count,cartStatus:'synced'})}}
 async function refreshCart(){const version=++revision;try{const r=await fetch(base+'cart.js',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Cart unavailable');const cart=await r.json();if(version===revision)acceptCart(cart)}catch{if(version===revision)publish({cartStatus:'unavailable'})}}
 document.addEventListener('zs:cart-synced',e=>acceptCart(e.detail?.cart));
 document.addEventListener('zs:cart-updated',()=>refreshCart());
 window.addEventListener('pageshow',refreshCart);
 const services={navigate(screen){if(['shop','feed','garden'].includes(screen)){window.zsCommandCenter?.close();publish({screen,mode:screen==='shop'?'global':'environment'})}},setMode(mode){if(['global','environment','focused','hidden'].includes(mode))publish({mode})},openCart(){if(window.zsCommandCenter)window.zsCommandCenter.show('cart');else if(window.zsOpenCart)window.zsOpenCart();else location.href=base+'cart'},refreshCart};
 try{
 const React=await import('https://esm.sh/react@19.1.0');
 host.textContent='Application foundation: importing React DOM…';
 const {createRoot}=await import('https://esm.sh/react-dom@19.1.0/client?deps=react@19.1.0');
 const h=React.createElement;
 const useApp=()=>React.useSyncExternalStore(store.subscribe,store.getSnapshot);
 function CartStatus(){const s=useApp();return h('p',{'aria-live':'polite'},'Shared cart: '+s.cartCount+' items · '+s.cartStatus)}
 function Screen({name}){const s=useApp();return h('section',null,h('h3',null,name),h(CartStatus),h('p',null,s.signedIn?'Shopify customer signed in':'Guest session'),h('button',{onClick:services.openCart},'Open existing cart'), ' ',h('button',{onClick:services.refreshCart},'Refresh cart'), ' ',h('a',{href:s.signedIn?host.dataset.account:host.dataset.login},s.signedIn?'Account':'Sign in'))}
 function App(){
 const s=useApp(),active=s.screen!=='shop',surface=React.useRef(null);
 React.useEffect(()=>{if(!active)return;const y=window.scrollY;const old=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';document.body.classList.add('zs-app-immersive');return()=>{document.body.classList.remove('zs-app-immersive');document.documentElement.style.overflow=old;window.scrollTo(0,y)}},[active]);
 React.useEffect(()=>{if(surface.current)surface.current.scrollTop=0},[s.screen]);
 React.useEffect(()=>{document.body.dataset.zsAppControls=active?s.mode:'global';return()=>delete document.body.dataset.zsAppControls},[active,s.mode]);
 React.useEffect(()=>{function click(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('#zs-dock a');if(!a)return;let target=a.matches('[data-zs-control-you]')?'garden':a.matches('[href*="/pages/farm-feed"]')?'feed':a.matches('[data-zs-control-home]')?'shop':null;if(target===null){if(a.matches('[data-zs-control-cart]'))return;if(store.getSnapshot().screen!=='shop')services.navigate('shop');return}if(target==='shop'&&store.getSnapshot().screen==='shop')return;e.preventDefault();e.stopImmediatePropagation();services.navigate(target)}window.addEventListener('click',click,true);return()=>window.removeEventListener('click',click,true)},[]);
 const control=(label,fn)=>h('button',{onClick:fn,key:label},label);
 if(!active)return h('div',{className:'zs-app-test'},h('h2',null,'Application shell test'),control('Open Farm Feed',()=>services.navigate('feed')), ' ',control('Open Garden Space',()=>services.navigate('garden')),h(CartStatus));
 return h('div',{className:'zs-app-surface',ref:surface},h('main',{className:'zs-app-test'},h('h2',null,s.screen==='feed'?'Farm Feed':'Garden Space'),h(Screen,{name:'Shared application shell'}),h('p',null,'Control mode: '+s.mode),control('Global controls',()=>services.setMode('global')), ' ',control('Environment controls',()=>services.setMode('environment')), ' ',control('Focused controls',()=>services.setMode('focused')), ' ',control('Hide controls',()=>services.setMode('hidden')),h('p',null,control('Return to shop',()=>services.navigate('shop'))),s.mode==='hidden'&&control('Restore controls',()=>services.setMode('environment'))),s.mode!=='global'&&s.mode!=='hidden'&&h('nav',{className:'zs-app-context-controls','aria-label':'Workspace controls'},...(s.mode==='focused'?[control('Cancel',()=>services.setMode('environment')),control('Done',()=>services.setMode('environment'))]:[control('Home',()=>services.navigate('shop')),control('Farm Feed',()=>services.navigate('feed')),control('Garden',()=>services.navigate('garden')),control('Cart '+s.cartCount,services.openCart)])));
 }
 createRoot(host).render(h(App));refreshCart();
 }catch(error){host.textContent='Application foundation error: '+String(error?.message||error);console.warn('Application foundation unavailable; native storefront remains active',error)}
}
