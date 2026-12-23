#!/usr/bin/env python3
"""Импорт проектов и статей из WordPress alexandr.pw в статику."""
import json, re, os, html, urllib.request, hashlib
from pathlib import Path
R = Path(__file__).resolve().parent.parent
API = 'https://alexandr.pw/wp-json/wp/v2'
UA = {'User-Agent': 'Mozilla/5.0'}

def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=40).read()

def fetch_img(url, sub):
    if not url: return ''
    name = os.path.basename(url.split('?')[0])
    d = R / 'img' / sub; d.mkdir(parents=True, exist_ok=True)
    f = d / name
    if not f.exists():
        try: f.write_bytes(get(url))
        except Exception as e: print('skip', url, e); return ''
    return f'img/{sub}/{name}'

EN = {
 'cafe-in-cafe-glavobed-servis': 'Cafe in Cafe / GlavObed Service', 'termopechat': 'Thermal printing',
 'sonium': 'Sonium', 'angary-rossii': 'Hangars of Russia', 'redlex': 'RedLex',
 'klinika-lazernoj-hirurgii': 'Laser Surgery Clinic', 'uslugi-spectehniki': 'Special equipment services',
 'bitter-proizvodstvo-metallokonstrukcii': 'Bitter — metal structures', 'bitter-uslugi-plazmennoj-rezki': 'Bitter — plasma cutting',
 'antidivan': 'Antidivan', 'dezhurnyj-santehnik': 'On-call plumber', 'spb-tranzit': 'SPB Transit',
 'dvoreckij': 'Butler', 'dvs-gazel': 'Gazelle engines', 'reklamnoe-agentstvo-adept': 'Adept advertising agency',
 'mikroskopy-zeiss': 'ZEISS microscopes', 'uchetoff': 'Uchetoff', 'dividis-led': 'Dividis LED',
 'jurbjuro-812': 'LawBureau 812', 'atmosfera': 'Atmosphera'}

works = []
for p in json.loads(get(f'{API}/projects?per_page=100&_embed=wp:featuredmedia')):
    a = p.get('acf') or {}
    fm = (p.get('_embedded', {}).get('wp:featuredmedia') or [{}])[0]
    sizes = fm.get('media_details', {}).get('sizes', {})
    src = (sizes.get('medium_large') or sizes.get('large') or {}).get('source_url') or fm.get('source_url')
    tech = ', '.join(s['device'] for s in (a.get('pj_services') or []))
    works.append({'slug': p['slug'], 'year': p['date'][:4], 'ru': html.unescape(p['title']['rendered']),
        'en': EN.get(p['slug'], html.unescape(p['title']['rendered'])), 'url': a.get('pj_link') or '',
        'client': a.get('pj_site_title') or '', 'tech': tech, 'img': fetch_img(src, 'works')})
(R / 'data').mkdir(exist_ok=True)
(R / 'data' / 'works.json').write_text(json.dumps(works, ensure_ascii=False, indent=1))

posts = []
(R / 'articles').mkdir(exist_ok=True)
tpl = (R / 'tools' / 'article.tpl.html').read_text()
for p in json.loads(get(f'{API}/posts?per_page=100')):
    c = p['content']['rendered']
    c = re.sub(r'<script.*?</script>', '', c, flags=re.S)
    def rep(m):
        u = m.group(2)
        if 'alexandr.pw/wp-content/uploads' in u:
            l = fetch_img(u, 'uploads')
            return m.group(1) + ('../' + l if l else u)
        return m.group(0)
    c = re.sub(r'((?:src)=")(https?://[^"]+)', rep, c)
    c = re.sub(r'\s(srcset|sizes)="[^"]*"', '', c)
    title = html.unescape(p['title']['rendered'])
    (R / 'articles' / f"{p['slug']}.html").write_text(
        tpl.replace('{{title}}', html.escape(title)).replace('{{date}}', p['date'][:10]).replace('{{content}}', c))
    posts.append({'slug': p['slug'], 'date': p['date'][:10], 'title': title})
(R / 'data' / 'posts.json').write_text(json.dumps(posts, ensure_ascii=False, indent=1))
print(len(works), 'works', len(posts), 'posts')
