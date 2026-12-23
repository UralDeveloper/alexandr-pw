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
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=get(d,e.dataset.i18n)||'');
  if(works){
    $('#works').innerHTML=works.map(w=>{
      const t=esc(w[l]),a=w.url?`href="${esc(w.url)}" target="_blank" rel="noopener"`:'';
      return `<a class="card" ${a}><div class="pic">${w.img?`<img src="${w.img}" alt="${t}" loading="lazy">`:''}</div><h3>${t}</h3><p>${esc(w.tech)} · ${w.year}</p></a>`}).join('');
    const seen=new Set();
    $('#clientList').innerHTML=works.filter(w=>w.client&&!seen.has(w.client.split(' - ')[0])&&seen.add(w.client.split(' - ')[0]))
      .map(w=>{const n=esc(l==='ru'?w.client.split(' - ')[0]:w.en.split(' — ')[0]);return `<li>${w.url?`<a href="${esc(w.url)}" target="_blank" rel="noopener">${n}</a>`:n}</li>`}).join('');
  }
  if(posts) $('#posts').innerHTML=posts.map(p=>`<li><a href="articles/${p.slug}.html"><time>${p.date}</time><span>${esc(p.title)}</span></a></li>`).join('');
  $('#lang').innerHTML=LANGS.map(x=>`<button class="${x===l?'on':''}" data-l="${x}">${x}</button>`).join('');
  $('#lang').querySelectorAll('button').forEach(b=>b.onclick=()=>load(b.dataset.l));
}
$('#year').textContent=new Date().getFullYear();
load(lang);
