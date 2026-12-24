const LANGS=['ru','en'];
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const get=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o);
const base=document.body.dataset.base||'';
const urlLang=new URLSearchParams(location.search).get('lang');
let lang=[urlLang,localStorage.getItem('lang'),(navigator.language||'ru').slice(0,2)].find(l=>LANGS.includes(l))||'ru';
const J=u=>fetch(base+u).then(r=>r.json());
const NB='\u00A0';
/* неразрывные пробелы: предлоги, союзы, частицы, числа с единицами, тире */
function typo(str){
  return String(str).split(/(<[^>]+>)/).map(part=>{
    if(part[0]==='<')return part;
    let t=part;
    t=t.replace(/[ \t]+([—–])(?=[ \u00A0])/g,NB+'$1');
    for(let i=0;i<2;i++)t=t.replace(/(^|[\s\u00A0(«"„])([A-Za-zА-Яа-яЁё]{1,3}) (?=[^\s])/g,'$1$2'+NB);
    t=t.replace(/(\d) (?=[A-Za-zА-Яа-яЁё%₽$€°])/g,'$1'+NB);
    t=t.replace(/(№|§|©) /g,'$1'+NB);
    t=t.replace(/([А-Яа-яЁё]{1,2}\.) (?=[А-ЯЁ]\.)/g,'$1'+NB);
    return t;
  }).join('');
}
function typoDom(root){
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('pre,code,script,style')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>n.textContent=typo(n.textContent));
}
const esc=s=>typo(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
let firstRun=true;

function splitWords(el){
  let i=0,last=null;
  (function walk(n){
    [...n.childNodes].forEach(c=>{
      if(c.nodeType===3){
        /* знак препинания сразу после слова приклеиваем к нему, иначе он переносится на новую строку */
        const m=c.previousSibling&&last&&c.textContent.match(/^[.,!?…:;»)"]+/);
        if(m){last.append(m[0]);c.textContent=c.textContent.slice(m[0].length)}
        const f=document.createDocumentFragment();
        c.textContent.split(/([ \t\n]+)/).forEach(t=>{
          if(!t)return;
          if(/^[ \t\n]+$/.test(t)){f.append(' ');return}
          const w=document.createElement('span');w.className='w';
          const s=document.createElement('span');s.textContent=t;s.style.setProperty('--i',i++);
          w.append(s);f.append(w);last=s;
        });
        c.replaceWith(f);
      }else if(c.nodeType===1)walk(c);
    });
  })(el);
}

async function load(l){
  const page=document.body.dataset.page;
  const [d,works,posts]=await Promise.all([J(`i18n/${l}.json`),$('#works,#sWorks,#svc,#pn')?J('data/works.json'):0,$('#posts,#sPosts')?J('data/posts.json'):0]);
  document.documentElement.lang=l;
  localStorage.setItem('lang',l);
  if(page==='project'&&works){
    const w=works.find(x=>x.slug===document.body.dataset.slug);
    if(w){
      d.project.h1=w[l];d.project.lead=w.desc[l];
      d.pages.project={title:`${w[l]} — alexandr.pw`,description:w.desc[l]};
      const P=d.project,host=w.url?w.url.replace(/^https?:\/\/(www\.)?/,'').replace(/\/.*$/,''):'';
      $('#pbtns').innerHTML=(w.url?`<a class="btn" href="${esc(w.url)}" target="_blank" rel="noopener">${P.visit}</a>`:'')+(w.be?`<a class="btn ghost" href="${esc(w.be)}" target="_blank" rel="noopener">${P.be}</a>`:'');
      const client=(w.client||'').split(' - ')[0];
      $('#facts').innerHTML=[[P.year,w.year],[P.client,client&&client!==w.ru?client:''],[P.tech,w.tech.split(', ').map(t=>`<span>${esc(t)}</span>`).join('')],[P.site,host?`<a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(host)}</a>`:'']]
        .filter(x=>x[1]).map(x=>`<div><dt>${x[0]}</dt><dd>${x[1]}</dd></div>`).join('');
      const mb=$('#more');if(mb){mb.textContent=P.more.replace('{n}',mb.dataset.n);mb.onclick=()=>{$$('.it.more').forEach(e=>e.classList.remove('more'));mb.parentNode.remove()}}
      const i=works.indexOf(w),pv=works[(i+works.length-1)%works.length],nx=works[(i+1)%works.length];
      const pc=(x,lab,cls)=>`<a class="pcard ${cls}" href="${x.slug}.html">${x.img?`<img src="../${x.img}" alt="">`:''}<span><small>${lab}</small><b>${esc(x[l])}</b></span></a>`;
      $('#pn').innerHTML=pc(pv,'‹ '+P.prev,'')+pc(nx,P.next+' ›','nx');
    }
  }
  const pm=d.pages&&d.pages[page];
  if(pm){document.title=pm.title;document.querySelector('meta[name=description]').content=pm.description}
  $$('[data-i18n]').forEach(e=>e.innerHTML=typo(get(d,e.dataset.i18n)||''));
  if(!reduce)$$('h1[data-i18n]').forEach(splitWords);
  if(works&&$('#works')){
    $('#works').innerHTML=works.map((w,i)=>{
      const t=esc(w[l]),a=`href="projects/${w.slug}.html"`;
      return `<a class="card rv" ${a}><div class="pic"><span class="num">${String(i+1).padStart(2,'0')}</span><span class="arrow">›</span>${w.img?`<img src="${w.img}" alt="${t}" loading="lazy">`:''}</div><h3>${t}</h3><p>${esc(w.tech)} · ${w.year}</p></a>`}).join('');
    const seen=new Set();
    const cl=works.filter(w=>w.client&&!seen.has(w.client.split(' - ')[0])&&seen.add(w.client.split(' - ')[0]))
      .map(w=>{const n=esc(l==='ru'?w.client.split(' - ')[0]:w.en.split(' — ')[0]);return `<a ${w.url?`href="${esc(w.url)}" target="_blank" rel="noopener"`:''}><span>${n}</span></a>`});
    const half=Math.ceil(cl.length/2),r1=cl.slice(0,half).join(''),r2=cl.slice(half).join('');
    $('#cl1').innerHTML=r1+r1+r1+r1;$('#cl2').innerHTML=r2+r2+r2+r2+r2;
    $('#cW').textContent=String(works.length).padStart(2,'0')+' / projects';
  }
  if(works&&$('#sWorks')){
    if($('#marq')){const tech=[...new Set(works.flatMap(w=>w.tech.split(', ')).filter(Boolean))];const row=tech.map(t=>`<span>${esc(t)}</span>`).join('');$('#marq').innerHTML=row+row}
    if($('#tW'))$('#tW').textContent=works.length;
    if(firstRun){
      const withImg=works.filter(w=>w.img);
      [['#sh2',withImg[3]]].forEach(([s,w])=>{if(w&&$(s))$(s).innerHTML=`<img src="${w.img}" alt="">`});
      
    }
  }
  if(works&&$('#svc'))resume(d,works,l);
  if(posts){
    if($('#posts'))$('#posts').innerHTML=posts.map(p=>`<li class="rv"><a href="articles/${p.slug}.html"><time>${p.date}</time><span>${esc(p.title)}</span></a></li>`).join('');
    if($('#cP'))$('#cP').textContent=String(posts.length).padStart(2,'0')+' / posts';
  }
  $('#lang').innerHTML=LANGS.map(x=>`<button class="${x===l?'on':''}" data-l="${x}">${x}</button>`).join('');
  $$('#lang button').forEach(b=>b.onclick=()=>load(b.dataset.l));
  firstRun=false;
  reveal();tilt();
}
if($('#year'))$('#year').textContent=new Date().getFullYear();

function count(sel,to){const e=$(sel);if(!e)return;const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1400);e.textContent=Math.round(to*(1-Math.pow(1-k,4)));if(k<1)requestAnimationFrame(f)})(t0)}

let io;
function reveal(){
  setTimeout(()=>$$('.rv:not(.in)').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight)e.classList.add('in')}),3000);
  io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.08});
  $$('.rv:not(.in)').forEach(e=>{
    const sib=[...e.parentNode.children].indexOf(e);
    e.style.transitionDelay=(sib%3)*90+'ms';io.observe(e)});
}

