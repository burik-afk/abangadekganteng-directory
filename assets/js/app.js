import{esc,load,card,pick}from'./lib.js';
function logos(){document.querySelectorAll('img[data-try]').forEach(img=>{const list=img.dataset.try.split('|').filter(Boolean);img.removeAttribute('data-try');const next=()=>{const src=list.shift();if(!src)return;const p=new Image();p.onload=()=>img.src=src;p.onerror=next;p.src=src};next()})}
logos();
const page=document.body.dataset.page,out=document.querySelector('#out');
if(out)init().catch(()=>out.innerHTML='<p class="note">Directory data could not be loaded. Refresh the page, or check the JSON files in /data.</p>');
async function init(){
  const d=Object.fromEntries(await Promise.all(['websites','categories','domains','status','settings'].map(async n=>{const r=await fetch(`/data/${n}.json`);if(!r.ok)throw Error(n);return[n,await r.json()]})));
  const{sites,errors}=load(d),size=d.settings.pageSize||12;
  const grid=l=>l.length?`<div class="list">${l.map(card).join('')}</div>`:'<p class="note">No websites to show here. Try clearing the search or filters.</p>';
  const show=h=>{out.innerHTML=(errors.length?`<p class="note">${errors.length} record(s) skipped because of invalid data.</p>`:'')+h;logos()};
  const featured=pick(sites,{sort:'az'}).filter(s=>s.featured);
  const dated=pick(sites).filter(s=>s.createdAt);
  if(page==='home')return show(`<h2>Browse by domain</h2><ul class="chips">${d.domains.map(x=>`<li><a href="/domain/${x.id.replace('.','-')}/">${esc(x.label)} (${sites.filter(s=>s.domainType===x.id).length})</a></li>`).join('')}</ul><h2>Featured</h2>${grid(featured)}<h2>Recently added</h2>${dated.length?grid(dated.slice(0,4)):'<p class="lead">No dates recorded yet. <a href="/explore/">See all websites</a>.</p>'}`);
  if(page==='domain'){const x=d.domains.find(x=>location.pathname.includes('/'+x.id.replace('.','-')+'/'));return show(grid(pick(sites,{dom:x?.id,sort:'az'})))}
  if(page==='featured')return show(grid(featured));
  if(page==='recent')return show((dated.length?'':'<p class="lead">No dates recorded yet, so these are listed A–Z.</p>')+grid(pick(sites)));
  if(page==='categories'){const c=new URLSearchParams(location.search).get('c');return show(`<ul class="chips">${d.categories.map(x=>`<li><a href="?c=${esc(x.id)}"${x.id===c?' aria-current="true"':''}>${esc(x.name)} (${sites.filter(s=>s.category===x.id).length})</a></li>`).join('')}</ul>${c?grid(pick(sites,{cat:c,sort:'az'})):'<p>Choose a category to see its websites.</p>'}`)}
  const f=document.querySelector('#filters');
  f.elements.cat.append(...d.categories.map(x=>new Option(x.name,x.id)));
  f.elements.dom.append(...d.domains.map(x=>new Option(x.label,x.id)));
  f.elements.q.value=new URLSearchParams(location.search).get('q')||'';
  let limit=size;
  const draw=()=>{const l=pick(sites,Object.fromEntries(new FormData(f)));show(`<p role="status">${l.length} result(s)</p>${grid(l.slice(0,limit))}${l.length>limit?'<button id="more" class="btn ghost">Show more</button>':''}`);document.querySelector('#more')?.addEventListener('click',()=>{limit+=size;draw()})};
  const fresh=()=>{limit=size;draw()};
  f.addEventListener('input',fresh);
  f.addEventListener('reset',()=>setTimeout(fresh));
  f.addEventListener('submit',e=>e.preventDefault());
  draw();
}
