import"./content-DMltnjbj.js";import{b as w,a as x,l as L,k as S,p as b,d,e as s,u as h,c as u,o as H,f as k}from"./common-C7IcCfBe.js";function j(r){var v;const e=r.news||{},i=L(r),l=(e.highlights||[]).find(t=>S(t,"lead","highlights")),a=l?{source:l.kind,date:l.date,title:l.title,text:l.text,img:l.img,alt:l.alt,focus:l.focus,href:l.href}:e.lead||{},c=b((e.highlights||[]).filter(t=>t!==l&&d(t.title)),"highlights"),n=b((e.press||[]).filter(t=>d(t.outlet)),"press",null),$=(e.talks||[]).filter(t=>d(t.venue)),p=n.map(t=>parseInt(t.year,10)).filter(Boolean),g=p.length?`${Math.min(...p)} to ${Math.max(...p)}`:"",m=c.map((t,o)=>`<article class="hl"${o>=i.highlights?" data-extra hidden":""}>
${t.img?`<div class="hl-vis"><img src="${s(h(t.img))}" alt="${s(t.alt)}" style="${u(t)}" loading="lazy" width="640" height="480"></div>`:`<div class="hl-vis hl-tile" aria-hidden="true"><div class="tb">${H(t.tile||t.title)}</div>${t.tileSub?`<div class="ts">${s(t.tileSub)}</div>`:""}</div>`}
<div class="meta">${s([t.kind,t.date].filter(Boolean).join(", "))}</div>
<h3>${t.href?`<a${k(t.href)}>${s(t.title)}</a>`:s(t.title)}</h3>
<p>${s(t.text)}</p></article>`).join(""),f=n.map((t,o)=>`<article class="press tone-${s(t.tone||"beige")}"${o>=i.press?" data-extra hidden":""}>
<div class="press-card"><span class="py">${s(t.year)}</span><span class="po${t.outlet.length>22?" long":""}">${s(t.outlet)}</span></div>
<p>${s(t.text)}</p>
${d(t.href)?`<a class="text-link press-link" href="${s(h(t.href))}" target="_blank" rel="noopener">${s(e.pressLinkLabel||"Read the article")}<span class="sr-only">: ${s(t.outlet)} (opens in a new tab)</span></a>`:""}
</article>`).join(""),y=$.map((t,o)=>`<li${o>=i.talks?" data-extra hidden":""}><span class="td">${s(t.date)}</span><span class="tk">${s(t.kind)}</span><span class="tv">${s(t.venue)}</span></li>`).join("");return`<div class="wrap news">
<div class="n-head"><h1 class="page-title">${s(e.title)}</h1>${e.intro?`<p class="n-intro">${s(e.intro)}</p>`:""}</div>
${a.title?`<article class="lead-story">${a.img?`<div class="lead-img"><img src="${s(h(a.img))}" alt="${s(a.alt)}" style="${u(a)}" width="900" height="560" fetchpriority="high"></div>`:""}
<div class="lead-body"><div class="meta">${s([a.source,a.date].filter(Boolean).join(", "))}</div><h2>${s(a.title)}</h2><p>${s(a.text)}</p>
${a.href?`<a class="text-link"${k(a.href)}>${s(((v=e.lead)==null?void 0:v.linkLabel)||"Read the story")}<span class="sr-only"> (opens in a new tab)</span></a>`:""}</div></article>`:""}

${c.length?`<section aria-labelledby="h-hl"><div class="section-bar"><h2 id="h-hl" class="section-title">${s(e.highlightsHeading||"Highlights")}</h2></div>
<div class="hl-grid" id="hl-list">${m}</div>${c.length>i.highlights?`<button type="button" class="btn-more" data-for="hl-list">Show all ${c.length} highlights</button>`:""}</section>`:""}

${n.length?`<section aria-labelledby="h-press"><div class="section-bar"><h2 id="h-press" class="section-title">${s(e.pressHeading||"In the press")}</h2>${g?`<span class="aside-note">${s(g)}</span>`:""}</div>
<div class="press-grid" id="press-list">${f}</div>${n.length>i.press?`<button type="button" class="btn-more" data-for="press-list">Show all ${n.length} stories</button>`:""}</section>`:""}

<section aria-labelledby="h-talks"><div class="section-bar"><h2 id="h-talks" class="section-title">${s(e.talksHeading||"Talks")}</h2><a class="text-link invite" href="${s(h(e.inviteHref||"contact.html"))}">${s(e.inviteLabel||"Invite me to speak")}</a></div>
<div class="talks"><div class="t-total"><div class="big">${s(e.talksTotal)}</div><p>${s(e.talksNote)}</p></div>
<div><ul class="rule-list talk-list" id="talk-list">${y}</ul>${$.length>i.talks?`<button type="button" class="btn-more" data-for="talk-list">Show all ${$.length} talks</button>`:""}
${d(e.talksFoot)?`<p class="fine">${s(e.talksFoot)}</p>`:""}</div></div></section>
</div>`}w({active:"News"}).then(r=>{const e=document.getElementById("main");e.innerHTML=j(r),e.querySelectorAll(".btn-more[data-for]").forEach(i=>x(i,document.getElementById(i.dataset.for)))});
