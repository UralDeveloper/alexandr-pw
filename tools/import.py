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

DESC_EN = {
 'cafe-in-cafe-glavobed-servis': 'DolingerWeb came to me with an urgent project: the previous developer had failed and disappeared, and the deadline was burning. After reviewing the existing work I decided it was better to start from scratch. In under a day the site was fully built and set up on WordPress. Both companies were happy.',
 'termopechat': 'Front-end build for Direct-Romanoff.',
 'sonium': 'An online store for Sonium selling mattresses and other kinds of goods.',
 'angary-rossii': 'A website for a hangar manufacturer. The client was happy with the result, as were the others.',
 'redlex': 'An online catalogue of medical equipment for RedLex.',
 'klinika-lazernoj-hirurgii': 'A website for a laser surgery clinic with a catalogue of services.',
 'uslugi-spectehniki': 'A special-equipment rental website in Chelyabinsk for Dividis.',
 'bitter-proizvodstvo-metallokonstrukcii': 'A landing page for Bitter, a metal structures manufacturer.',
 'bitter-uslugi-plazmennoj-rezki': 'A landing page for Bitter\'s plasma cutting services.',
 'antidivan': 'A one-page store for outdoor goods, «Antidivan».',
 'dezhurnyj-santehnik': 'A website for «On-call plumber», a company providing plumbing services.',
 'spb-tranzit': 'A website recruiting drivers for Yandex, Bolt and Gett taxis.',
 'dvoreckij': 'A website for butler services in Saint Petersburg.',
 'dvs-gazel': 'A landing page to boost sales for a company installing Japanese engines in domestic vehicles.',
 'reklamnoe-agentstvo-adept': 'A refreshed website for the Adept advertising agency, built from a ready design.',
 'mikroskopy-zeiss': 'A subsidiary of ZEISS needed an unusual landing page to sell its products.',
 'uchetoff': 'Front-end and integration of a new design for Uchetoff, a company serving small and medium businesses.',
 'dividis-led': 'A simple landing page selling LED luminaires for Dividis.',
 'jurbjuro-812': 'A site built from a ready design for LawBureau 812, a legal services company in Saint Petersburg.',
 'atmosfera': 'The task was to build a new, modern and unusual product catalogue. The design was provided and the project was delivered in two weeks.'}

def pick(im):
    sz = im.get('sizes', {})
    return sz.get('large') or im['url']

EXTRA = {}
if (R / 'data' / 'extra.json').exists():
    EXTRA = json.loads((R / 'data' / 'extra.json').read_text())

works = []
for p in json.loads(get(f'{API}/projects?per_page=100&_embed=wp:featuredmedia')):
    a = p.get('acf') or {}
    fm = (p.get('_embedded', {}).get('wp:featuredmedia') or [{}])[0]
    sizes = fm.get('media_details', {}).get('sizes', {})
    src = (sizes.get('medium_large') or sizes.get('large') or {}).get('source_url') or fm.get('source_url')
    g = a.get('pj_gallery_full')
    imgs = g if isinstance(g, list) and g else (a.get('pj_gallery') or [])
    gallery = []
    for im in imgs:
        u = pick(im); l = fetch_img(u, 'projects/' + p['slug'])
        if l:
            gallery.append({'src': l, 'w': im['sizes'].get('large-width', im['width']) if u != im['url'] else im['width'],
                            'h': im['sizes'].get('large-height', im['height']) if u != im['url'] else im['height']})
    # квадратные скриншоты из WP (коллажи с частями страниц) на сайт не берём
    gallery = [g for g in gallery if not 0.8 < g['w'] / g['h'] < 1.25]
    gallery += EXTRA.get(p['slug'], [])
    desc = html.unescape(re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', p['content']['rendered']))).strip()
    tech = ', '.join(s['device'] for s in (a.get('pj_services') or []))
    works.append({'slug': p['slug'], 'year': p['date'][:4], 'ru': html.unescape(p['title']['rendered']),
        'en': EN.get(p['slug'], html.unescape(p['title']['rendered'])), 'url': a.get('pj_link') or '',
        'client': a.get('pj_site_title') or '', 'be': a.get('pj_be') or '', 'desc': {'ru': desc, 'en': DESC_EN.get(p['slug'], desc)}, 'gallery': gallery, 'tech': tech, 'img': fetch_img(src, 'works')})
(R / 'data').mkdir(exist_ok=True)
(R / 'data' / 'works.json').write_text(json.dumps(works, ensure_ascii=False, indent=1))
(R / 'projects').mkdir(exist_ok=True)
def kind(g):
    r = g['w'] / g['h']
    if g.get('tall', g['h'] > g['w'] * 1.8):
        return 'phone' if g['w'] < 480 else 'win scroll'
    return 'sq' if 0.8 < r < 1.25 else 'win'

def item(g, alt, k, hidden):
    img = '<img src="../%s" width="%d" height="%d" alt="%s" loading="lazy">' % (g['src'], g['w'], g['h'], html.escape(alt))
    cls = ' more' if hidden else ''
    if k == 'phone':
        return '<figure class="it phone%s"><div class="vp">%s</div></figure>' % (cls, img)
    if k == 'sq':
        return '<figure class="it sq%s">%s</figure>' % (cls, img)
    return '<figure class="it %s%s"><div class="bar"><i></i><i></i><i></i></div><div class="vp">%s</div></figure>' % (k, cls, img)

ptpl = (R / 'tools' / 'project.tpl.html').read_text()
SHOW = 6
for w in works:
    items = list(w['gallery'])
    cover = next((g for g in items if 'macbook' in g['src']), None)
    if cover is None:
        cover = next((g for g in items if g['w'] / g['h'] > 1.2 and not g.get('tall')), None)
    if cover:
        items.remove(cover)
    body = ''.join(item(g, w['ru'], kind(g), i >= SHOW) for i, g in enumerate(items))
    cov = ('<div class="cover"><img src="../%s" width="%d" height="%d" alt="%s"></div>' % (cover['src'], cover['w'], cover['h'], html.escape(w['ru']))) if cover else ''
    more = ('<div class="morewrap"><button class="btn ghost" id="more" data-n="%d"></button></div>' % (len(items) - SHOW)) if len(items) > SHOW else ''
    (R / 'projects' / f"{w['slug']}.html").write_text(
        ptpl.replace('{{slug}}', w['slug']).replace('{{title}}', html.escape(w['ru'])).replace('{{desc}}', html.escape(w['desc']['ru'])).replace('{{cover}}', cov).replace('{{gallery}}', body).replace('{{more}}', more))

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
