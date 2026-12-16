export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(u){try{const x=new URL(u);return ['https:','http:'].includes(x.protocol)?x:null}catch{return null}}
export function load(d){
  const map=l=>new Map(l.map(x=>[x.id,x])),cat=map(d.categories),st=map(d.status),dom=map(d.domains);
  const ids=new Set(),slugs=new Set(),sites=[],errors=[];
  (Array.isArray(d.websites)?d.websites:[]).forEach((w,i)=>{
    const u=safeUrl(w?.url);
    if(!(u&&w.id&&w.name&&/^[a-z0-9-]+$/.test(w.slug)&&cat.has(w.category)&&st.has(w.statusId)&&dom.has(w.domainType)&&u.hostname.endsWith('.'+w.domainType)&&!ids.has(w.id)&&!slugs.has(w.slug)))return errors.push(w?.id||'record '+(i+1));
    ids.add(w.id);slugs.add(w.slug);
    sites.push({...w,url:u.href,host:u.hostname,categoryName:cat.get(w.category).name,statusLabel:st.get(w.statusId).label,domainLabel:dom.get(w.domainType).label});
  });
  return{sites,errors};
}
export const logo=w=>`<img class="logo" src="/assets/images/fallback.svg" data-try="${esc([w.logo,w.favicon&&new URL(w.url).origin+'/favicon.ico'].filter(Boolean).join('|'))}" alt="Logo ${esc(w.name)}" width="48" height="48" loading="lazy">`;
export const visit=w=>`<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer" aria-label="Visit Website: ${esc(w.name)}, ${esc(w.host)}">Visit Website</a>`;
const root='.abangadekganteng.my.id';
export const host=w=>{const h=esc(w.host);return h.endsWith(root)?`<b>${h.slice(0,-root.length)}</b>${root}`:`<b>${h}</b>`};
export const meta=w=>`<p class="meta">${esc(w.categoryName)}, ${esc(w.domainLabel)}. <span class="st ${esc(w.statusId)}">Status: ${esc(w.statusLabel)}</span></p>`;
export const card=w=>`<article class="card">${logo(w)}<div><h3>${esc(w.name)}</h3><p class="host">${host(w)}</p><p>${esc(w.description)}</p>${meta(w)}</div><div class="actions">${visit(w)}<a class="btn ghost" href="/website/${w.slug}/" aria-label="Detail: ${esc(w.name)}, ${esc(w.host)}">Detail</a></div></article>`;
export function pick(sites,{q='',cat='',dom='',sort='newest'}={}){
  const n=q.trim().toLowerCase(),az=(a,b)=>a.name.localeCompare(b.name);
  const by={az,za:(a,b)=>az(b,a),newest:(a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')||az(a,b),featured:(a,b)=>!!b.featured-!!a.featured||az(a,b)};
  return sites.filter(w=>(!cat||w.category===cat)&&(!dom||w.domainType===dom)&&[w.name,w.url,w.description,w.categoryName].join(' ').toLowerCase().includes(n)).sort(by[sort]||by.newest);
}
