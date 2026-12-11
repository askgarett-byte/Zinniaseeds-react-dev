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
 const services={navigate(screen){if(['shop','feed','garden'].includes(screen)){window.zsCommandCenter?.close();publish({screen,mode:'global'})}},setMode(mode){if(['global','environment','focused','hidden'].includes(mode))publish({mode})},openCart(){if(window.zsCommandCenter)window.zsCommandCenter.show('cart');else if(window.zsOpenCart)window.zsOpenCart();else location.href=base+'cart'},refreshCart};
 try{
 const React=await import('https://esm.sh/react@19.1.0');
 host.textContent='Application foundation: importing React DOM…';
 const {createRoot}=await import('https://esm.sh/react-dom@19.1.0/client?deps=react@19.1.0');
 const h=React.createElement;
 const useApp=()=>React.useSyncExternalStore(store.subscribe,store.getSnapshot);
 function CartStatus(){const s=useApp();return h('p',{'aria-live':'polite'},'Shared cart: '+s.cartCount+' items · '+s.cartStatus)}
 function Screen({name}){const s=useApp();return h('section',null,h('h3',null,name),h(CartStatus),h('p',null,s.signedIn?'Shopify customer signed in':'Guest session'),h('button',{onClick:services.openCart},'Open existing cart'), ' ',h('button',{onClick:services.refreshCart},'Refresh cart'), ' ',h('a',{href:s.signedIn?host.dataset.account:host.dataset.login},s.signedIn?'Account':'Sign in'))}
 function Garden(){
 const s=useApp(),[awards,setAwards]=React.useState(null),[showAwards,setShowAwards]=React.useState(false),[data,setData]=React.useState(null),[error,setError]=React.useState(''),[busy,setBusy]=React.useState(false),[filter,setFilter]=React.useState('published');
 const endpoint='/apps/zs-companion?mode=garden';
 async function request(body){const r=await fetch(endpoint,{credentials:'same-origin',cache:'no-store',...(body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{})});if(!r.ok)throw Error('Unable to load or save your garden.');const a=await r.json();if(!Array.isArray(a.photos))throw Error('Garden response unavailable.');return a}
 const safe=a=>{const {token,...view}=a;return view};
 React.useEffect(()=>{if(!s.signedIn)return;let alive=true;request().then(a=>{if(alive)setData(safe(a))}).catch(e=>{if(alive)setError(e.message)});return()=>{alive=false}},[s.signedIn]);
 React.useEffect(()=>{if(!s.signedIn)return;let alive=true;fetch('/apps/zs-companion?mode=notifications',{credentials:'same-origin',cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(a=>{if(alive)setAwards(Array.isArray(a.achievements)?a.achievements:[{name:'First Bloom',description:'Share your first approved garden photo.',earned:!!a.firstBloom}])}).catch(()=>{});return()=>{alive=false}},[s.signedIn]);
 function badgeArt(level=1){return h('svg',{viewBox:'0 0 100 100','aria-hidden':true},h('circle',{cx:50,cy:50,r:47,fill:'#f8edcf',stroke:'#b49352',strokeWidth:2}),...(level===1?[[50,50,1.35]]:level===2?[[32,42,.85],[68,59,.85]]:[[50,29,.8],[29,66,.8],[71,66,.8]]).map(([x,y,z],i)=>h('g',{key:i,transform:'translate('+x+' '+y+') scale('+z+')'},...Array.from({length:8},(_,j)=>h('ellipse',{key:j,cx:0,cy:-11,rx:6,ry:10,fill:'#B98097',stroke:'#A66D86',transform:'rotate('+j*45+')'})),h('circle',{r:6,fill:'#C5A254'}))))}
 async function mutate(action,id){if(busy)return;setBusy(true);setError('');try{const fresh=await request();if(!fresh.token)throw Error('Please sign in again.');const a=await request({action,id,token:fresh.token});setData(safe(a));}catch(e){setError(e.message)}finally{setBusy(false)}}
 function legacy(selector,secondary){services.navigate('shop');window.zsCommandCenter?.show('garden');document.querySelector(selector)?.click();if(secondary)document.querySelector(secondary)?.click()}
 if(!s.signedIn)return h('section',null,h('h2',null,'Welcome to Garden Space'),h('p',null,'Sign in to keep your garden journal and connect with growers.'),h('a',{href:host.dataset.login},'Sign in'));
 const photos=data?.photos||[],avatar=photos.find(x=>x.id===data?.profileId&&x.status==='published')||photos.find(x=>x.status==='published'),cover=photos.find(x=>x.id===data?.coverId&&x.status==='published'),entries=photos.filter(x=>!x.purpose||x.purpose==='entry');
 const button=(label,fn)=>h('button',{type:'button',disabled:busy,onClick:fn},label);
 return h('section',{className:'zs-react-garden'},h('header',null,cover&&h('img',{className:'zs-garden-cover',src:cover.image,alt:'Garden cover'}),avatar&&h('img',{className:'zs-garden-avatar',src:avatar.image,alt:'Garden profile'}),h('h2',null,data?.name||'My Garden'),h('p',null,[data?.region,entries.filter(x=>x.status==='published').length+' public entries'].filter(Boolean).join(' · ')),awards&&h('div',{className:'zs-garden-awards'},...awards.filter(x=>x.earned&&x.family!=='bee').map(x=>h('button',{key:x.name,onClick:()=>setShowAwards(v=>!v),'aria-expanded':showAwards},badgeArt(Math.max(1,Math.min(3,Number(x.level)||1))),h('span',null,x.name))),h('button',{onClick:()=>setShowAwards(v=>!v),'aria-expanded':showAwards},'Achievements')),showAwards&&h('section',{className:'zs-garden-award-list'},...awards.filter(x=>x.family!=='bee').map(x=>h('article',{key:x.name},badgeArt(Math.max(1,Math.min(3,Number(x.level)||1))),h('div',null,h('strong',null,x.name),h('p',null,x.description),h('small',null,x.earned?'Earned':'Not yet earned'))))),h('nav',{className:'zs-garden-actions'},button('Edit profile',()=>legacy('[data-zs-my-garden]','[data-garden-edit]')),button('New entry',()=>legacy('[data-zs-my-garden]','[data-garden-add]')),button('Account & orders',()=>legacy('[data-zs-you-orders]')),button('Following',()=>legacy('[data-zs-grower-open]')),h('a',{href:base+'pages/where-our-flowers-grow'},'Garden Community'))),error&&h('p',{role:'alert'},error),!data&&!error&&h('p',{role:'status'},'Loading your garden…'),h('nav',{className:'zs-garden-tabs','aria-label':'Garden entry visibility'},...['published','private','pending'].map(x=>h('button',{key:x,'aria-pressed':filter===x,onClick:()=>setFilter(x)},({published:'Public',private:'Private',pending:'Pending'})[x]))),h('div',{className:'zs-garden-grid'},...entries.filter(x=>x.status===filter||(filter==='private'&&x.status==='declined')).map(x=>h('article',{key:x.id},h('img',{src:x.image,alt:x.caption||'Garden entry',loading:'lazy'}),h('p',null,x.caption),h('small',null,[x.date,x.status].filter(Boolean).join(' · ')),h('details',null,h('summary',null,'Entry options'),x.status==='published'&&button('Set as cover',()=>mutate('cover',x.id)),x.status==='published'&&button('Set as profile image',()=>mutate('profile',x.id)),['private','declined'].includes(x.status)&&button('Submit for sharing',()=>{if(confirm('Submit this entry for public sharing?'))mutate('share',x.id)}),x.status!=='private'&&button('Make private',()=>{if(confirm('Withdraw this entry from public sharing?'))mutate('withdraw',x.id)}))))),data&&!entries.some(x=>x.status===filter||(filter==='private'&&x.status==='declined'))&&h('p',null,'No entries in this view yet.'));
 }
 function FarmFeed(){
 const posts=React.useMemo(()=>Array.from(document.getElementById('zs-app-feed-source')?.content.querySelectorAll('article')||[]).map(el=>({id:el.dataset.feedHandle,title:el.dataset.feedTitle,date:el.dataset.feedDate,profile:el.dataset.feedProfile,destination:el.dataset.feedDestination,caption:el.querySelector('p')?.textContent,media:el.querySelector('video,img')?.outerHTML})),[]);
 return h('section',{className:'zs-app-feed'},...posts.map(p=>h('article',{key:p.id,className:'zs-app-feed-post'},h('header',null,h('strong',null,'ZinniaSeeds.com'),h('small',null,p.profile+' · '+p.date)),p.media&&h('div',{className:'zs-app-feed-media',dangerouslySetInnerHTML:{__html:p.media}}),h('p',null,p.caption||p.title),p.destination&&h('a',{href:p.destination},'Explore more'),h('a',{href:base+'pages/farm-feed#zsv-'+encodeURIComponent(p.id)},'Open original post'))),!posts.length&&h('p',null,'No Farm Feed posts available.'));
 }
 function App(){
 const s=useApp(),active=s.screen!=='shop',surface=React.useRef(null);
 React.useEffect(()=>{if(!active)return;const y=window.scrollY;const old=document.documentElement.style.overflow;document.documentElement.style.overflow='hidden';document.body.classList.add('zs-app-immersive');return()=>{document.body.classList.remove('zs-app-immersive');document.documentElement.style.overflow=old;window.scrollTo(0,y)}},[active]);
 React.useEffect(()=>{if(surface.current)surface.current.scrollTop=0},[s.screen]);
 React.useEffect(()=>{document.body.dataset.zsAppControls=active?s.mode:'global';return()=>delete document.body.dataset.zsAppControls},[active,s.mode]);
 React.useEffect(()=>{function click(e){if(!e.isTrusted||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const a=e.target.closest('#zs-dock a');if(!a)return;let target=a.matches('[data-zs-control-you]')?'garden':a.matches('[href*="/pages/farm-feed"]')?'feed':a.matches('[data-zs-control-home]')?'shop':null;if(target===null){if(a.matches('[data-zs-control-cart]'))return;if(store.getSnapshot().screen!=='shop')services.navigate('shop');return}if(target==='shop'&&store.getSnapshot().screen==='shop')return;e.preventDefault();e.stopImmediatePropagation();services.navigate(target)}window.addEventListener('click',click,true);return()=>window.removeEventListener('click',click,true)},[]);
 if(!active)return null;
 return h('div',{className:'zs-app-surface',ref:surface},h('main',{className:'zs-app-page'},h('header',{className:'zs-app-page-heading'},h('small',null,'ZINNIASEEDS.COM'),h('h1',null,'Garden Space'),h('nav',{className:'zs-space-switch','aria-label':'Garden Space views'},...['garden','feed'].map(id=>h('button',{key:id,type:'button','aria-pressed':s.screen===id,onClick:()=>services.navigate(id)},id==='garden'?'My Garden':'Farm Feed')))),s.screen==='garden'?h(Garden):h(FarmFeed)));

 }
 createRoot(host).render(h(App));refreshCart();
 }catch(error){host.textContent='Application foundation error: '+String(error?.message||error);console.warn('Application foundation unavailable; native storefront remains active',error)}
}
