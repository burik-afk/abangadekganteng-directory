import fs from'node:fs';
import{esc,load,logo,visit,meta,card}from'./assets/js/lib.js';
const d=Object.fromEntries(['websites','categories','domains','status','settings'].map(n=>[n,JSON.parse(fs.readFileSync(`data/${n}.json`))]));
const{sites,errors}=load(d),S=d.settings,base=S.baseUrl.replace(/\/$/,'');
errors.forEach(e=>console.warn('SKIPPED invalid record:',e));
fs.rmSync('dist',{recursive:true,force:true});
for(const x of['assets','data'])fs.cpSync(x,'dist/'+x,{recursive:true});
if(fs.existsSync('_headers'))fs.copyFileSync('_headers','dist/_headers');
const nav=[['/','Home','M3 11l9-8 9 8v10H3z'],['/explore/','Explore All','M11 4a7 7 0 100 14 7 7 0 000-14zm5 12l5 5'],['/featured/','Featured','M12 3l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 10l6-1z'],['/categories/','Categories','M4 4h6v6H4zm10 0h6v6h-6zM4 14h6v6H4zm10 0h6v6h-6z'],['/recent/','Recently Added','M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3 3'],['/about/','About','M12 3a9 9 0 100 18 9 9 0 000-18zm0 8v5m0-9v.5']];
const urls=[];
function write(path,title,body,{id='',desc=S.description}={}){
  const file='dist'+(path.endsWith('/')?path+'index.html':path),full=title?`${title} | ${S.name}`:S.name,url=base+path,e404=path==='/404.html';
  if(!e404)urls.push(url);
  fs.mkdirSync(file.slice(0,file.lastIndexOf('/')),{recursive:true});
  fs.writeFileSync(file,`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(full)}</title><meta name="description" content="${esc(desc)}">${e404?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">`}<meta property="og:type" content="website"><meta property="og:title" content="${esc(full)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${base}/assets/images/og.png"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#08060c"><link rel="icon" href="/assets/images/icon.png"><link rel="manifest" href="/manifest.webmanifest"><link rel="stylesheet" href="/assets/css/style.css"><script type="module" src="/assets/js/app.js"></script></head><body data-page="${id}"><a class="skip" href="#main">Skip to content</a><nav aria-label="Main"><a class="brand" href="/">ABANGADEKGANTENG<small>Directory</small></a><ul>${nav.map(([h,l,p])=>`<li><a href="${h}"${h===path?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${l}</a></li>`).join('')}</ul></nav><main id="main">${body}</main></body></html>`);
}
const out='<div id="out" aria-live="polite"><p>Loading directory…</p></div><noscript><p>Turn on JavaScript to see the directory.</p></noscript>';
write('/','',`<h1>Everything by ABANGADEKGANTENG, in one place</h1><p class="lead">${esc(S.description)} Status labels are updated by hand, not monitored live.</p>${out}`,{id:'home'});
write('/explore/','Explore All',`<h1>Explore all</h1><form id="filters" role="search"><label>Search<input type="search" name="q" placeholder="Name, URL, description, category"></label><label>Category<select name="cat"><option value="">All categories</option></select></label><label>Domain<select name="dom"><option value="">All domains</option></select></label><label>Sort<select name="sort"><option value="newest">Newest</option><option value="az">A–Z</option><option value="za">Z–A</option><option value="featured">Featured</option></select></label><button type="reset" class="btn ghost">Reset</button></form>${out}`,{id:'explore'});
for(const[id,t]of[['featured','Featured'],['categories','Categories'],['recent','Recently Added']])write(`/${id}/`,t,`<h1>${t}</h1>${out}`,{id,desc:`${t} websites in ${S.name}.`});
write('/about/','About',`<h1>About this directory</h1><p class="lead">${esc(S.name)} is a public catalog of websites, subdomains, tools and experiments by ABANGADEKGANTENG.</p><p>Status labels are set manually by the owner. They are not real-time checks.</p>`);
for(const w of sites){
  const rel=(w.related||[]).map(i=>sites.find(s=>s.id===i)).filter(Boolean);
  write(`/website/${w.slug}/`,w.name,`<p class="crumbs"><a href="/">Home</a> / <a href="/explore/">Explore All</a> / <span aria-current="page">${esc(w.name)}</span></p><div class="head">${logo(w)}<h1>${esc(w.name)}</h1></div><p class="lead">${esc(w.description)}</p>${meta(w)}<dl><dt>Category</dt><dd>${esc(w.categoryName)}</dd><dt>Domain type</dt><dd>${esc(w.domainLabel)}</dd><dt>URL</dt><dd>${esc(w.url)}</dd><dt>Status (set manually)</dt><dd>${esc(w.statusLabel)}</dd><dt>Date added</dt><dd>${esc(w.createdAt||'Not set yet')}</dd></dl><p>${visit(w)}</p>${rel.length?`<h2>Related websites</h2><div class="grid">${rel.map(card).join('')}</div>`:''}`,{desc:w.description});
}
write('/404.html','Page not found','<h1>Page not found</h1><p>This address is not in the directory.</p><p><a class="btn" href="/">Back to Home</a> <a class="btn ghost" href="/explore/">Explore All</a></p>');
fs.writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\nSitemap: ${base}/sitemap.xml\n`);
fs.writeFileSync('dist/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u=>`<url><loc>${u}</loc></url>`).join('')}</urlset>`);
fs.writeFileSync('dist/manifest.webmanifest',JSON.stringify({name:S.name,short_name:'ABANG Directory',start_url:'/',display:'standalone',background_color:'#08060c',theme_color:'#08060c',icons:[{src:'/assets/images/icon.png',sizes:'512x512',type:'image/png'}]}));
console.log(`Built ${urls.length} pages, ${sites.length} websites, ${errors.length} skipped`);
