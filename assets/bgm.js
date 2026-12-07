// 블로그 배경 노래 (2026-12-06): 한끼한밤 테마곡 "한 걸음씩, 여기까지"
// - 브라우저가 소리 자동재생을 막으므로, 첫 터치·클릭·키 입력 때 작은 소리로 시작
// - 오른쪽 아래 둥근 버튼으로 켜고 끔. 끄면 다음 방문에도 꺼진 채로 기억(localStorage)
// - 다른 글로 옮겨도 이어서 재생(sessionStorage에 재생 위치 저장)
// - 글 속 유튜브 영상을 누르거나 다른 탭으로 가면 잠시 멈춤
(function () {
  var me = document.currentScript;
  var SRC = new URL('audio/theme.mp3', me ? me.src : location.href).href;
  var VOL = 0.35, KEY_OFF = 'hk-bgm-off', KEY_POS = 'hk-bgm-pos';
  var ls = function (k, v) { try { return v === undefined ? localStorage.getItem(k) : (v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v)); } catch (e) {} };
  var ss = function (k, v) { try { return v === undefined ? sessionStorage.getItem(k) : sessionStorage.setItem(k, v); } catch (e) {} };

  var css = document.createElement('style');
  css.textContent =
    '.hk-bgm{position:fixed;right:16px;bottom:16px;z-index:50;display:flex;align-items:center;gap:8px;height:44px;padding:0 16px 0 12px;' +
    'border:1px solid #E4D8C4;border-radius:999px;background:rgba(251,246,236,.96);color:#2B2520;font:500 14px/1 "Noto Sans KR","Apple SD Gothic Neo",sans-serif;' +
    'box-shadow:0 4px 14px rgba(43,37,32,.12);cursor:pointer;-webkit-tap-highlight-color:transparent;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}' +
    '.hk-bgm:hover{border-color:#C8643B}' +
    '.hk-bgm .eq{display:flex;align-items:flex-end;gap:2px;width:16px;height:14px}' +
    '.hk-bgm .eq i{flex:1;background:#C8643B;border-radius:1px;height:4px;transition:height .2s}' +
    '.hk-bgm.on .eq i{animation:hkeq 1s ease-in-out infinite}' +
    '.hk-bgm.on .eq i:nth-child(2){animation-delay:-.35s}.hk-bgm.on .eq i:nth-child(3){animation-delay:-.7s}' +
    '@keyframes hkeq{0%,100%{height:4px}50%{height:14px}}' +
    '.hk-bgm .t{white-space:nowrap}' +
    '@media (max-width:600px){.hk-bgm{right:12px;bottom:12px;height:44px;font-size:13px}}' +
    '@media (prefers-reduced-motion:reduce){.hk-bgm.on .eq i{animation:none;height:10px}}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'hk-bgm';
  btn.innerHTML = '<span class="eq" aria-hidden="true"><i></i><i></i><i></i></span><span class="t"></span>';
  var label = btn.querySelector('.t');

  var audio = new Audio();
  audio.preload = 'none';
  audio.loop = true;
  audio.volume = 0;
  var loaded = false, wanted = ls(KEY_OFF) !== '1', holdByPage = false, fadeT;

  function show() {
    var on = !audio.paused;
    btn.classList.toggle('on', on);
    label.textContent = on ? '테마곡 끄기' : '♪ 테마곡 듣기';
    btn.setAttribute('aria-label', on ? '배경 노래 끄기' : '배경 노래 듣기: 한 걸음씩, 여기까지');
    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  }
  function fade(to, done) {
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      var v = audio.volume + (to > audio.volume ? 0.03 : -0.05);
      if ((to > audio.volume && v >= to) || (to <= audio.volume && v <= to)) { audio.volume = Math.max(0, Math.min(1, to)); clearInterval(fadeT); if (done) done(); return; }
      audio.volume = Math.max(0, Math.min(1, v));
    }, 60);
  }
  function play() {
    if (!loaded) {
      audio.src = SRC; loaded = true;
      var pos = parseFloat(ss(KEY_POS) || '0');
      if (pos > 0) audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = pos % (audio.duration || 1e9); } catch (e) {} }, { once: true });
    }
    var p = audio.play();
    if (p && p.then) p.then(function () { fade(VOL); show(); }).catch(function () { show(); });
    else { fade(VOL); show(); }
  }
  function pause() { fade(0, function () { audio.pause(); show(); }); }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (audio.paused) { wanted = true; ls(KEY_OFF, null); play(); }
    else { wanted = false; ls(KEY_OFF, '1'); pause(); }
  });

  // 첫 손길에 시작 (껐던 사람은 제외)
  var evs = ['pointerdown', 'touchstart', 'keydown'];
  function first(e) {
    evs.forEach(function (n) { document.removeEventListener(n, first, true); });
    if (btn.contains(e.target)) return;
    if (wanted && audio.paused) play();
  }
  if (wanted) evs.forEach(function (n) { document.addEventListener(n, first, true); });

  // 이전 글에서 이미 듣고 있던 사람은 바로 이어서 시도 (막히면 첫 손길에 시작)
  if (wanted && ss(KEY_POS)) play();

  // 유튜브 영상 누르면(iframe으로 초점 이동) 멈추고, 다른 탭 가면 멈춤
  window.addEventListener('blur', function () {
    setTimeout(function () {
      var a = document.activeElement;
      if (a && a.tagName === 'IFRAME' && !audio.paused) { holdByPage = true; pause(); }
    }, 0);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && !audio.paused) { holdByPage = true; audio.pause(); show(); }
    else if (!document.hidden && holdByPage && wanted && !document.querySelector('iframe:focus')) { holdByPage = false; play(); }
  });

  window.addEventListener('pagehide', function () {
    if (!audio.paused && audio.currentTime) ss(KEY_POS, String(audio.currentTime));
  });

  show();
  (document.body || document.documentElement).appendChild(btn);
})();
