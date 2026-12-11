// Shared runtime proof: existing Shopify services remain authoritative.
const host=document.getElementById('zs-app-foundation');
if(host && !host.dataset.mounted){
 host.dataset.mounted='1';
 host.textContent='Application foundation: importing React…';
 const base=host.dataset.root||'/';
 let state=Object.freeze({screen:'feed',cartCount:Number(host.dataset.cartCount)||0,cartStatus:'initial',signedIn:host.dataset.signedIn==='yes'});
 const listeners=new Set();
 const publish=patch=>{state=Object.freeze({...state,...patch});listeners.forEach(fn=>fn())};
 const store={getSnapshot:()=>state,subscribe(fn){listeners.add(fn);return()=>listeners.delete(fn)}};
 let revision=0;
 function acceptCart(cart){if(Number.isInteger(cart?.item_count)){revision++;publish({cartCount:cart.item_count,cartStatus:'synced'})}}
 async function refreshCart(){const version=++revision;try{const r=await fetch(base+'cart.js',{credentials:'same-origin',cache:'no-store'});if(!r.ok)throw Error('Cart unavailable');const cart=await r.json();if(version===revision)acceptCart(cart)}catch{if(version===revision)publish({cartStatus:'unavailable'})}}
 document.addEventListener('zs:cart-synced',e=>acceptCart(e.detail?.cart));
 document.addEventListener('zs:cart-updated',()=>refreshCart());
 window.addEventListener('pageshow',refreshCart);
 const services={navigate(screen){if(['feed','garden'].includes(screen))publish({screen})},openCart(){if(window.zsCommandCenter)window.zsCommandCenter.show('cart');else if(window.zsOpenCart)window.zsOpenCart();else location.href=base+'cart'},refreshCart};
 try{
 const React=await import('https://esm.sh/react@19.1.0');
 host.textContent='Application foundation: importing React DOM…';
 const {createRoot}=await import('https://esm.sh/react-dom@19.1.0/client?deps=react@19.1.0');
 const h=React.createElement;
 const useApp=()=>React.useSyncExternalStore(store.subscribe,store.getSnapshot);
 function CartStatus(){const s=useApp();return h('p',{'aria-live':'polite'},'Shared cart: '+s.cartCount+' items · '+s.cartStatus)}
 function Screen({name}){const s=useApp();return h('section',null,h('h3',null,name),h(CartStatus),h('p',null,s.signedIn?'Shopify customer signed in':'Guest session'),h('button',{onClick:services.openCart},'Open existing cart'), ' ',h('button',{onClick:services.refreshCart},'Refresh cart'), ' ',h('a',{href:s.signedIn?host.dataset.account:host.dataset.login},s.signedIn?'Account':'Sign in'))}
 function App(){const s=useApp();return h('div',{className:'zs-app-test'},h('h2',null,'Application foundation test'),h('nav',{'aria-label':'Test destinations'},...['feed','garden'].map(id=>h('button',{key:id,'aria-pressed':s.screen===id,onClick:()=>services.navigate(id)},id==='feed'?'Farm Feed':'Garden Space'))),h(Screen,{name:s.screen==='feed'?'Farm Feed':'Garden Space'}),h('small',null,'Shared runtime test only. Existing storefront remains active.'))}
 createRoot(host).render(h(App));refreshCart();
 }catch(error){host.textContent='Application foundation error: '+String(error?.message||error);console.warn('Application foundation unavailable; native storefront remains active',error)}
}
