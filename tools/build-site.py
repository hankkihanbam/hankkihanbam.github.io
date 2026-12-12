# 블로그 홈·글 사이 연결을 tools/posts.json 하나로 다시 만들기
# 사용: python3 tools/build-site.py   (그다음 python3 tools/seo-fix.py && zsh tools/make-sitemap.sh)
# 하는 일
#  1) index.html 본문을 posts.json 순서(새 글 먼저)대로 새로 씀 — 주제(cats)별 목록, 글이 없는 주제는 숨김
#  2) 각 글: 맨 위 작은 표시 = "주제 · 형식"(주제를 누르면 홈 그 주제로), 위 메뉴, 글 끝 '이어서 읽기' 상자(같은 주제 먼저, 최대 3편)
import json, os, re, html, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
YT = 'https://www.youtube.com/channel/UC54aWAuI4aS1uYWHjAnIY-w'
IG = 'https://www.instagram.com/hankki_hanbam/'
D = json.load(open('tools/posts.json'))
CATS = {c['id']: c for c in D['cats']}
KINDS = D['kinds']
POSTS = [p for p in D['posts'] if os.path.exists(f"posts/{p['file']}.html")]
e = lambda x: html.escape(x, quote=True)

def kind(p):
    k = KINDS[p['kind']]
    if p['kind'] == 'long' and p.get('len'): k = f"{p['len']} 영상"
    if p['kind'] == 'card' and p.get('len'): k = f"정보 카드 {p['len']}"
    return k

def day(p):
    d = datetime.date.fromisoformat(p['date']); return f'{d.month}월 {d.day}일'

def row(p, pre=''):
    return (f'''          <a class="r" href="{pre}posts/{p['file']}.html">
            <img class="r-img" src="{pre}assets/img/{p['thumb']}" width="900" height="1125" loading="lazy" alt="">
            <span class="r-txt"><b>{e(p['title'])}</b><small>{e(p['sub'])}</small><span class="r-meta"><span class="k k-{p['kind']}">{kind(p)}</span>{day(p)}</span></span>
          </a>''')

# ── 1) 홈 ── (2026-12-13 큰 사진·큰 글씨 디자인, 스타일은 main.css, 움직임은 assets/home.js. 옛 판: ../백업_홈_1213)
DESC = '포르투갈에서 식당과 숙소를 여는 꿈을 위해 직접 먹어 보고 자 본 기록. 산티아고 순례길 800km의 음식과 잠자리 이야기를 영상과 글로 남깁니다.'
TILE = {'food': 'h-paella-s.jpg', 'camino-trip': 'cam4-sunset.jpg', 'camino-info': 'cam3-coffee.jpg',
        'travel': 'cam-leon.jpg', 'trips': 'fuji-climb-08.jpg', 'outdoor': 'cam4-path.jpg'}
TILE_NAME = {'camino-trip': '2025 순례길 여행기', 'camino-info': '순례길 준비 정보'}
TILE_SUB = {'food': '바다를 건너온 음식 이야기', 'camino-trip': '생장에서 산티아고까지 32일, 하루씩',
            'camino-info': '800km 걷고 알게 된 것', 'travel': '떠나기 전에 알면 좋은 것'}
idx = open('index.html').read()
head = idx[:idx.index('<body')]
cnt = {c: sum(1 for p in POSTS if p['cat'] == c) for c in CATS}
shown = [c for c in D['cats'] if cnt[c['id']] and c['id'] != 'about']
_seen = {}
for c in shown: _seen.setdefault(c.get('short', c['name']), c['id'])
navs = '\n'.join(f'      <a href="#{i}">{e(k)}</a>' for k, i in _seen.items())

def card(p):
    c = CATS.get(p['cat'], {'short': '소개'})
    lab = e(c.get('short', c.get('name', '')))
    return (f'      <a class="card k-{p["kind"]}" href="posts/{p["file"]}.html">\n'
            f'        <div class="img"><img src="assets/img/{p["thumb"]}" width="900" height="1125" loading="lazy" alt=""></div>\n'
            f'        <div class="meta"><span class="chip c-{p["cat"]}">{lab}</span>{kind(p)} · {day(p)}</div>\n'
            f'        <h3>{e(p["title"])}</h3><p>{e(p["sub"])}</p>\n'
            f'      </a>')

recent = '\n'.join(card(p) for p in [q for q in POSTS if q['cat'] != 'about'][:6])
tiles = [(c['id'], c.get('img') or TILE.get(c['id'], 'cam4-path.jpg'), TILE_NAME.get(c['id'], c['name']),
          c.get('tile') or TILE_SUB.get(c['id'], f"{cnt[c['id']]}편")) for c in shown]