/* 3D-наклон карточек */
function tilt(){
  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||reduce)return;
  $$('.card .pic').forEach(p=>{
    if(p.dataset.t)return;p.dataset.t=1;
    p.addEventListener('mousemove',e=>{const r=p.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      p.style.setProperty('--ry',x*10+'deg');p.style.setProperty('--rx',-y*8+'deg')});
    p.addEventListener('mouseleave',()=>{p.style.setProperty('--ry','0deg');p.style.setProperty('--rx','0deg')});
  });
}

/* параллакс + прогресс прокрутки */
let tick=false;
function frame(){
  tick=false;
  const vh=innerHeight,sy=scrollY,max=document.documentElement.scrollHeight-vh;
  $('#prog').style.transform=`scaleX(${max>0?sy/max:0})`;
  if(!reduce){
    $$('.float').forEach(e=>e.style.setProperty('--py',sy*parseFloat(e.dataset.s||-.2)));
    $$('.card .pic img').forEach(img=>{
      const r=img.parentNode.getBoundingClientRect();
      if(r.bottom<-100||r.top>vh+100)return;
      img.style.setProperty('--py',((r.top+r.height/2-vh/2)/vh)*-46);
    });
    const c=$('.cta');if(c){const r=c.getBoundingClientRect();if(r.top<vh&&r.bottom>0)c.style.setProperty('--py',(r.top-vh/2)*-.25)}
  }
}
addEventListener('scroll',()=>{if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});
addEventListener('resize',frame);
if(document.body.classList.contains('home')&&!reduce)addEventListener('mousemove',e=>{
  document.body.style.setProperty('--tx',(e.clientX/innerWidth-.5)*2);
  document.body.style.setProperty('--ty',(e.clientY/innerHeight-.5)*2)});
const hero=$('#hero');
if(hero&&!reduce)hero.addEventListener('mousemove',e=>{const r=hero.getBoundingClientRect();hero.style.setProperty('--mx',e.clientX-r.left+'px');hero.style.setProperty('--my',e.clientY-r.top+'px')});
load(lang).then(frame);

function resume(d,works,l){
  const r=d.resume;
  $('#svc').innerHTML=r.services.map(x=>`<div><b>${x.t}</b><span>${x.d}</span></div>`).join('');
  $('#stack').innerHTML=r.stack.map(g=>`<div class="stg"><h4>${g.t}</h4>${g.i.map(i=>`<span>${i}</span>`).join('')}</div>`).join('');
  const by={};works.forEach(w=>(by[w.year]=by[w.year]||[]).push(w[l]));
  $('#tl').innerHTML=Object.keys(by).sort().reverse().map(y=>`<div><b>${y}</b><p><strong>${by[y].length} ${r.projects}:</strong> ${by[y].map(esc).join(', ')}</p></div>`).join('');
  const pb=$('#print');if(pb)pb.onclick=()=>print();
}

document.querySelectorAll('.post .body,.post h1').forEach(e=>{if(!e.dataset.ty){e.dataset.ty=1;typoDom(e)}});
