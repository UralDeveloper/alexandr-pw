/* Страница проекта: 10 вариантов оформления. Выбор — ?v=1…10 и переключатель внизу. */
(function(){
const NAMES=['Обложка на весь экран','Две колонки, текст закреплён','Карусель','Бенто','Редакционный','Просмотрщик','Тёмный','Лайтбокс','Стопка карточек','Презентация'];
const U=g=>'../'+g.src;
const pad=n=>String(n).padStart(2,'0');
const im=(g,alt)=>`<img src="${U(g)}" width="${g.w}" height="${g.h}" alt="${esc(alt)}" loading="lazy">`;
const kind=g=>{if(g.tall||g.h>g.w*1.8)return g.w<480?'phone':'scroll';const r=g.w/g.h;return r>.8&&r<1.25?'sq':'wide'};
const frame=(g,alt)=>{const k=kind(g);
  if(k==='phone')return `<figure class="fr phone"><div class="vp">${im(g,alt)}</div></figure>`;
  if(k==='sq')return `<figure class="fr sq">${im(g,alt)}</figure>`;
  return `<figure class="fr win ${k}"><div class="bar"><i></i><i></i><i></i></div><div class="vp">${im(g,alt)}</div></figure>`};
let S=null;

function parts(w){
  const all=[...w.gallery];
  const cover=all.find(g=>g.src.includes('macbook'))||all.find(g=>!g.tall&&g.w/g.h>1.2)||null;
  const rest=all.filter(g=>g!==cover);
  return {cover,rest,all:cover?[cover,...rest]:rest};
}
const btns=c=>(c.w.url?`<a class="btn" href="${esc(c.w.url)}" target="_blank" rel="noopener">${c.P.visit}</a>`:'')+(c.w.be?`<a class="btn ghost" href="${esc(c.w.be)}" target="_blank" rel="noopener">${c.P.be}</a>`:'');
const host=w=>w.url?w.url.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,''):'';
function factList(c){
  const w=c.w,P=c.P,cl=(w.client||'').split(' - ')[0];
  return [[P.year,w.year],[P.client,cl&&cl!==w.ru?esc(cl):''],[P.tech,w.tech.split(', ').map(t=>`<span>${esc(t)}</span>`).join('')],[P.site,host(w)?`<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(host(w))}</a>`:'']].filter(x=>x[1]);
}
const facts=(c,cls='')=>`<dl class="facts ${cls}">${factList(c).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
const title=c=>`<h1>${esc(c.w[c.l])}</h1>`;
const lead=c=>`<p class="lead">${esc(c.w.desc[c.l])}</p>`;
const head=(c,cls='')=>`<section class="phead ${cls}">${title(c)}${lead(c)}<div class="btns">${btns(c)}</div></section>`;
function pn(c){
  const i=c.works.indexOf(c.w),pv=c.works[(i+c.works.length-1)%c.works.length],nx=c.works[(i+1)%c.works.length];
  const card=(x,lab,cls)=>`<a class="pcard ${cls}" href="${x.slug}.html${location.search}">${x.img?`<img src="../${x.img}" alt="">`:''}<span><small>${lab}</small><b>${esc(x[c.l])}</b></span></a>`;
  return `<nav class="pn">${card(pv,'‹ '+c.P.prev,'')}${card(nx,c.P.next+' ›','nx')}</nav>`;
}
const cap=(i,n)=>`<figcaption>${pad(i+1)} / ${pad(n)}</figcaption>`;

const V={
1:c=>`<header class="v1h">${c.cover?`<img src="${U(c.cover)}" alt="">`:''}<div class="v1t">${title(c)}${lead(c)}<div class="btns">${btns(c)}</div></div></header>${facts(c)}<div class="v1cols">${c.rest.map(g=>`<div>${frame(g,c.w[c.l])}</div>`).join('')}</div>${pn(c)}`,
2:c=>`<div class="v2"><aside>${title(c)}${lead(c)}<div class="btns">${btns(c)}</div>${facts(c,'col')}</aside><div class="v2r">${c.all.map(g=>frame(g,c.w[c.l])).join('')}</div></div>${pn(c)}`,
3:c=>`${head(c,'left')}${facts(c)}<div class="v3w"><div class="v3" id="v3">${c.all.map(g=>`<div class="sl">${frame(g,c.w[c.l])}</div>`).join('')}</div><div class="v3a"><button data-d="-1" aria-label="‹">‹</button><button data-d="1" aria-label="›">›</button></div></div>${pn(c)}`,
4:c=>{const pat=['a','b','b','c','b','a','b','c','b','b'];const F=factList(c);
  return `<div class="v4"><div class="bt t0"><h1>${esc(c.w[c.l])}</h1>${lead(c)}<div class="btns">${btns(c)}</div></div>${F.map((x,i)=>`<div class="bt tf f${i%3}"><small>${x[0]}</small><div>${x[1]}</div></div>`).join('')}${c.all.map((g,i)=>`<button class="bt ti ${pat[i%pat.length]}" data-i="${i}" style="background-image:url('${U(g)}')" aria-label="${i+1}"></button>`).join('')}</div>${pn(c)}`},
5:c=>`<section class="v5h"><small>${c.w.year} — ${esc(c.w.tech)}</small>${title(c)}${lead(c)}<div class="btns">${btns(c)}</div></section>${facts(c,'rule')}<div class="v5l">${c.all.map((g,i)=>`<figure class="v5f">${frame(g,c.w[c.l])}${cap(i,c.all.length)}</figure>`).join('')}</div>${pn(c)}`,
6:c=>`${head(c,'left')}<div class="v6"><div class="v6s" id="v6s">${frame(c.all[0],c.w[c.l])}</div><div class="v6t" id="v6t">${c.all.map((g,i)=>`<button class="${i?'':'on'}" data-i="${i}"><img src="${U(g)}" alt="" loading="lazy"></button>`).join('')}</div></div>${facts(c)}${pn(c)}`,
7:c=>`${head(c)}${c.cover?`<div class="v7c"><img src="${U(c.cover)}" alt=""></div>`:''}${facts(c,'pills')}<div class="v7g">${c.rest.map(g=>frame(g,c.w[c.l])).join('')}</div>${pn(c)}`,
8:c=>`${head(c,'left')}${facts(c)}<div class="v8g">${c.all.map((g,i)=>`<button class="th" data-i="${i}"><img src="${U(g)}" alt="" loading="lazy"></button>`).join('')}</div>${pn(c)}`,
9:c=>`${head(c)}<div class="v9">${c.all.map((g,i)=>`<div class="v9c" style="top:${86+i*14}px">${frame(g,c.w[c.l])}</div>`).join('')}</div>${facts(c)}${pn(c)}`,
10:c=>`<div class="v10"><section class="v10t">${title(c)}${lead(c)}<div class="btns">${btns(c)}</div>${facts(c,'center')}</section>${c.all.map((g,i)=>`<section class="v10s">${frame(g,c.w[c.l])}<small>${pad(i+1)} / ${pad(c.all.length)}</small></section>`).join('')}</div>${pn(c)}`
};

function ver(){const q=+new URLSearchParams(location.search).get('v');return q>=1&&q<=10?q:(+localStorage.getItem('pv')||1)}

function lightbox(items,start){
  let i=start,box=$('#lb');
  if(!box){box=document.createElement('div');box.id='lb';
    box.innerHTML='<div class="lbs"><img alt=""></div><button class="x" aria-label="×">×</button><button class="p" aria-label="‹">‹</button><button class="n" aria-label="›">›</button><span class="ct"></span>';
    document.body.append(box);}
  const show=()=>{box.querySelector('img').src=U(items[i]);box.querySelector('.lbs').scrollTop=0;box.querySelector('.ct').textContent=`${i+1} / ${items.length}`};
  const go=d=>{i=(i+d+items.length)%items.length;show()};
  const close=()=>{box.classList.remove('on');document.removeEventListener('keydown',key)};
  const key=e=>{if(e.key==='Escape')close();if(e.key==='ArrowRight')go(1);if(e.key==='ArrowLeft')go(-1)};
  box.querySelector('.x').onclick=close;box.querySelector('.p').onclick=()=>go(-1);box.querySelector('.n').onclick=()=>go(1);
  box.onclick=e=>{if(e.target===box||e.target.classList.contains('lbs'))close()};
  document.addEventListener('keydown',key);show();box.classList.add('on');
}

function wire(v,c){
  document.documentElement.classList.toggle('snap',v===10);
  if(v===3){const t=$('#v3');$$('.v3a button').forEach(b=>b.onclick=()=>t.scrollBy({left:+b.dataset.d*t.clientWidth*.8,behavior:'smooth'}))}
  if(v===4)$$('.v4 .ti').forEach(b=>b.onclick=()=>lightbox(c.all,+b.dataset.i));
  if(v===8)$$('.v8g .th').forEach(b=>b.onclick=()=>lightbox(c.all,+b.dataset.i));
  if(v===6)$$('#v6t button').forEach(b=>b.onclick=()=>{$$('#v6t button').forEach(x=>x.classList.toggle('on',x===b));const s=$('#v6s');s.classList.remove('in');setTimeout(()=>{s.innerHTML=frame(c.all[+b.dataset.i],c.w[c.l]);s.classList.add('in')},120)});
}

function switcher(v){
  let s=$('#pvs');
  if(!s){s=document.createElement('div');s.id='pvs';document.body.append(s)}
  s.innerHTML='<span>Вариант</span>'+NAMES.map((n,i)=>`<button class="${i+1===v?'on':''}" data-v="${i+1}" title="${n}">${i+1}</button>`).join('')+`<em>${NAMES[v-1]}</em>`;
  s.querySelectorAll('button').forEach(b=>b.onclick=()=>{localStorage.setItem('pv',b.dataset.v);const u=new URL(location);u.searchParams.set('v',b.dataset.v);history.replaceState(null,'',u);draw();scrollTo({top:0})});
}

function draw(){
  if(!S)return;
  const v=ver(),c={...S,...parts(S.w),P:S.d.project};
  document.body.className=document.body.className.replace(/\bpv-\d+\b/g,'').trim();document.body.classList.add('pv-'+v);
  $('#proj').innerHTML=V[v](c);
  if(typeof typoDom==='function')typoDom($('#proj'));
  wire(v,c);switcher(v);
}
window.renderProject=function(w,works,d,l){S={w,works,d,l};draw()};
})();
