// 한끼한밤 홈 움직임 (2026-12-13): 머리줄 유리 효과, 숫자 올라가기, 살짝 떠오르기. 글자는 절대 투명하게 시작하지 않음.
(function () {
  var root = document.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js');

  // 1) 머리줄: 첫 사진을 지나면 흐린 유리 배경
  var top = document.querySelector('.top'), hx = document.querySelector('.hx');
  function onScroll() {
    var edge = hx ? hx.offsetHeight - 70 : 10;
    top && top.classList.toggle('solid', window.scrollY > edge);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // 1-2) 옆으로 넘기는 줄: 마우스 쓰는 컴퓨터에선 ‹ › 버튼
  if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    [].forEach.call(document.querySelectorAll('.rail, .topic .grid'), function (r) {
      var box = document.createElement('div'); box.className = 'rail-nav';
      box.innerHTML = '<button type="button" class="rn-prev" aria-label="이전 글 보기">‹</button><button type="button" class="rn-next" aria-label="다음 글 보기">›</button>';
      r.parentNode.insertBefore(box, r.nextSibling);
      var p = box.firstChild, n = box.lastChild;
      function upd() { p.disabled = r.scrollLeft < 8; n.disabled = r.scrollLeft + r.clientWidth > r.scrollWidth - 8; box.hidden = r.scrollWidth <= r.clientWidth + 8; }
      function go(d) { r.scrollBy({ left: d * r.clientWidth * .8, behavior: still ? 'auto' : 'smooth' }); }
      p.onclick = function () { go(-1); }; n.onclick = function () { go(1); };
      r.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    });
  }

  // 2) 화면에 들어오면: 떠오르기 + 숫자 세기
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  var nums = [].slice.call(document.querySelectorAll('[data-count]'));
  if (!('IntersectionObserver' in window) || still) { rv.forEach(function (el) { el.classList.add('in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px' });
  rv.forEach(function (el) { io.observe(el); });

  var nio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      nio.unobserve(e.target);
      var el = e.target, end = +el.getAttribute('data-count'), t0 = null, dur = 1400;
      function step(t) {
        if (!t0) t0 = t;
        var k = Math.min(1, (t - t0) / dur), v = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(end * v);
        if (k < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }, { threshold: .6 });
  nums.forEach(function (el) { nio.observe(el); });
})();
