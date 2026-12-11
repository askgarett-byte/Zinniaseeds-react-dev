(function(){
const resources=new Map();
window.zsWorkspaceResource=function(mode,ttl,scope='public',persist=false){
const key=scope+':'+mode;if(resources.has(key))return resources.get(key);
let value=null,stamp=0,pending=null,epoch=0;
const storageKey='zs-workspace-v1:'+key;
if(persist){try{const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null');if(saved&&Date.now()-saved.stamp<86400000){value=saved.value;stamp=saved.stamp}}catch{}}
const api={peek:()=>value,get(force=false){if(!force&&value&&Date.now()-stamp<ttl)return Promise.resolve(value);if(pending)return pending;const version=epoch;pending=fetch('/apps/zs-companion?mode='+mode,{credentials:'same-origin',cache:'no-store'}).then(async r=>{const a=await r.json();if(!r.ok)throw Error(a.error||'Unable to load '+mode);if(version===epoch){value=a;stamp=Date.now();if(persist){try{const safe=JSON.stringify({stamp,value:a});if(safe.length<250000)sessionStorage.setItem(storageKey,safe)}catch{}}}return a}).finally(()=>pending=null);return pending},invalidate(){epoch++;stamp=0},set(a){epoch++;value=a;stamp=Date.now()}};
resources.set(key,api);return api;
};
})();
