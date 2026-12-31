// 한끼한밤 목차 (2026-12-07)
// ── 순례길 새 편을 올리면 아래 TOC.camino 에 한 줄만 추가하세요. 홈 '32일 기록', 왼쪽/모바일 목차, 글 끝 이전·다음이 모두 여기서 만들어집니다.
//    href: 사이트 안 글은 'posts/파일.html' (앞에 / 없이), 유튜브만 있는 편은 전체 주소 + ext:true
//    예약·비공개 편은 넣지 않습니다(실제로 공개된 것만). 마지막 편 다음엔 '다음 편 준비 중' 한 줄만 보입니다.
var TOC = {
  days: 32,
  camino: [
    { step: '출발 전', title: '파리 첫날, 한숨도 안 자고 15km', href: 'posts/long-02-paris.html' },
    { step: '출발 전', title: '파리에서 생장까지, 기차 두 번', href: 'posts/long-03-saint-jean.html' },
    { step: 'Day 1', day: 1, title: '피레네 25km, 순례길 첫날', href: 'posts/long-04-pyrenees.html' },
    { step: 'Day 2', day: 2, title: '젖은 신발 대신 슬리퍼로 21km', href: 'posts/long-05-zubiri.html' },
    { step: 'Day 3', day: 3, title: '사흘 만의 햇살, 팜플로나 광장의 밤', href: 'posts/long-06-pamplona.html' },
    { step: 'Day 4', day: 4, title: '노래 틀고 걷다 울컥한 23km', href: 'posts/long-07-puente-la-reina.html' },
    { step: 'Day 5', day: 5, title: '처음으로 “오! 맛있다” 나온 점심', href: 'posts/long-08-estella.html' },
    { step: 'Day 6', day: 6, title: '공짜 와인 샘을 그냥 지나친 날', href: 'posts/long-09-los-arcos.html' },
    { step: 'Day 7', day: 7, title: '700km 걸어온 미국인과 경쟁하듯', href: 'posts/long-10-logrono.html' },
    { step: 'Day 8', day: 8, title: '도착하자마자 “이제 말이 없어”', href: 'posts/long-11-najera.html' }
  ],
  // 왼쪽·모바일 목차 '여행기' 아래 여행 묶음. 이름은 '연도 두자리월 여행명'. 새 여행(예: 제주)은 글이 공개된 뒤에만 한 묶음 추가.
  trips: [
    { id: 'camino', label: '2025 08월 산티아고 순례길 32일', items: 'camino', all: '#camino-32' },
    { id: 'fuji', label: '2026 08월 후지산', items: [
      { step: '1편', title: '후지산 요시다길', href: 'posts/fuji-01-climb.html' },
      { step: '2편', title: '가와구치코 로손', href: 'posts/fuji-02-lawson.html' }
    ] },
    { id: 'jeju', label: '2026 01월 제주', items: [
      { step: '1편', title: '한라산 대신, 올레 16·17코스', href: 'posts/jeju-01-olle.html' }
    ] }
  ],
  more: [
    { title: '순례길 준비', sub: '준비물·숙소·식당 메뉴', href: '#camino-info' },
    { title: '음식 이야기', sub: '바다를 건너온 음식', href: '#food' },
    { title: '포르투 창업노트', sub: '식당과 숙소를 열기까지', href: '#porto-startup' }
  ]
};

