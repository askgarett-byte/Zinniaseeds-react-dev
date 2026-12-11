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
 function Garden(){
 const s=useApp(),[data,setData]=React.useState(null),[error,setError]=React.useState(''),[busy,setBusy]=React.useState(false),[filter,setFilter]=React.useState('published');
 const endpoint='/apps/zs-companion?mode=garden';
 async function request(body){const r=await fetch(endpoint,{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('Unable to load or save your garden.');const a=await r.json();if(!Array.isArray(a.photos))throw Error('Garden response unavailable.');return a}
 const safe=a=>{const {token,...view}=a;return view};
 React.useEffect(()=>{if(!s.signedIn)return;let alive=true;request().then(a=>{if(alive)setData(safe(a))}).catch(e=>{if(alive)setError(e.message)});return()=>{alive=false}},[s.signedIn]);
 async function mutate(action,id){if(busy)return;setBusy(true);setError('');try{const fresh=await request();if(!fresh.token)throw Error('Please sign in again.');const a=await request({action,id,token:fresh.token});setData(safe(a));}catch(e){setError(e.message)}finally{setBusy(false)}}
 function legacy(selector,secondary){services.navigate('shop');window.zsCommandCenter?.show('garden');document.querySelector(selector)?.click();if(secondary)document.querySelector(secondary)?.click()}
 if(!s.signedIn)return h('section',null,h('h2',null,'Welcome to Garden Space'),h('p',null,'Sign in to keep your garden journal and connect with growers.'),h('a',{href:host.dataset.login},'Sign in'));
 const photos=data?.photos||[],avatar=photos.find(x=>x.id===data?.profileId&&x.status==='published')||photos.find(x=>x.status==='published'),cover=photos.find(x=>x.id===data?.coverId&&x.status==='published'),entries=photos.filter(x=>!x.purpose||x.purpose==='entry');
 const button=(label,fn)=>h('button',{type:'button',disabled:busy,onClick:fn},label);
 return h('section',{className:'zs-react-garden'},h('header',null,cover&&h('img',{className:'zs-garden-cover',src:cover.image,alt:'Garden cover'}),avatar&&h('img',{className:'zs-garden-avatar',src:avatar.image,alt:'Garden profile'}),h('h2',null,data?.name||'My Garden'),h('p',null,[data?.region,entries.filter(x=>x.status==='published').length+' public entries'].filter(Boolean).join(' · ')),h('nav',null,button('Edit profile',()=>legacy('[data-zs-my-garden]','[data-garden-edit]')),button('New entry',()=>legacy('[data-zs-my-garden]','[data-garden-add]')),button('Account & orders',()=>legacy('[data-zs-you-orders]')),button('Community',()=>legacy('[data-zs-grower-open]')))),error&&h('p',{role:'alert'},error),!data&&!error&&h('p',{role:'status'},'Loading your garden…'),h('nav',{'aria-label':'Garden entry visibility'},...['published','private','pending'].map(x=>h('button',{key:x,'aria-pressed':filter===x,onClick:()=>setFilter(x)},({published:'Public',private:'Private',pending:'Pending'})[x]))),h('div',{className:'zs-garden-grid'},...entries.filter(x=>x.status===filter||(filter==='private'&&x.status==='declined')).map(x=>h('article',{key:x.id},h('img',{src:x.image,alt:x.caption||'Garden entry',loading:'lazy'}),h('p',null,x.caption),h('small',null,[x.date,x.status].filter(Boolean).join(' · ')),h('details',null,h('summary',null,'Entry options'),x.status==='published'&&button('Set as cover',()=>mutate('cover',x.id)),x.status==='published'&&button('Set as profile image',()=>mutate('profile',x.id)),['private','declined'].includes(x.status)&&button('Submit for sharing',()=>{if(confirm('Submit this entry for public sharing?'))mutate('share',x.id)}),x.status!=='private'&&button('Make private',()=>{if(confirm('Withdraw this entry from public sharing?'))mutate('withdraw',x.id)}))))),data&&!entries.some(x=>x.status===filter||(filter==='private'&&x.status==='declined'))&&h('p',null,'No entries in this view yet.'));
 }
 function App(){
 const s=useApp(),active=s.screen!=='shop',surface=React.useRef(null);
 React.useEffect(()=>{if(!active)return;const y=window.scrollY;const old=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';document.body.classList.add('zs-app-immersive');return()=>{document.body.classList.remove('zs-app-immersive');document.documentElement.style.overflow=old;window.scrollTo(0,y)}},[active]);
 React.useEffect(()=>{if(surface.current)surface.current.scrollTop=0},[s.screen]);
 React.useEffect(()=>{document.body.dataset.zsAppControls=active?s.mode:'global';return()=>delete document.body.dataset.zsAppControls},[active,s.mode]);
 React.useEffect(()=>{function click(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('#zs-dock a');if(!a)return;let target=a.matches('[data-zs-control-you]')?'garden':a.matches('[href*="/pages/farm-feed"]')?'feed':a.matches('[data-zs-control-home]')?'shop':null;if(target===null){if(a.matches('[data-zs-control-cart]'))return;if(store.getSnapshot().screen!=='shop')services.navigate('shop');return}if(target==='shop'&&store.getSnapshot().screen==='shop')return;e.preventDefault();e.stopImmediatePropagation();services.navigate(target)}window.addEventListener('click',click,true);return()=>window.removeEventListener('click',click,true)},[]);
 const control=(label,fn)=>h('button',{onClick:fn,key:label},label);
 if(!active)return h('div',{className:'zs-app-test'},h('h2',null,'Application shell test'),control('Open Farm Feed',()=>services.navigate('feed')), ' ',control('Open Garden Space',()=>services.navigate('garden')),h(CartStatus));
 return h('div',{className:'zs-app-surface',ref:surface},h('main',{className:'zs-app-test'},h('h2',null,s.screen==='feed'?'Farm Feed':'Garden Space'),s.screen==='garden'?h(Garden):h(Screen,{name:'Shared application shell'}),h('p',null,'Control mode: '+s.mode),control('Global controls',()=>services.setMode('global')), ' ',control('Environment controls',()=>services.setMode('environment')), ' ',control('Focused controls',()=>services.setMode('focused')), ' ',control('Hide controls',()=>services.setMode('hidden')),h('p',null,control('Return to shop',()=>services.navigate('shop'))),s.mode==='hidden'&&control('Restore controls',()=>services.setMode('environment'))),s.mode!=='global'&&s.mode!=='hidden'&&h('nav',{className:'zs-app-context-controls','aria-label':'Workspace controls'},...(s.mode==='focused'?[control('Cancel',()=>services.setMode('environment')),control('Done',()=>services.setMode('environment'))]:[control('Home',()=>services.navigate('shop')),control('Farm Feed',()=>services.navigate('feed')),control('Garden',()=>services.navigate('garden')),control('Cart '+s.cartCount,services.openCart)])));
 }
 createRoot(host).render(h(App));refreshCart();
 }catch(error){host.textContent='Application foundation error: '+String(error?.message||error);console.warn('Application foundation unavailable; native storefront remains active',error)}
}