tiles.append(('about', 'h-two-s.jpg', '처음 오셨나요?', '누가, 무엇을, 왜'))
odd = (len(tiles) - 1) % 2 == 1
tile_html = '\n'.join(
    f'      <a class="tile{" wide last-odd" if odd and i == len(tiles) - 1 else ""}" href="#{t[0]}">'
    f'<img src="assets/img/{t[1]}" loading="lazy" alt=""><div><b>{e(t[2])}</b><span>{e(t[3])}</span></div></a>'
    for i, t in enumerate(tiles))
topics = []
for c in shown:
    rows = '\n'.join(card(p) for p in POSTS if p['cat'] == c['id'])
    topics.append(
        f'    <section class="topic" id="{c["id"]}" aria-labelledby="{c["id"]}-h">\n'
        f'      <div class="head"><div><h2 id="{c["id"]}-h">{e(c["name"])}</h2><p>{e(c["desc"])}</p></div><span class="more">{cnt[c["id"]]}편</span></div>\n'
        f'      <div class="grid">\n{rows}\n      </div>\n'
        f'    </section>')
about = next((p for p in POSTS if p['cat'] == 'about'), None)
about_link = f'<a class="btn ghost" href="posts/{about["file"]}.html">채널 소개 카드</a>' if about else ''

BODY = open(os.path.join(ROOT, 'tools', 'home-template.html')).read()
body = (BODY.replace('{{NAVS}}', navs).replace('{{RECENT}}', recent).replace('{{TILES}}', tile_html)
            .replace('{{TOPICS}}', '\n'.join(topics)).replace('{{ABOUT_LINK}}', about_link)
            .replace('{{YT}}', YT).replace('{{IG}}', IG))
head = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + DESC, head, 1)
head = re.sub(r'(<meta name="theme-color" content=")[^"]*', lambda m: m.group(1) + '#14110E', head, 1)
# 홈은 main.css 하나만 (글 페이지용 style/paper/home.css·pretendard 빼기)
head = re.sub(r'\n\s*<link rel="stylesheet" href="(?:style|paper|home|main)\.css[^"]*">', '', head)
head = re.sub(r'\n\s*<link rel="preconnect" href="https://cdn\.jsdelivr\.net"[^>]*>', '', head)
head = re.sub(r'\n\s*<link rel="stylesheet" href="https://cdn\.jsdelivr\.net/gh/orioncactus/pretendard[^"]*">', '', head)
head = re.sub(r'<link href="https://fonts\.googleapis\.com/css2\?[^"]*" rel="stylesheet">',
              lambda m: '<link href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&display=swap" rel="stylesheet">\n  <link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>\n  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css">\n  <link rel="stylesheet" href="main.css?v=5">', head, 1)
open('index.html', 'w').write(head + body)

# ── 2) 글마다 ──
for p in POSTS:
    f = f"posts/{p['file']}.html"; s = open(f).read()
    c = CATS.get(p['cat'])
    label = (f'<a href="../#{c["id"]}">{e(c["name"])}</a>' if c else '<a href="../#about">채널 소개</a>') + f' · {kind(p)}'
    s = re.sub(r'(<section class="article-hero">.*?<div class="tag">).*?(</div>)', lambda m: m.group(1) + label + m.group(2), s, 1, re.S)
    s = re.sub(r'<nav class="nav" aria-label="주 메뉴">.*?</nav>', lambda m: '<nav class="nav" aria-label="주 메뉴">\n        <a href="../#topics">모든 글</a>\n        <a href="' + YT + '" target="_blank" rel="noopener">유튜브</a>\n      </nav>', s, 1, re.S)
    same = [q for q in POSTS if q is not p and q['cat'] == p['cat']]
    other = [q for q in POSTS if q is not p and q['cat'] != p['cat'] and q['cat'] not in ('about', 'porto-startup')]
    pick = (same + other)[:3]
    title = '이어서 읽기'
    li = '\n'.join(f'''          <li><a href="{q['file']}.html">{e(q['title'])}</a> <span class="li-k">{kind(q)}</span></li>''' for q in pick)
    box = f'''<div class="box related">
        <h3>{title}</h3>
        <ul>
{li}
        </ul>
        <p class="all"><a href="../#topics">모든 글 보기 →</a></p>
      </div>'''
    s, n = re.subn(r'<div class="box(?: related)?">\s*<h3>(?:한끼한밤 이야기|함께 읽기|정보 카드|같은 주제의 다른 글|다른 이야기|이어서 읽기)</h3>.*?</div>', lambda m: box, s, 1, re.S)
    if not n:
        s = s.replace('      <p class="ending">', box + '\n\n      <p class="ending">', 1)
    open(f, 'w').write(s)
print('홈:', len(POSTS), '편 /', ', '.join(f"{c['name']} {cnt[c['id']]}" for c in shown))
