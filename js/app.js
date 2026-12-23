const LANGS=['ru','en'];
const $=s=>document.querySelector(s);
const get=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o);
const base=document.body.dataset.base||'';
const urlLang=new URLSearchParams(location.search).get('lang');
let lang=[urlLang,localStorage.getItem('lang'),(navigator.language||'ru').slice(0,2)].find(l=>LANGS.includes(l))||'ru';
const J=u=>fetch(base+u).then(r=>r.json());
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

async function load(l){
  const [d,works,posts]=await Promise.all([J(`i18n/${l}.json`),$('#works')?J('data/works.json'):0,$('#posts')?J('data/posts.json'):0]);
  document.documentElement.lang=l;
  localStorage.setItem('lang',l);
  if($('#works')){
    document.title=d.meta.title;
    document.querySelector('meta[name=description]').content=d.meta.description;
  }
  document.querySelectorAll('[data-i18n]').forEach(e=>e.innerHTML=get(d,e.dataset.i18n)||'');
  if(works){
    $('#works').innerHTML=works.map((w,i)=>{
      const t=esc(w[l]),a=w.url?`href="${esc(w.url)}" target="_blank" rel="noopener"`:'';
      return `<a class="card rv" ${a}><div class="pic"><span class="num">${String(i+1).padStart(2,'0')}</span>${w.url?'<span class="arrow">↗</span>':''}${w.img?`<img src="${w.img}" alt="${t}" loading="lazy">`:''}</div><h3>${t}</h3><p>${esc(w.tech)} · ${w.year}</p></a>`}).join('');
    const seen=new Set();
    $('#clientList').innerHTML=works.filter(w=>w.client&&!seen.has(w.client.split(' - ')[0])&&seen.add(w.client.split(' - ')[0]))
      .map(w=>{const n=esc(l==='ru'?w.client.split(' - ')[0]:w.en.split(' — ')[0]);return `<li class="rv">${w.url?`<a href="${esc(w.url)}" target="_blank" rel="noopener">${n}</a>`:n}</li>`}).join('');
  }
  if(posts) $('#posts').innerHTML=posts.map(p=>`<li class="rv"><a href="articles/${p.slug}.html"><time>${p.date}</time><span>${esc(p.title)}</span></a></li>`).join('');
  if(works){
    const tech=[...new Set(works.flatMap(w=>w.tech.split(', ')).filter(Boolean))];
    const row=tech.map(t=>`<span>${esc(t)}</span><i>✦</i>`).join('');
    $('#marq').innerHTML=row+row;
    $('#cW').textContent=works.length;
    count('#sWorks',works.length);count('#sYears',new Date().getFullYear()-2015);count('#sPosts',posts?posts.length:9);
  }
  if(posts) $('#cP').textContent=posts.length;
  reveal();
  $('#lang').innerHTML=LANGS.map(x=>`<button class="${x===l?'on':''}" data-l="${x}">${x}</button>`).join('');
  $('#lang').querySelectorAll('button').forEach(b=>b.onclick=()=>load(b.dataset.l));
}
$('#year').textContent=new Date().getFullYear();
load(lang);

function count(sel,to){const e=$(sel);if(!e)return;const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1200);e.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)}
let io;
function reveal(){io=io||new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.1});
  document.querySelectorAll('.rv:not(.in)').forEach((e,i)=>{e.style.transitionDelay=(i%3)*80+'ms';io.observe(e)})}
const cur=$('#cur');
if(cur){addEventListener('mousemove',e=>{cur.style.transform=`translate(${e.clientX-7}px,${e.clientY-7}px)`;cur.classList.toggle('big2',!!e.target.closest('a,button'))})}
