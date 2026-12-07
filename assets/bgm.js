// 블로그 배경 노래 (2026-12-06): 한끼한밤 테마곡 "한 걸음씩, 여기까지"
// - 2026-12-07 승모님: 들어오면 바로 재생(브라우저가 막으면 첫 터치·클릭·키 입력 때). '끄기'는 즉시 멈추고 저장 →
//   새로고침·다른 글·다음 동작에도 다시 안 켜짐. '듣기'를 다시 누를 때만 재개
// - 오른쪽 아래 둥근 버튼으로 켜고 끔
// - 다른 글로 옮겨도 듣던 곳부터 이어서(sessionStorage에 재생 위치 저장)
// - 글 속 유튜브 영상을 누르면 멈춤, 다른 탭에 갔다 오면 이어서
(function () {
  if (window.__hkBgm) return; window.__hkBgm = true;   // 한 페이지에 하나만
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
  audio.preload = 'auto';
  audio.loop = true;
  audio.volume = 0;
  // off = 사람이 '끄기'를 눌러 저장한 상태(localStorage). off면 어떤 경우에도 소리 안 냄
  var off = ls(KEY_OFF) === '1', loaded = false, fadeT, tries = 0;
  var evs = ['pointerdown', 'touchend', 'keydown'];

  function show() {
    var playing = !off && !audio.paused;
    btn.classList.toggle('on', playing);
    label.textContent = playing ? '테마곡 끄기' : '♪ 테마곡 듣기';
    btn.setAttribute('aria-label', playing ? '배경 노래 끄기' : '배경 노래 듣기: 한 걸음씩, 여기까지');
    btn.setAttribute('aria-pressed', playing ? 'true' : 'false');
  }
  function fadeIn() {
    clearInterval(fadeT);
    fadeT = setInterval(function () {
      if (off) { clearInterval(fadeT); return; }
      audio.volume = Math.min(VOL, audio.volume + 0.03);
      if (audio.volume >= VOL) clearInterval(fadeT);
    }, 60);
  }
  function play() {
    if (off) return;
    if (!loaded) {
      audio.src = SRC; loaded = true;
      var pos = parseFloat(ss(KEY_POS) || '0');
      if (pos > 0) audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = pos % (audio.duration || 1e9); } catch (e) {} }, { once: true });
    }
    if (!audio.paused) return;                       // 이미 재생 중이면 또 부르지 않음
    var my = ++tries;
    var p = audio.play();
    var ok = function () { if (off || my !== tries) audio.pause(); else { unwait(); fadeIn(); } show(); };
    if (p && p.then) p.then(ok).catch(function () { if (!off) wait(); show(); });  // 브라우저가 막으면 첫 손길까지 기다림
    else ok();
  }
  function stop(save) {
    tries++;                                         // 기다리던 재생 시도도 무효
    unwait();
    clearInterval(fadeT);
    audio.pause();                                   // 즉시 멈춤
    audio.volume = 0;
    if (save) { off = true; ls(KEY_OFF, '1'); }
    show();
  }
  // 브라우저가 자동 재생을 막았을 때: 처음 화면을 누르거나 키를 누르면 시작 (버튼 누른 경우는 버튼이 처리)
  function first(e) { if (btn.contains(e.target)) return; unwait(); play(); }
  function wait() { evs.forEach(function (n) { document.addEventListener(n, first, true); }); }
  function unwait() { evs.forEach(function (n) { document.removeEventListener(n, first, true); }); }

  btn.addEventListener('click', function (e) {
    e.stopPropagation();
    if (!off && !audio.paused) stop(true);           // 끄기: 저장, 새로고침·다른 글에서도 꺼짐
    else { off = false; ls(KEY_OFF, null); audio.volume = 0; play(); show(); }
  });
  audio.addEventListener('play', function () { if (off) audio.pause(); show(); });
  audio.addEventListener('pause', show);

  // 글 속 유튜브를 누르면(iframe으로 초점 이동) 잠시 멈추고, 다른 탭에서 돌아오면 이어서 (끈 사람은 제외)
  var held = false;
  window.addEventListener('blur', function () {
    setTimeout(function () { var a = document.activeElement; if (a && a.tagName === 'IFRAME' && !audio.paused) { held = 'video'; audio.pause(); } }, 0);
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (!audio.paused) { held = held || 'tab'; audio.pause(); } }
    else if (held === 'tab' && !off) { held = false; play(); }
  });
  window.addEventListener('pagehide', function () { if (audio.currentTime) ss(KEY_POS, String(audio.currentTime)); });

  if (!off) play();                                  // 들어오자마자 재생 (막히면 첫 손길에)

  show();
  (document.body || document.documentElement).appendChild(btn);
})();
