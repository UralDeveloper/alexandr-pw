const LANGS=['ru','en','kk'];
const $=s=>document.querySelector(s);
const get=(o,p)=>p.split('.').reduce((a,k)=>a&&a[k],o);
const saved=localStorage.getItem('lang');
const urlLang=new URLSearchParams(location.search).get('lang');
let lang=[urlLang,saved,(navigator.language||'ru').slice(0,2)].find(l=>LANGS.includes(l))||'ru';

async function load(l){
  const d=await (await fetch(`i18n/${l}.json`)).json();
  document.documentElement.lang=l;
  localStorage.setItem('lang',l);
  document.title=d.meta.title;
  document.querySelector('meta[name=description]').content=d.meta.description;
  document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=get(d,e.dataset.i18n)||'');
  $('#works').innerHTML=d.works.map(w=>`<a class="card" href="${w.url||'#'}"><div class="pic"></div><h3>${w.title}</h3><p>${w.meta}</p></a>`).join('');
  $('#posts').innerHTML=d.posts.map(p=>`<li><a href="${p.url||'#'}"><time>${p.date}</time><span>${p.title}</span></a></li>`).join('');
  $('#clientList').innerHTML=d.clients.map(c=>`<li>${c}</li>`).join('');
  $('#lang').innerHTML=LANGS.map(x=>`<button class="${x===l?'on':''}" data-l="${x}">${x}</button>`).join('');
  $('#lang').querySelectorAll('button').forEach(b=>b.onclick=()=>load(b.dataset.l));
}
$('#year').textContent=new Date().getFullYear();
load(lang);
