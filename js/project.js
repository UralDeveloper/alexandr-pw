/* Страница проекта: шапка с обложкой, описание, мозаика-галерея с просмотром. */
(function(){
const U=g=>'../'+g.src;
const pad=n=>String(n).padStart(2,'0');
const im=(g,alt)=>`<img src="${U(g)}" width="${g.w}" height="${g.h}" alt="${esc(alt)}" loading="lazy">`;
const kind=g=>{if(g.tall||g.h>g.w*1.8)return g.w<480?'phone':'scroll';const r=g.w/g.h;return r>.8&&r<1.25?'sq':'wide'};
const frame=(g,alt)=>{const k=kind(g);
  if(k==='phone')return `<figure class="fr phone"><div class="vp">${im(g,alt)}</div></figure>`;
  if(k==='sq')return `<figure class="fr sq">${im(g,alt)}</figure>`;
  return `<figure class="fr win ${k}"><div class="bar"><i></i><i></i><i></i></div><div class="vp">${im(g,alt)}</div></figure>`};
const SHOW=8;
/* плитки собираются блоками 4×2, чтобы в мозаике не оставалось дыр */
function layout(n){
  const out=[],A=['a','b','b','c'],B=['b','b','a','c'];let blk=0;
  while(n-out.length>=4){out.push(...(blk++%2?B:A))}
  const r=n-out.length;
  if(r===1)out.push('w');if(r===2)out.push('c','c');if(r===3)out.push('a','c','c');
  return out;
}
let S=null;

function parts(w){
  const all=[...w.gallery];
  const cover=all.find(g=>g.src.includes('macbook'))||all.find(g=>!g.tall&&g.w/g.h>1.2)||null;
  const rest=all.filter(g=>g!==cover);
  return {cover,rest};
}
const host=w=>w.url?w.url.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,''):'';
const btns=c=>(c.w.url?`<a class="btn" href="${esc(c.w.url)}" target="_blank" rel="noopener">${c.P.visit}</a>`:'')+(c.w.be?`<a class="btn ghost" href="${esc(c.w.be)}" target="_blank" rel="noopener">${c.P.be}</a>`:'');
function facts(c){
  const w=c.w,P=c.P,cl=(w.client||'').split(' - ')[0];
  const list=[[P.year,w.year],[P.client,cl&&cl!==w.ru?esc(cl):''],[P.tech,w.tech.split(', ').map(t=>`<span>${esc(t)}</span>`).join('')],[P.site,host(w)?`<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(host(w))}</a>`:'']].filter(x=>x[1]);
  return `<dl class="facts">${list.map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('')}</dl>`;
}
function pn(c){
  const i=c.works.indexOf(c.w),pv=c.works[(i+c.works.length-1)%c.works.length],nx=c.works[(i+1)%c.works.length];
  const card=(x,lab,cls)=>`<a class="pcard ${cls}" href="${x.slug}.html">${x.img?`<img src="../${x.img}" alt="">`:''}<span><small>${lab}</small><b>${esc(x[c.l])}</b></span></a>`;
  return `<nav class="pn">${card(pv,'‹ '+c.P.prev,'')}${card(nx,c.P.next+' ›','nx')}</nav>`;
}

function gallery(c){
  const items=c.rest,n=items.length;
  if(!n)return '';
  if(n<=2)return `<section class="pg"><h2>${c.P.gallery}</h2><div class="few">${items.map(g=>frame(g,c.w[c.l])).join('')}</div></section>`;
  const lay=layout(n);
  const tiles=items.map((g,i)=>`<button class="tile ${lay[i]}${i>=SHOW?' more':''}" data-i="${i}" style="background-image:url('${U(g)}')" aria-label="${i+1} / ${n}"><span>${pad(i+1)}</span></button>`).join('');
  const more=n>SHOW?`<div class="morewrap"><button class="btn ghost" id="more" data-n="${n-SHOW}"></button></div>`:'';
  return `<section class="pg"><h2>${c.P.gallery}</h2><div class="mosaic">${tiles}</div>${more}</section>`;
}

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

function draw(){
  if(!S)return;
  const c={...S,...parts(S.w),P:S.d.project},w=c.w,l=c.l;
  const hero=c.cover?`<img src="${U(c.cover)}" alt="">`:'';
  $('#proj').innerHTML=`<header class="ph${c.cover?'':' nocover'}">${hero}<div class="pt"><h1>${esc(w[l])}</h1><div class="btns">${btns(c)}</div></div></header>`
    +facts(c)
    +`<section class="about"><h2>${c.P.about}</h2><p>${esc(w.desc[l])}</p></section>`
    +gallery(c)+pn(c);
  if(typeof typoDom==='function')typoDom($('#proj'));
  const mb=$('#more');
  if(mb){mb.textContent=c.P.more.replace('{n}',mb.dataset.n);mb.onclick=()=>{$$('.tile.more').forEach(e=>e.classList.remove('more'));mb.parentNode.remove()}}
  $$('.tile').forEach(b=>b.onclick=()=>lightbox(c.rest,+b.dataset.i));
  parallax();
}

let ticking=false;
function parallax(){
  const img=$('.ph>img');if(!img||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  const f=()=>{ticking=false;const y=scrollY;if(y<innerHeight*1.2)img.style.transform=`translate3d(0,${y*.22}px,0) scale(${1+Math.min(y,600)/6000})`};
  if(!window.__pp){window.__pp=1;addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(()=>{const i=$('.ph>img');if(i){const y=scrollY;if(y<innerHeight*1.2)i.style.transform=`translate3d(0,${y*.22}px,0) scale(${1+Math.min(y,600)/6000})`}ticking=false})}},{passive:true})}
  f();
}

window.renderProject=function(w,works,d,l){S={w,works,d,l};draw()};
})();
