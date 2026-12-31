# 검색용 설정 한 번에 넣기 (여러 번 돌려도 안전). 사용: python3 tools/seo-fix.py
import re,glob,json,subprocess,html
B='https://hankkihanbam.github.io'
TITLES={ # 검색 탭 제목(본문 제목 h1은 그대로)
'index.html':'한끼한밤 | 직접 먹고 자 본 기록, 포르투갈 식당·숙소의 꿈',
'posts/long-11-najera.html':'로그로뇨에서 나헤라까지 29.6km, 순례길 여덟째 날 포도밭길 | 한끼한밤',
'posts/16-holy-door.html':'산티아고 대성당 거룩한 문, 2026년 12월 31일 열려요 (2027 성년) | 한끼한밤',
'posts/card-12-look-back.html':'산티아고 순례길 32일 사진, 생장에서 대성당까지 다시 보는 장면 | 한끼한밤',
'posts/long-10-logrono.html':'로스 아르코스에서 로그로뇨까지 27.7km, 순례길 일곱째 날 라우렐 거리 핀초스 | 한끼한밤',
'posts/card-11-holy-year.html':'2027 산티아고 순례길 성년, 거룩한 문과 출발 전 체크리스트 4가지 | 한끼한밤',
'posts/jeju-01-olle.html':'1월 제주 한라산 통제되면? 제주올레 16·17코스 하루 걷기 | 한끼한밤',
'posts/japan-01-extra-day.html':'일본 여행 마지막 날 비행기를 놓쳤다, 나리타에서 생긴 하루 | 한끼한밤',
'posts/long-09-los-arcos.html':'에스테야에서 로스 아르코스까지 21km, 순례길 여섯째 날 이라체 와인 샘 | 한끼한밤',
'posts/card-10-paris.html':'파리 하루 코스 사진 일기, 몽마르트르에서 에펠탑까지 걸어서 15km | 한끼한밤',
'posts/long-08-estella.html':'푸엔테 라 레이나에서 에스테야까지 22km, 순례길 다섯째 날 오징어 튀김과 끌라라 | 한끼한밤',
'posts/card-09-portuguese.html':'포르투갈 여행 포르투갈어 8마디와 발음, 포르투갈길 인사부터 계산까지 | 한끼한밤',
'posts/long-07-puente-la-reina.html':'팜플로나에서 푸엔테 라 레이나까지 23km, 순례길 넷째 날 용서의 언덕 | 한끼한밤',
'posts/long-06-pamplona.html':'수비리에서 팜플로나까지 20km, 순례길 셋째 날 사흘 만의 햇살 | 한끼한밤',
'posts/long-05-zubiri.html':'순례길 둘째 날 론세스바예스에서 수비리까지 21km, 슬리퍼로 걸은 하루 | 한끼한밤',
'posts/card-06-dawn-dusk.html':'산티아고 순례길 하루 일과, 새벽 출발부터 저녁 소등까지 | 한끼한밤',
'posts/01-tteokbokki.html':'떡볶이 유래, 원래 빨간 음식이 아니었다 | 한끼한밤',
'posts/02-castella.html':'카스텔라 유래, 400년 전 바다를 건너온 빵 | 한끼한밤',
'posts/03-eggtart.html':'에그타르트 유래, 1837년부터 지킨 레시피 | 한끼한밤',
'posts/04-scallop.html':'순례자 가리비 의미, 천 년 동안 단 이유 | 한끼한밤',
'posts/05-bread.html':'빵 어원, 한 글자의 뿌리는 포르투갈 | 한끼한밤',
'posts/06-arrow.html':'순례길 노란 화살표, 시작은 신부님 한 분 | 한끼한밤',
'posts/07-tempura.html':'덴푸라 어원, 이름은 포르투갈에서 왔다? | 한끼한밤',
'posts/08-fisterra.html':'피스테라 0km, 순례길의 진짜 끝은 산티아고가 아니다 | 한끼한밤',
'posts/camino-01-meals.html':'산티아고 순례길 32일, 오늘 저녁은 뭘 먹지? | 한끼한밤',
'posts/camino-02-albergue.html':'순례길 알베르게, 오늘은 어디서 자지? | 한끼한밤',
'posts/camino-03-pyrenees.html':'순례길 첫날, 피레네를 하루 만에 넘은 날 | 한끼한밤',
'posts/camino-04-meseta.html':'순례길 메세타, 밀밭에 20분 누워 있던 날 | 한끼한밤',
'posts/camino-05-santiago.html':'순례길 32일째, 산티아고 도착과 순례자 증명서 | 한끼한밤',
'posts/card-00-intro.html':'한끼한밤 소개, 산티아고 순례길 800km 32일 | 한끼한밤',
'posts/card-01-packing.html':'포르투갈길 준비물 체크리스트, 800km 걷고 정리 | 한끼한밤',
'posts/long-01-ramen.html':'산티아고 순례길 음식 32일, 제일 그리웠던 건 산꼭대기 라면 | 한끼한밤',
'posts/camino-tips.html':'산티아고 순례길 준비물·비용, 32일 걷고 정리 | 한끼한밤',
'posts/long-02-paris.html':'파리 공항 택시 정찰제 56유로인데 200유로 낸 날, 순례길 여행기 | 한끼한밤',
'posts/card-03-albergue.html':'순례길 알베르게 처음 가면 놀라는 것, 공립·사립·소등 시간 | 한끼한밤',
'posts/card-04-9meals.html':'산티아고 순례길 음식, 32일 동안 먹은 9끼 실제 사진 | 한끼한밤',
'posts/card-05-credencial.html':'산티아고 순례길 크레덴시알 받는 곳·도장 규칙, 순례자 여권 쓰는 법 | 한끼한밤',
'posts/long-03-saint-jean.html':'파리에서 생장 가는 법, 기차 두 번이면 순례길 출발선 | 한끼한밤',
'posts/09-konpeito.html':'별사탕 유래, 건빵 속 별사탕의 뿌리는 포르투갈 | 한끼한밤',
'posts/10-orange.html':'오렌지 어원, 그리스어 포르토칼리에 숨은 나라 포르투갈 | 한끼한밤',
'posts/11-tea.html':'영국 홍차 유행과 포르투갈 공주 카타리나, 1662년 결혼과 차 | 한끼한밤',
'posts/12-couvert.html':'포르투갈 쿠베르(couvert), 식당 빵·올리브 안 먹으면 돈 안 내도 될까 | 한끼한밤',
'posts/15-porto-240km.html':'포르투갈길 거리와 기간, 포르투에서 산티아고까지 240km | 한끼한밤',
'posts/14-bacalhau.html':'포르투갈 크리스마스이브 음식 바칼랴우, 콘소아다에 대구를 먹는 이유 | 한끼한밤',
'posts/13-paris-taxi.html':'파리 공항 택시 요금, 샤를 드골 정액 56·65유로인데 200유로 낸 이유 | 한끼한밤',
'posts/card-07-meal-times.html':'스페인 식당 시간, 점심 2시·저녁 9시 시에스타와 메뉴 델 디아 | 한끼한밤',
'posts/card-08-meseta.html':'산티아고 순례길 메세타, 부르고스 지나 끝없는 밀밭의 하루 | 한끼한밤',
}
def git(fmt,f,first=False):
    out=subprocess.run(['git','log',f'--format={fmt}','--',f],capture_output=True,text=True).stdout.split()
    if not out:  # 아직 커밋 안 한 새 글: 지금 시각
        import datetime; return datetime.datetime.now().astimezone().replace(microsecond=0).isoformat()
    return out[-1] if first else out[0]