(function () {
  var me = document.currentScript;
  var ROOT = new URL('../', me ? me.src : location.href);           // 사이트 맨 위 주소
  var url = function (h) { return h.charAt(0) === '#' ? new URL(h, ROOT).href.replace(/index\.html#/, '#') : (/^https?:/.test(h) ? h : new URL(h, ROOT).href); };
  var norm = function (u) { return new URL(u, location.href).pathname.replace(/index\.html$/, ''); };
  var here = norm(location.href);
  var isHome = here === ROOT.pathname;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var cur = -1; TOC.camino.forEach(function (c, i) { if (!c.ext && norm(url(c.href)) === here) cur = i; });
  var ext = ' target="_blank" rel="noopener"';
  var extMark = '<span class="hk-ext">영상<span class="hk-sr"> (유튜브, 새 창)</span></span>';
  var pending = true; // 순례길 32일 중 아직 안 올린 날이 남아 있으면 true. 마지막 편까지 올리면 false 로

  var isCur = function (c) { return !c.ext && norm(url(c.href)) === here; };
  TOC.trips.forEach(function (t) { if (t.items === 'camino') t.items = TOC.camino; });
  function link(c, cls) {
    var on = isCur(c);
    var a = '<a class="' + cls + '" href="' + esc(url(c.href)) + '"' + (c.ext ? ext : '') + (on ? ' aria-current="page"' : '') + '>' + (on ? '<span class="hk-sr">현재 글: </span>' : '');
    return a + '<span class="hk-step">' + esc(c.step) + '</span><span class="hk-tt">' + esc(c.title) + '</span>' + (c.ext ? extMark : '') + '</a>';
  }

  // ── 1) 목차 (PC 왼쪽 고정 / 모바일 버튼으로 열기)
  var tripHere = TOC.trips.map(function (t) { return t.items.some(isCur); });
  var openTrips = tripHere.indexOf(true) >= 0;
  var tripsHtml = TOC.trips.map(function (t, i) {
    var id = 'hk-toc-' + t.id, o = tripHere[i];
    return '<li class="hk-grp hk-sub' + (o ? ' is-here' : '') + '"><button type="button" class="hk-grp-btn" aria-expanded="' + o + '" aria-controls="' + id + '">' + esc(t.label) + '</button>' +
      '<ol class="hk-days" id="' + id + '"' + (o ? '' : ' hidden') + '>' +
      t.items.map(function (c) { return '<li>' + link(c, 'hk-day') + '</li>'; }).join('') +
      (t.items === TOC.camino && pending ? '<li class="hk-soon">다음 편 준비 중</li>' : '') +
      (t.all ? '<li><a class="hk-all" href="' + esc(url(t.all)) + '">공개된 기록 한눈에 보기</a></li>' : '') +
      '</ol></li>';
  }).join('');
  var nav = document.createElement('nav');
  nav.className = 'hk-toc'; nav.id = 'hk-toc'; nav.setAttribute('aria-label', '목차');
  nav.innerHTML =
    '<div class="hk-toc-head"><p class="hk-toc-h">목차</p><button type="button" class="hk-close">닫기<span class="hk-x" aria-hidden="true"></span></button></div>' +
    '<ul class="hk-toc-list">' +
    '<li><a class="hk-toc-top" href="' + esc(ROOT.href) + '"' + (isHome ? ' aria-current="page"' : '') + '>' + (isHome ? '<span class="hk-sr">현재 페이지: </span>' : '') + '처음으로</a></li>' +
    '<li class="hk-grp hk-trips' + (openTrips ? ' is-here' : '') + '"><button type="button" class="hk-grp-btn" aria-expanded="' + openTrips + '" aria-controls="hk-toc-trips">여행기</button>' +
    '<ul class="hk-sublist" id="hk-toc-trips"' + (openTrips ? '' : ' hidden') + '>' + tripsHtml + '</ul></li>' +
    TOC.more.map(function (m) {
      return '<li>' + (m.href ? '<a class="hk-toc-link" href="' + esc(url(m.href)) + '">' + esc(m.title) + '</a>'
        : '<span class="hk-toc-link is-soon">' + esc(m.title) + '<small>준비 중</small></span>') + '</li>';
    }).join('') +
    '</ul>';
  document.body.appendChild(nav);
  document.body.classList.add('hk-has-toc');

  nav.querySelectorAll('.hk-grp-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var o = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', o); document.getElementById(b.getAttribute('aria-controls')).hidden = !o;
    });
  });

  // 모바일: 머리줄에 '목차' 버튼
  var mq = window.matchMedia('(max-width:1199px)');
  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'hk-toc-btn';
  btn.setAttribute('aria-controls', 'hk-toc'); btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = '<span class="hk-burger" aria-hidden="true"><i></i><i></i><i></i></span>목차';
  var head = document.querySelector('.top .wrap'), brand = head && head.querySelector('.brand');
  if (brand) brand.insertAdjacentElement('afterend', btn); else document.body.insertBefore(btn, document.body.firstChild);
  var shade = document.createElement('div'); shade.className = 'hk-shade'; shade.hidden = true;
  document.body.appendChild(shade);

  function setOpen(o, back) {
    btn.setAttribute('aria-expanded', o);
    nav.classList.toggle('is-open', o); shade.hidden = !o;
    document.documentElement.classList.toggle('hk-lock', o);
    if (o) { var f = nav.querySelector('[aria-current="page"]') || nav.querySelector('a,button'); f && f.focus(); }
    else if (back) btn.focus();
  }
  function layout() { setOpen(false); if (mq.matches) nav.setAttribute('aria-hidden', 'true'); else nav.removeAttribute('aria-hidden'); nav.inert = mq.matches; }
  btn.addEventListener('click', function () {
    var o = btn.getAttribute('aria-expanded') !== 'true';
    nav.inert = !o; if (o) nav.removeAttribute('aria-hidden'); else nav.setAttribute('aria-hidden', 'true');
    setOpen(o, !o);
  });
  shade.addEventListener('click', function () { btn.click(); });
  nav.querySelector('.hk-close').addEventListener('click', function () { if (nav.classList.contains('is-open')) btn.click(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('is-open')) btn.click(); });
  nav.addEventListener('click', function (e) { if (mq.matches && e.target.closest('a')) setTimeout(function () { setOpen(false); nav.inert = true; nav.setAttribute('aria-hidden', 'true'); }, 0); });
  nav.addEventListener('focusout', function (e) {
    if (mq.matches && nav.classList.contains('is-open') && e.relatedTarget && !nav.contains(e.relatedTarget) && e.relatedTarget !== btn) btn.click();
  });
  (mq.addEventListener ? mq.addEventListener('change', layout) : mq.addListener(layout));
  // 홈에서 #순례길 준비·#음식·#포르투 같은 칸으로 가면 목차의 현재 표시도 그 칸으로
  if (isHome) {
    var topA = nav.querySelector('.hk-toc-top');
    var spot = function () {
      var hit = null;
      nav.querySelectorAll('.hk-toc-link[href]').forEach(function (a) {
        var on = location.hash && a.hash === location.hash; if (on) hit = a;
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      if (hit) topA.removeAttribute('aria-current'); else topA.setAttribute('aria-current', 'page');
      var sr = topA.querySelector('.hk-sr'); if (sr) sr.hidden = !!hit;
    };
    window.addEventListener('hashchange', spot); spot();
  }
  layout();

  // ── 2) 홈: 32일 기록 · 보조 입구
  var tl = document.querySelector('[data-toc-timeline]');
  if (tl) {
    tl.innerHTML = TOC.camino.map(function (c) { return '<li>' + link(c, 'hk-tl-item') + '</li>'; }).join('') +
      (pending ? '<li><div class="hk-tl-item is-soon"><span class="hk-step">다음 편</span><span class="hk-tt">준비 중이에요. 공개되는 대로 이어 붙입니다.</span></div></li>' : '');
  }
  var mo = document.querySelector('[data-toc-more]');
  if (mo) {
    mo.innerHTML = TOC.more.map(function (m) {
      return '<li>' + (m.href ? '<a class="hk-more" href="' + esc(url(m.href)) + '"><b>' + esc(m.title) + '</b><span>' + esc(m.sub) + '</span></a>'
        : '<div class="hk-more is-soon"><b>' + esc(m.title) + '</b><span>' + esc(m.sub) + '</span></div>') + '</li>';
    }).join('');
  }

  // ── 3) 글 끝: 이전 · 다음 · 전체 기록
  var se = document.querySelector('[data-toc-series]');
  if (se && cur >= 0) {
    var prev = TOC.camino[cur - 1], next = TOC.camino[cur + 1];
    var side = function (c, dir) {
      return c ? '<a class="hk-se hk-se-' + dir + '" href="' + esc(url(c.href)) + '"' + (c.ext ? ext : '') + '><small>' + (dir === 'prev' ? '← 이전' : '다음 →') + ' · ' + esc(c.step) + '</small><b>' + esc(c.title) + '</b>' + (c.ext ? extMark : '') + '</a>'
        : '<div class="hk-se hk-se-' + dir + ' is-soon"><small>' + (dir === 'prev' ? '← 이전' : '다음 →') + '</small><b>' + (dir === 'prev' ? '첫 기록이에요' : '다음 편 준비 중') + '</b></div>';
    };
    se.innerHTML = side(prev, 'prev') + side(next, 'next') + '<a class="hk-se hk-se-all" href="' + esc(url('#camino-32')) + '">순례길 32일 전체 기록 보기</a>';
  }
})();
