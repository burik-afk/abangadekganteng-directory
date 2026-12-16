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
export const visit=w=>`<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener noreferrer">Visit Website</a>`;
export const meta=w=>`<p class="meta"><span>${esc(w.categoryName)}</span><span>${esc(w.domainLabel)}</span><span class="st ${esc(w.statusId)}" title="Set manually by the owner">${esc(w.statusLabel)}</span></p>`;
export const card=w=>`<article class="card"><div class="head">${logo(w)}<div><h3>${esc(w.name)}</h3><p class="host">${esc(w.host)}</p></div></div><p>${esc(w.description)}</p>${meta(w)}<div class="actions"><a class="btn ghost" href="/website/${w.slug}/">Detail</a>${visit(w)}</div></article>`;
export function pick(sites,{q='',cat='',dom='',sort='newest'}={}){
  const n=q.trim().toLowerCase(),az=(a,b)=>a.name.localeCompare(b.name);
  const by={az,za:(a,b)=>az(b,a),newest:(a,b)=>(b.createdAt||'').localeCompare(a.createdAt||'')||az(a,b),featured:(a,b)=>!!b.featured-!!a.featured||az(a,b)};
  return sites.filter(w=>(!cat||w.category===cat)&&(!dom||w.domainType===dom)&&[w.name,w.url,w.description,w.categoryName].join(' ').toLowerCase().includes(n)).sort(by[sort]||by.newest);
}