pub={'@type':'Organization','name':'한끼한밤','url':B+'/','logo':{'@type':'ImageObject','url':B+'/images/profile.jpg'},
     'sameAs':['https://www.youtube.com/channel/UC54aWAuI4aS1uYWHjAnIY-w','https://www.instagram.com/hankki_hanbam/']}
for p in ['index.html']+sorted(glob.glob('posts/*.html')):
    s=open(p).read()
    url=B+'/' if p=='index.html' else f'{B}/{p}'
    base=B+'/' if p=='index.html' else B+'/posts/'
    def absu(m):
        v=m.group(2)
        if v.startswith('http'): return m.group(0)
        v=re.sub(r'^\.\./','',v); return m.group(1)+B+'/'+v.lstrip('/')+'"'
    s=re.sub(r'(property="og:image" content=")([^"]+)"',absu,s)
    if p in TITLES: s=re.sub(r'<title>.*?</title>','<title>'+html.escape(TITLES[p],quote=False)+'</title>',s,count=1,flags=re.S)
    # 한 번만 넣는 태그 묶음 (다시 돌리면 교체)
    s=re.sub(r'\n  <!-- seo:start -->.*?<!-- seo:end -->','',s,flags=re.S)
    img=re.search(r'property="og:image" content="([^"]+)"',s).group(1)
    desc=re.search(r'name="description" content="([^"]*)"',s).group(1)
    h1=re.sub(r'<[^>]+>','',re.sub(r'<br\s*\/?>',' ',re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S).group(1))).strip()
    h1=re.sub(r'\s+',' ',html.unescape(h1))
    if p=='index.html':
        ld={'@context':'https://schema.org','@graph':[{'@type':'WebSite','name':'한끼한밤','alternateName':'한끼한밤','url':B+'/','inLanguage':'ko'},dict(pub,**{'@id':B+'/#org'})]}
    else:
        ld={'@context':'https://schema.org','@type':'BlogPosting','headline':h1[:110],'description':html.unescape(desc),
            'image':[img],'datePublished':git('%cI',p,True),'dateModified':git('%cI',p),
            'author':{'@type':'Organization','name':'한끼한밤','url':B+'/'},'publisher':pub,
            'mainEntityOfPage':url,'inLanguage':'ko'}
    block=('\n  <!-- seo:start -->\n  <link rel="canonical" href="%s">\n  <meta property="og:url" content="%s">\n'
           '  <meta property="og:site_name" content="한끼한밤">\n  <meta property="og:locale" content="ko_KR">\n'
           '  <meta name="twitter:card" content="summary_large_image">\n'
           '  <link rel="alternate" type="application/rss+xml" title="한끼한밤" href="%s/feed.xml">\n'
           '  <script type="application/ld+json">%s</script>\n  <!-- seo:end -->')%(url,url,B,json.dumps(ld,ensure_ascii=False))
    s=s.replace('</head>',block+'\n</head>',1)
    open(p,'w').write(s)
print('ok')
